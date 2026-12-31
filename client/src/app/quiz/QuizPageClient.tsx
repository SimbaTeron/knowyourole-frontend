'use client';

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import PathCanvas from "@/components/PathCanvas";
import type { QuizScores } from "@/components/Quiz";
import ShortformV2Quiz from "@/components/ShortformV2Quiz";
import dynamic from "next/dynamic";
// Results is only shown after the last answer, so keep it out of the first-load bundle.
const Results = dynamic(() => import("@/components/Results"), { ssr: false });
import { ThemeMode } from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { useLocalityTheme } from "@/contexts/LocalityThemeContext";
import { flushPendingQuizFunnel, quizPlacementParams, recordQuizFunnelEvent, watchQuizFunnelConsent } from "@/lib/analytics/quizFunnel";
import { Brain, Sparkles, Target } from "lucide-react";
import { QUESTION_COUNT } from "@/lib/quiz/quizConfig";
import { randomIdToken } from "@/lib/randomId";

interface APIScales {
  critical: { value: number; traits: string; quest: string };
  firstPrinciples: { value: number; traits: string; quest: string };
}

// Phase 2.2: Badge interface for earned achievements
interface EarnedBadge {
  name: string;
  type: string;
  icon: string;
  color: string;
}

export default function QuizPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [quizScores, setQuizScores] = useState<QuizScores | null>(null);
  const [quizSessionId, setQuizSessionId] = useState<string | null>(null);
  const quizSessionIdRef = useRef<string | null>(null);
  const [apiScales, setApiScales] = useState<APIScales | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<EarnedBadge[]>([]);
  const [hybridTypes, setHybridTypes] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isAnalyzingResults, setIsAnalyzingResults] = useState(false);
  const [isQuizInProgress, setIsQuizInProgress] = useState(false);
  const [isDonationReturn, setIsDonationReturn] = useState(false);
  const { toast } = useToast();
  const { teamName, isLocalitySet } = useLocalityTheme();

  // Type for active age tiers. Stale 7-12 values are normalized to 13-18 below.
  type TierValue = "13-18" | "19-25" | "25+" | "25plus";
  const normalizeTier = (tier: string | null): TierValue | null => {
    if (!tier) return null;
    if (tier === "7-12") return "13-18";
    if (tier === "25+" || tier === "25plus" || tier === "19-25" || tier === "13-18") return tier;
    return null;
  };
  
  // State for tier/mood/etc - can be overridden by stored results
  const [storedTier, setStoredTier] = useState<TierValue | null>(null);
  const [storedMood, setStoredMood] = useState<string | null>(null);
  const [storedFunMode, setStoredFunMode] = useState<boolean | null>(null);
  const [storedLandmark, setStoredLandmark] = useState<string | null>(null);

  const sessionTier = normalizeTier(typeof window !== 'undefined' ? sessionStorage.getItem("kyr_quiz_tier") : null);
  const sessionMood = typeof window !== 'undefined' ? sessionStorage.getItem("knowrole-mood") || "" : "";
  const sessionFunMode = typeof window !== 'undefined' ? sessionStorage.getItem("knowrole-funmode") === "true" : false;
  const landmarkData = typeof window !== 'undefined' ? sessionStorage.getItem("knowrole-landmark") : null;
  const sessionLandmark = landmarkData ? JSON.parse(landmarkData) : null;

  // One landing event per attempt, including a direct /quiz visit or deep link.
  // Strict-mode remounts and consent granted later are deduped in the attempt record.
  useEffect(() => {
    const savedProgress = Boolean(window.sessionStorage.getItem("kyr_quiz_progress_v1"));
    watchQuizFunnelConsent();
    recordQuizFunnelEvent("quiz_landing_viewed", quizPlacementParams(), savedProgress);
    flushPendingQuizFunnel();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tier = normalizeTier(sessionStorage.getItem("kyr_quiz_tier"));
      if (!tier) {
        sessionStorage.setItem("kyr_quiz_tier", "25+");
        return;
      }
      if (sessionStorage.getItem("kyr_quiz_tier") !== tier) {
        sessionStorage.setItem("kyr_quiz_tier", tier);
      }
    }
  }, [router]);

  // Use stored values if available, otherwise fall back to session values
  const ageTier: TierValue = storedTier ?? sessionTier ?? "25+";
  const mood = storedMood ?? sessionMood;
  const funMode = storedFunMode ?? sessionFunMode;
  const landmark = storedLandmark ? { landmark: storedLandmark } : sessionLandmark;

  const handleQuizStarted = () => {
    setIsQuizInProgress(true);
    const savedProgress = typeof window !== "undefined" && Boolean(window.sessionStorage.getItem("kyr_quiz_progress_v1"));
    recordQuizFunnelEvent("quiz_started", quizPlacementParams(ageTier), savedProgress);
    if (quizSessionIdRef.current) return;

    // Resuming after a remount/reload: keep the original session id and start timestamp.
    const existingSessionId = sessionStorage.getItem("kyr_active_quiz_session_id");
    if (existingSessionId && sessionStorage.getItem("kyr_quiz_progress_v1")) {
      quizSessionIdRef.current = existingSessionId;
      setQuizSessionId(existingSessionId);
      return;
    }

    const sessionId = `quiz-${Date.now()}-${randomIdToken(10)}`;
    quizSessionIdRef.current = sessionId;
    setQuizSessionId(sessionId);
    sessionStorage.setItem("kyr_active_quiz_session_id", sessionId);

    // This records a server timestamp. It is intentionally not derived from the
    // device clock, which is not suitable for analytics.
    void fetch("/api/quiz/session/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, tier: ageTier, mood, funMode }),
    }).catch((error) => {
      console.warn("[Quiz session] start timestamp was not recorded", error);
    });
  };

  // Handle donation return - restore state from localStorage and show results on Page 3
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const donationReturn = searchParams.get('donation_return') === 'true';
    
    if (donationReturn) {
      console.log('[Donation Return] Detected donation return, restoring state...');
      const savedState = localStorage.getItem('knowrole-donation-state');
      
      if (savedState) {
        try {
          const state = JSON.parse(savedState);
          const stateAge = Date.now() - (state.timestamp || 0);
          
          // Only restore if state is less than 1 hour old
          if (stateAge < 3600000) {
            console.log('[Donation Return] Restoring saved state:', state);
            setQuizScores(state.scores);
            setStoredTier(normalizeTier(state.tier));
            setStoredMood(state.mood);
            setStoredFunMode(state.funMode);
            setStoredLandmark(state.landmark);
            quizSessionIdRef.current = state.sessionId;
            setQuizSessionId(state.sessionId);
            setApiScales(state.apiScales);
            setEarnedBadges(state.earnedBadges || []);
            setHybridTypes(state.hybridTypes || []);
            setIsDonationReturn(true);
            setShowResults(true);
            
            // Clean up the stored state
            localStorage.removeItem('knowrole-donation-state');
            
            // Clean up URL params
            window.history.replaceState({}, '', '/quiz');
          } else {
            console.log('[Donation Return] Saved state too old, redirecting to home');
            localStorage.removeItem('knowrole-donation-state');
            router.push('/');
          }
        } catch (e) {
          console.error('[Donation Return] Error parsing saved state:', e);
          localStorage.removeItem('knowrole-donation-state');
          router.push('/');
        }
      } else {
        console.log('[Donation Return] No saved state found, redirecting to home');
        router.push('/');
      }
    }
  }, [router]);


  useEffect(() => {
    document.documentElement.classList.remove("dark", "dark-mysterious");
    document.documentElement.classList.add("light-clinical");
  }, []);

  const handleThemeChange = () => {
    setTheme("light");
    localStorage.setItem("knowrole-theme", "light");
    document.documentElement.classList.remove("dark", "dark-mysterious");
    document.documentElement.classList.add("light-clinical");
  };

  const computeAndStoreResultDTO = async (scores: QuizScores, sessionId: string | null) => {
    const payload = {
      tier: ageTier,
      mood,
      moodBlend: typeof window !== "undefined" ? sessionStorage.getItem("kyr_mood_blend") || undefined : undefined,
      funMode,
      landmark: landmark?.landmark,
      theme,
      sessionId: sessionId || undefined,
      source: "live_quiz",
      // The browser submits evidence only. It never sends trusted framework totals,
      // role matches, or a result ID for the server to accept.
      responses: scores.responses,
    };

    console.log("[ResultDTO] POST /api/results/compute starting", {
      tier: payload.tier,
      mood: payload.mood,
      sessionId: payload.sessionId,
      responseCount: scores.responses.length,
    });
    // Dev-only: per-question timings actually sent (seconds). Enable on a built site with
    // localStorage.setItem("kyr:debug-timing", "1").
    try {
      if (process.env.NODE_ENV !== "production" || (typeof window !== "undefined" && window.localStorage.getItem("kyr:debug-timing") === "1")) {
        console.info("[kyr timing] seconds per question", scores.responses.map((r) => (typeof r.timeSpent === "number" ? Math.round(r.timeSpent * 10) / 10 : null)));
      }
    } catch {
      /* storage unavailable */
    }

    try {
      const response = await fetch("/api/results/compute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("[ResultDTO] /api/results/compute response", {
        ok: response.ok,
        success: data?.success,
        requestId: data?.requestId,
        resultId: data?.result?.meta?.resultId,
        validation: data?.validation,
      });

      if (!response.ok || !data?.success || !data?.result) {
        recordQuizFunnelEvent("quiz_result_persist_failed", {
          tier: ageTier,
          response_count: scores.responses.length,
          status: response.status,
          reason: data?.error || "compute_unsuccessful",
        });
        console.warn("[ResultDTO] Canonical compute failed", data);
        return null;
      }

      sessionStorage.setItem("kyr_result_dto", JSON.stringify(data.result));
      // The anonymous capability is intentionally browser-session scoped. It authorizes
      // result-linked actions (such as pilot feedback) without exposing result rows to
      // the public Supabase API or treating an arbitrary session ID as authorization.
      if (typeof data.anonymousDeletionCapability === "string" && data.anonymousDeletionCapability.length >= 40 && data.result.meta?.sessionId) {
        sessionStorage.setItem(`kyr_anonymous_result_capability:${data.result.meta.sessionId}`, data.anonymousDeletionCapability);
      }
      const persistenceOk = data.persistence?.ok === true;
      recordQuizFunnelEvent(persistenceOk ? "quiz_result_persisted" : "quiz_result_computed_unpersisted", {
        tier: ageTier,
        response_count: scores.responses.length,
        result_id_present: Boolean(data.result.meta?.resultId),
        session_id_present: Boolean(data.result.meta?.sessionId),
      });
      console.log("[ResultDTO] Stored canonical ResultDTO in sessionStorage:kyr_result_dto", {
        resultId: data.result.meta?.resultId,
        sessionId: data.result.meta?.sessionId,
      });

      return data.result;
    } catch (error) {
      recordQuizFunnelEvent("quiz_result_persist_failed", {
        tier: ageTier,
        response_count: scores.responses.length,
        reason: "network_or_runtime_error",
      });
      console.error("[ResultDTO] Compute/persist error", error);
      return null;
    }
  };

  const handleQuizComplete = async (scores: QuizScores) => {
    const minimumAnalysisTime = new Promise((resolve) => setTimeout(resolve, 3000));
    setIsAnalyzingResults(true);
    recordQuizFunnelEvent("quiz_completion_processing_started", {
      tier: ageTier,
      response_count: scores.responses.length,
      fun_mode: funMode,
    });

    // Only the server-returned DTO can cross the completion boundary. The locally
    // accumulated scores are UI progress data and are deliberately never rendered
    // as a live result.
    const canonicalResult = await computeAndStoreResultDTO(scores, quizSessionIdRef.current);
    if (!canonicalResult) {
      setIsAnalyzingResults(false);
      toast({
        title: "We could not save your result",
        description: "Your result was not generated because the canonical result service is unavailable. Please start again when the connection is restored.",
        variant: "destructive",
      });
      return;
    }

    const sessionId = canonicalResult.meta.sessionId;
    quizSessionIdRef.current = sessionId;
    setQuizSessionId(sessionId);

    recordQuizFunnelEvent("conversion_results_handoff", {
      tier: ageTier,
      response_count: scores.responses.length,
      has_result_dto: true,
      session_id_present: true,
    });

    await minimumAnalysisTime;
    router.push("/results");
  };

  const handleQuizExit = () => {
    // Clear all session data and go to home
    sessionStorage.clear();
    quizSessionIdRef.current = null;
    setQuizScores(null);
    setQuizSessionId(null);
    setShowResults(false);
    setIsAnalyzingResults(false);
    setIsQuizInProgress(false);
    router.push("/");
  };

  const handleRestart = () => {
    sessionStorage.clear();
    quizSessionIdRef.current = null;
    setQuizScores(null);
    setQuizSessionId(null);
    setShowResults(false);
    setIsAnalyzingResults(false);
    setIsQuizInProgress(false);
    router.push("/");
  };

  const handleShare = async () => {
    if (!quizScores) return;

    const mbtiType = [
      quizScores.mbti.E > quizScores.mbti.I ? "E" : "I",
      quizScores.mbti.S > quizScores.mbti.N ? "S" : "N",
      quizScores.mbti.T > quizScores.mbti.F ? "T" : "F",
      quizScores.mbti.J > quizScores.mbti.P ? "J" : "P",
    ].join("");

    const shareText = `I discovered my personality path! I'm a ${mbtiType} on What Career Fits`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My What Career Fits result",
          text: shareText,
          url: window.location.origin,
        });
      } catch (error) {
        console.log("Share cancelled")
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: "Copied to clipboard",
        description: "Share your result with friends!",
      });
    }
  };
  
  // PDF Download - triggers browser print dialog with beautiful design
  const handleDownloadPDF = () => {
    if (!quizScores) return;
    
    const mbtiType = [
      quizScores.mbti.E > quizScores.mbti.I ? "E" : "I",
      quizScores.mbti.S > quizScores.mbti.N ? "S" : "N",
      quizScores.mbti.T > quizScores.mbti.F ? "T" : "F",
      quizScores.mbti.J > quizScores.mbti.P ? "J" : "P",
    ].join("");
    
    const disc = quizScores.disc;
    const discMax = Math.max(disc.D, disc.I, disc.S, disc.C);
    const discType = disc.D === discMax ? "D" : disc.I === discMax ? "I" : disc.S === discMax ? "S" : "C";
    
    // MBTI Labels
    const mbtiLabels: Record<string, { label: string; desc: string }> = {
      "INTJ": { label: "The Architect", desc: "Strategic, independent, and determined. You see the big picture and work relentlessly toward your vision." },
      "INTP": { label: "The Logician", desc: "Innovative, curious, and analytical. You love exploring ideas and finding creative solutions." },
      "ENTJ": { label: "The Commander", desc: "Bold, decisive, and driven. You naturally take charge and inspire others to follow your lead." },
      "ENTP": { label: "The Debater", desc: "Clever, curious, and quick-witted. You love intellectual challenges and thinking outside the box." },
      "INFJ": { label: "The Advocate", desc: "Idealistic, insightful, and principled. You're driven by a deep sense of purpose and meaning." },
      "INFP": { label: "The Mediator", desc: "Empathetic, creative, and idealistic. You seek authenticity and strive to make a positive difference." },
      "ENFJ": { label: "The Protagonist", desc: "Charismatic, inspiring, and empathetic. You naturally bring out the best in others." },
      "ENFP": { label: "The Campaigner", desc: "Enthusiastic, creative, and sociable. You see life as full of possibilities and inspire others." },
      "ISTJ": { label: "The Logistician", desc: "Practical, dependable, and thorough. You value tradition and work diligently toward your goals." },
      "ISFJ": { label: "The Defender", desc: "Warm, dedicated, and responsible. You take care of others and maintain harmony in your environment." },
      "ESTJ": { label: "The Executive", desc: "Organized, logical, and assertive. You excel at managing people and projects efficiently." },
      "ESFJ": { label: "The Consul", desc: "Caring, sociable, and traditional. You create harmony and support those around you." },
      "ISTP": { label: "The Virtuoso", desc: "Bold, practical, and experimental. You love working with your hands and solving real problems." },
      "ISFP": { label: "The Adventurer", desc: "Gentle, sensitive, and artistic. You live in the moment and express yourself through action." },
      "ESTP": { label: "The Entrepreneur", desc: "Energetic, perceptive, and direct. You thrive on action and live life to the fullest." },
      "ESFP": { label: "The Entertainer", desc: "Spontaneous, energetic, and fun-loving. You bring joy and excitement wherever you go." },
    };
    
    // DISC Labels
    const discLabels: Record<string, { label: string; desc: string; color: string }> = {
      "D": { label: "Dominance", desc: "Results-oriented, confident, and decisive. You tackle challenges head-on.", color: "#EF4444" },
      "I": { label: "Influence", desc: "Enthusiastic, optimistic, and collaborative. You inspire and motivate others.", color: "#F59E0B" },
      "S": { label: "Steadiness", desc: "Reliable, patient, and team-oriented. You create stability and support others.", color: "#10B981" },
      "C": { label: "Conscientiousness", desc: "Analytical, precise, and quality-focused. You value accuracy and expertise.", color: "#3B82F6" },
    };
    
    // Big Five trait descriptions
    const bigFiveDesc: Record<string, { high: string; low: string }> = {
      O: { high: "Curious, creative, and open to new experiences", low: "Practical, conventional, and grounded" },
      C: { high: "Organized, disciplined, and goal-oriented", low: "Flexible, spontaneous, and adaptable" },
      E: { high: "Outgoing, energetic, and sociable", low: "Reflective, reserved, and independent" },
      A: { high: "Cooperative, trusting, and helpful", low: "Competitive, skeptical, and analytical" },
      N: { high: "Emotionally aware and sensitive", low: "Calm, resilient, and even-tempered" },
    };
    
    const mbtiInfo = mbtiLabels[mbtiType] || { label: "Explorer", desc: "You have a unique personality blend." };
    const discInfo = discLabels[discType] || { label: "Balanced", desc: "You adapt your style to different situations.", color: "#8B5CF6" };
    
    // Generate trait bars HTML
    const traitBars = Object.entries(quizScores.bigFive).map(([trait, value]) => {
      const traitNames: Record<string, string> = { O: "Openness", C: "Conscientiousness", E: "Extraversion", A: "Agreeableness", N: "Neuroticism" };
      const traitColors: Record<string, string> = { O: "#8B5CF6", C: "#3B82F6", E: "#F59E0B", A: "#10B981", N: "#EF4444" };
      const desc = value >= 50 ? bigFiveDesc[trait].high : bigFiveDesc[trait].low;
      return `
        <div class="trait-row">
          <div class="trait-header">
            <span class="trait-name">${traitNames[trait]}</span>
            <span class="trait-value" style="color: ${traitColors[trait]}">${value.toFixed(0)}%</span>
          </div>
          <div class="trait-bar-bg">
            <div class="trait-bar" style="width: ${value}%; background: ${traitColors[trait]}"></div>
          </div>
          <p class="trait-desc">${desc}</p>
        </div>
      `;
    }).join('');
    
    // Badges HTML
    const badgesHtml = earnedBadges.length > 0 ? `
      <div class="section">
        <h2>Earned Badges</h2>
        <div class="badges">
          ${earnedBadges.map(b => `<span class="badge">${b.name}</span>`).join('')}
        </div>
      </div>
    ` : '';
    
    // Hybrid types HTML
    const hybridsHtml = hybridTypes.length > 0 ? `
      <div class="section">
        <h2>Your Unique Blends</h2>
        <div class="hybrids">
          ${hybridTypes.map(h => `<span class="hybrid">${h}</span>`).join('')}
        </div>
      </div>
    ` : '';
    
    // API Scales HTML
    const scalesHtml = apiScales ? `
      <div class="section">
        <h2>Thinking Skills</h2>
        <div class="scales-grid">
          <div class="scale-item">
            <div class="scale-header">
              <span class="scale-name">Critical Thinking</span>
              <span class="scale-value">${apiScales.critical.value}%</span>
            </div>
            <div class="trait-bar-bg">
              <div class="trait-bar" style="width: ${apiScales.critical.value}%; background: #6366F1"></div>
            </div>
            <p class="trait-desc">${apiScales.critical.traits}</p>
          </div>
          <div class="scale-item">
            <div class="scale-header">
              <span class="scale-name">First Principles</span>
              <span class="scale-value">${apiScales.firstPrinciples.value}%</span>
            </div>
            <div class="trait-bar-bg">
              <div class="trait-bar" style="width: ${apiScales.firstPrinciples.value}%; background: #EC4899"></div>
            </div>
            <p class="trait-desc">${apiScales.firstPrinciples.traits}</p>
          </div>
        </div>
      </div>
    ` : '';
    
    // Location info
    const locationHtml = isLocalitySet && teamName ? `
      <div class="location-badge">
        <span>Personalized for ${teamName}</span>
      </div>
    ` : '';
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>My What Career Fits profile - ${mbtiType}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            
            * { box-sizing: border-box; margin: 0; padding: 0; }
            
            body { 
              font-family: 'Inter', system-ui, sans-serif; 
              max-width: 800px; 
              margin: 0 auto; 
              padding: 40px 32px; 
              color: #1F2937; 
              background: linear-gradient(180deg, #FEF7ED 0%, #FFFFFF 100%);
              line-height: 1.5;
            }
            
            .header {
              text-align: center;
              margin-bottom: 32px;
              padding-bottom: 24px;
              border-bottom: 2px solid #E5E7EB;
            }
            
            .logo {
              font-size: 28px;
              font-weight: 700;
              color: #C65D3B;
              margin-bottom: 4px;
              letter-spacing: -0.5px;
            }
            
            .tagline {
              font-size: 14px;
              color: #6B7280;
            }
            
            .location-badge {
              display: inline-block;
              margin-top: 12px;
              padding: 6px 16px;
              background: linear-gradient(135deg, #C65D3B 0%, #5F7A61 100%);
              color: white;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 500;
            }
            
            .hero {
              background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #FCD34D 100%);
              border-radius: 16px;
              padding: 32px;
              margin-bottom: 24px;
              text-align: center;
              border: 2px solid #F59E0B;
            }
            
            .mbti-type {
              font-size: 56px;
              font-weight: 700;
              color: #C65D3B;
              letter-spacing: 4px;
              margin-bottom: 8px;
            }
            
            .mbti-label {
              font-size: 24px;
              font-weight: 600;
              color: #92400E;
              margin-bottom: 12px;
            }
            
            .mbti-desc {
              font-size: 16px;
              color: #78350F;
              max-width: 500px;
              margin: 0 auto;
            }
            
            .personality-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              margin-bottom: 24px;
            }
            
            .card {
              background: white;
              border-radius: 12px;
              padding: 20px;
              border: 1px solid #E5E7EB;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            
            .card-full {
              grid-column: 1 / -1;
            }
            
            .disc-card {
              border-left: 4px solid ${discInfo.color};
            }
            
            .card-header {
              display: flex;
              align-items: center;
              gap: 12px;
              margin-bottom: 12px;
            }
            
            .card-icon {
              width: 40px;
              height: 40px;
              border-radius: 10px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 20px;
            }
            
            .card-title {
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #9CA3AF;
              margin-bottom: 4px;
            }
            
            .card-value {
              font-size: 20px;
              font-weight: 700;
              color: #1F2937;
            }
            
            .card-desc {
              font-size: 14px;
              color: #6B7280;
            }
            
            .section {
              margin-bottom: 24px;
            }
            
            h2 {
              font-size: 18px;
              font-weight: 700;
              color: #5F7A61;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #D1FAE5;
            }
            
            .trait-row {
              margin-bottom: 16px;
            }
            
            .trait-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 6px;
            }
            
            .trait-name {
              font-size: 14px;
              font-weight: 600;
              color: #374151;
            }
            
            .trait-value {
              font-size: 16px;
              font-weight: 700;
            }
            
            .trait-bar-bg {
              height: 10px;
              background: #E5E7EB;
              border-radius: 5px;
              overflow: hidden;
              margin-bottom: 6px;
            }
            
            .trait-bar {
              height: 100%;
              border-radius: 5px;
              transition: width 0.3s ease;
            }
            
            .trait-desc {
              font-size: 12px;
              color: #6B7280;
              font-style: italic;
            }
            
            .scales-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
            }
            
            .scale-item {
              background: #F9FAFB;
              padding: 16px;
              border-radius: 8px;
            }
            
            .scale-header {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;
            }
            
            .scale-name {
              font-weight: 600;
              font-size: 14px;
            }
            
            .scale-value {
              font-weight: 700;
              color: #6366F1;
            }
            
            .badges {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;
            }
            
            .badge {
              background: linear-gradient(135deg, #FEF3C7, #FDE68A);
              color: #92400E;
              padding: 8px 16px;
              border-radius: 20px;
              font-size: 13px;
              font-weight: 600;
              border: 1px solid #F59E0B;
            }
            
            .hybrids {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;
            }
            
            .hybrid {
              background: linear-gradient(135deg, #EDE9FE, #DDD6FE);
              color: #5B21B6;
              padding: 8px 16px;
              border-radius: 20px;
              font-size: 13px;
              font-weight: 600;
              border: 1px solid #A78BFA;
            }
            
            .footer {
              margin-top: 40px;
              padding-top: 24px;
              border-top: 2px solid #E5E7EB;
              text-align: center;
            }
            
            .footer-text {
              font-size: 12px;
              color: #9CA3AF;
              margin-bottom: 8px;
            }
            
            .footer-date {
              font-size: 14px;
              color: #6B7280;
              font-weight: 500;
            }
            
            .footer-cta {
              margin-top: 16px;
              padding: 12px 24px;
              background: #C65D3B;
              color: white;
              border-radius: 8px;
              display: inline-block;
              font-weight: 600;
              font-size: 14px;
            }
            
            @media print {
              body {
                background: white;
                padding: 20px;
              }
              .hero {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .trait-bar, .badge, .hybrid {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">What Career Fits</div>
            <div class="tagline">Your Everyday Compass to Self-Discovery</div>
            ${locationHtml}
          </div>
          
          <div class="hero">
            <div class="mbti-type">${mbtiType}</div>
            <div class="mbti-label">${mbtiInfo.label}</div>
            <p class="mbti-desc">${mbtiInfo.desc}</p>
          </div>
          
          <div class="personality-grid">
            <div class="card disc-card">
              <div class="card-header">
                <div class="card-icon" style="background: ${discInfo.color}20; color: ${discInfo.color};">
                  ${discType}
                </div>
                <div>
                  <div class="card-title">Work Style</div>
                  <div class="card-value">${discInfo.label}</div>
                </div>
              </div>
              <p class="card-desc">${discInfo.desc}</p>
            </div>
            
            <div class="card">
              <div class="card-header">
                <div class="card-icon" style="background: #FEF3C7; color: #F59E0B;">
                  &#9733;
                </div>
                <div>
                  <div class="card-title">Top Strength</div>
                  <div class="card-value">${Object.entries(quizScores.bigFive).sort((a, b) => b[1] - a[1])[0][0] === 'O' ? 'Openness' : Object.entries(quizScores.bigFive).sort((a, b) => b[1] - a[1])[0][0] === 'C' ? 'Conscientiousness' : Object.entries(quizScores.bigFive).sort((a, b) => b[1] - a[1])[0][0] === 'E' ? 'Extraversion' : Object.entries(quizScores.bigFive).sort((a, b) => b[1] - a[1])[0][0] === 'A' ? 'Agreeableness' : 'Neuroticism'}</div>
                </div>
              </div>
              <p class="card-desc">${Object.entries(quizScores.bigFive).sort((a, b) => b[1] - a[1])[0][1].toFixed(0)}% - Your standout personality trait</p>
            </div>
          </div>
          
          ${badgesHtml}
          ${hybridsHtml}
          
          <div class="section">
            <h2>Big Five Personality Profile</h2>
            ${traitBars}
          </div>
          
          ${scalesHtml}
          
          <div class="footer">
            <p class="footer-text">This personality profile was generated by What Career Fits</p>
            <p class="footer-date">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <div class="footer-cta">Retake the quiz at whatcareerfits.com</div>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleBack = () => {
    if (showResults) {
      setShowResults(false);
    } else {
      router.push("/location");
    }
  };

  const getThemeClass = () => {
    return theme === "dark" ? "dark-mysterious" : "light-clinical";
  };

  if (isAnalyzingResults) {
    return (
      <div className={`min-h-screen relative overflow-hidden ${getThemeClass()}`} data-testid="quiz-analysis-screen">
        <PathCanvas />
        <main className="relative z-10 min-h-screen flex items-center justify-center px-5 py-10">
          <section className="w-full max-w-md rounded-[32px] border border-white/15 bg-black/55 px-6 py-8 text-center text-white shadow-2xl backdrop-blur-xl">
            <div className="relative mx-auto mb-6 flex h-28 w-28 items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-cyan-300/30 animate-ping" />
              <div className="absolute inset-3 rounded-full border border-purple-300/30 animate-pulse" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-purple-500 to-amber-300 shadow-[0_0_40px_rgba(34,211,238,0.45)]">
                <Brain className="h-10 w-10 text-white" aria-hidden="true" />
              </div>
            </div>

            <div className="mb-2 flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-[0.32em] text-cyan-200">
              <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
              Building your Full Portrait
            </div>
            <h1 className="mb-3 text-3xl font-black tracking-tight">Analyzing<span className="analysis-dots" aria-hidden="true" /></h1>
            <p className="analysis-message mx-auto mb-7 max-w-sm text-sm leading-6 text-white/72" role="status" aria-live="polite">
              {`Analyzing your ${QUESTION_COUNT} answers to build your work-style profile, career-fit signals, and role directions.`}
            </p>

            <div className="mb-5 h-3 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10" aria-label="Results analysis progress">
              <div className="analysis-progress h-full rounded-full bg-gradient-to-r from-cyan-300 via-purple-400 to-amber-300" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-2 py-3">
                <Target className="mx-auto mb-1 h-4 w-4 text-amber-200" aria-hidden="true" />
                Traits
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-2 py-3">
                <Brain className="mx-auto mb-1 h-4 w-4 text-cyan-200" aria-hidden="true" />
                Roles
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-2 py-3">
                <Sparkles className="mx-auto mb-1 h-4 w-4 text-purple-200" aria-hidden="true" />
                Insights
              </div>
            </div>
          </section>
        </main>

        <style jsx>{`
          .analysis-progress {
            width: 100%;
            transform-origin: left;
            animation: analysis-fill 3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }

          .analysis-dots::after {
            content: "";
            animation: analysis-dots 1.15s steps(4, end) infinite;
          }

          @keyframes analysis-fill {
            0% { transform: scaleX(0.06); }
            45% { transform: scaleX(0.58); }
            78% { transform: scaleX(0.86); }
            100% { transform: scaleX(1); }
          }

          @keyframes analysis-dots {
            0% { content: ""; }
            25% { content: "."; }
            50% { content: ".."; }
            75%, 100% { content: "..."; }
          }
        `}</style>
      </div>
    );
  }

  if (showResults && quizScores) {
    return (
      <Results
        scores={quizScores}
        tier={ageTier}
        mood={mood}
        funMode={funMode}
        landmark={landmark?.landmark}
        theme={theme}
        sessionId={quizSessionId}
        apiScales={apiScales}
        earnedBadges={earnedBadges}
        hybridTypes={hybridTypes}
        startOnPremiumPage={isDonationReturn}
        onRestart={handleRestart}
        onShare={handleShare}
        onDownloadPDF={handleDownloadPDF}
      />
    );
  }

  return (
    <div className={`min-h-screen relative overflow-hidden ${getThemeClass()}`}>
      <PathCanvas />
      
      <main className="relative z-10">
        <section aria-labelledby="quiz-intro-heading" className="sr-only">
          <h1 id="quiz-intro-heading">Take a free career quiz to see what fits you</h1>
          <p>
            Answer grounded prompts and get a practical result that combines Big Five traits,
            MBTI-style patterns, DISC work behavior, communication style, pressure behavior, and career-fit guidance.
          </p>
        </section>

        <ShortformV2Quiz
          tier={ageTier}
          mood={mood}
          funMode={funMode}
          landmark={landmark?.landmark}
          theme={theme}
          onComplete={handleQuizComplete}
          onExit={handleQuizExit}
          onQuizStarted={handleQuizStarted}
        />

        {!isQuizInProgress && <section
          aria-labelledby="quiz-seo-heading"
          className="relative mx-auto w-[min(1080px,calc(100%-32px))] px-0 pb-20 pt-10 text-white/80"
        >
          <div className="rounded-[32px] border border-white/10 bg-black/35 p-5 shadow-2xl backdrop-blur-xl md:p-8">
            <p className="mb-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#315f74]">Before you start</p>
            <h2 id="quiz-seo-heading" className="max-w-3xl text-2xl font-black tracking-tight text-white md:text-4xl">
              A free career quiz for clearer work style, communication, and role fit.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-white/70 md:text-base md:leading-7">
              What Career Fits turns a short set of answers into one practical result. It blends Big Five
              traits, MBTI-style preference patterns, and DISC-style work behavior so your result is more useful than a
              single label. Read more about the <a className="underline underline-offset-4" href="/">free career quiz</a> on the homepage.
            </p>

            <div className="mt-7 grid gap-3 md:grid-cols-3">
              <article className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                <h3 className="text-sm font-black text-white">What you’ll get</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  A readable personality snapshot, work-style notes, communication clues, pressure behavior, and role-fit direction.
                </p>
              </article>
              <article className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                <h3 className="text-sm font-black text-white">What it measures</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Big Five trait signals, MBTI-style patterns, DISC work behavior, decision style, motivation, and team fit.
                </p>
              </article>
              <article className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                <h3 className="text-sm font-black text-white">Privacy</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  Your answers and result are saved on our servers, with no name or account attached, so we can show and recover your result. We never sell quiz results. See Privacy for details.
                </p>
              </article>
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">Common questions</h2>
              <div className="mt-4 grid gap-3">
                <details className="rounded-3xl border border-white/10 bg-white/[0.045] p-4" open>
                  <summary className="cursor-pointer text-sm font-black text-white">What career fits me?</summary>
                  <p className="mt-2 text-sm leading-6 text-white/70">{`Take this free ${QUESTION_COUNT}-question quiz to get a starting picture of careers that may fit how you like to work. It is not a diagnosis or a decision. Use the result to explore a class, a conversation, or a small experiment.`}</p>
                </details>
                <details className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <summary className="cursor-pointer text-sm font-black text-white">Is there a free career quiz for teens?</summary>
                  <p className="mt-2 text-sm leading-6 text-white/70">Yes. The quiz is free, and no account or name is needed. It is built for junior high and high school students, and a parent or counselor can sit with them. It suggests directions to explore. It does not pick a job.</p>
                </details>
                <details className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <summary className="cursor-pointer text-sm font-black text-white">Is this a work style quiz or a career quiz?</summary>
                  <p className="mt-2 text-sm leading-6 text-white/70">Both. The questions look at how you like to work — focus, decisions, people, and pressure — then suggest career directions to explore. Work style is how the quiz reads you. “What career fits me” is the question it helps you start answering.</p>
                </details>
                <details className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <summary className="cursor-pointer text-sm font-black text-white">Do I need an account to take the career quiz?</summary>
                  <p className="mt-2 text-sm leading-6 text-white/70">No. You can finish without an account and without your name. Your result is saved with a random session ID. Results not linked to an account are deleted automatically after 30 days.</p>
                </details>
                <details className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                  <summary className="cursor-pointer text-sm font-black text-white">Is this quiz a test I can fail, or a diagnosis?</summary>
                  <p className="mt-2 text-sm leading-6 text-white/70">No. It is a self-report reflection tool, not a clinical assessment, hiring screen, or placement test. There are no right answers, and it does not tell you what job you must do.</p>
                </details>
              </div>
            </div>

          </div>
        </section>}
      </main>
    </div>
  );
}
