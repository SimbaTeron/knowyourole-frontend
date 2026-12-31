import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { HOMEPAGE_FAQS } from "@/lib/homepageFaq";
import { QUESTION_COUNT } from "@/lib/quiz/quizConfig";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata("/");

const homepageFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://whatcareerfits.com/#faq",
  mainEntity: HOMEPAGE_FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Home() {
  return (
    <div className="kyr-home-page">
      <style>{`
        .kyr-home-page {
          min-height: 100vh;
          overflow-x: hidden;
          background: #03040d;
          color: #f8fbff;
          font-family: 'IBM Plex Sans', 'IBM Plex Sans Fallback', Arial, sans-serif;
        }

        .kyr-home-page * { box-sizing: border-box; }

        /* Reuse the deployed Workday production palette when its theme layer is active. */
        html.kyr-workday .kyr-home-page .trust-section,
        html.kyr-workday .kyr-home-page .final-section {
          background: var(--workday-paper) !important;
          border-color: var(--workday-line) !important;
        }
        html.kyr-workday .kyr-home-page .trust-title,
        html.kyr-workday .kyr-home-page .final-title {
          color: var(--workday-ink) !important;
          font-family: var(--font-serif) !important;
        }
        html.kyr-workday .kyr-home-page .trust-copy,
        html.kyr-workday .kyr-home-page .final-copy,
        html.kyr-workday .kyr-home-page .quiz-facts,
        html.kyr-workday .kyr-home-page .method-link {
          color: var(--workday-muted) !important;
        }
        html.kyr-workday .kyr-home-page .final-panel {
          background: var(--workday-surface) !important;
          border-color: var(--workday-line) !important;
          box-shadow: var(--workday-shadow) !important;
        }
        html.kyr-workday .kyr-home-page .final-panel .primary-cta {
          color: var(--workday-paper) !important;
        }

        .home-shell { width: min(1120px, calc(100% - 40px)); margin: 0 auto; }

        .hero-section {
          position: relative;
          isolation: isolate;
          padding: clamp(96px, 10vw, 132px) 0 clamp(54px, 7vw, 86px);
        }

        .hero-section::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -2;
          background:
            radial-gradient(circle at 16% 18%, rgba(70, 216, 255, 0.18), transparent 31%),
            radial-gradient(circle at 78% 22%, rgba(139, 92, 255, 0.20), transparent 34%),
            linear-gradient(135deg, #06131b 0%, #050712 45%, #10051a 100%);
        }

        .hero-section::after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: 0.28;
          background-image:
            linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
          background-size: 76px 76px;
          mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.65) 72%, transparent 100%);
        }

        .hero-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(320px, 0.78fr);
          align-items: center;
          gap: clamp(32px, 6vw, 74px);
        }

        .eyebrow {
          margin: 0 0 14px;
          color: #aeefff;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .hero-title {
          max-width: 690px;
          margin: 0;
          color: #f8fbff !important;
          font-family: 'Space Grotesk', 'Space Grotesk Fallback', Arial, sans-serif;
          font-size: clamp(3.025rem, 5.8vw, 5.3rem);
          line-height: 0.9;
          letter-spacing: -0.076em;
          font-weight: 950;
        }

        .hero-subtitle {
          max-width: 580px;
          margin: 20px 0 0;
          color: rgba(248,251,255,0.76);
          font-size: clamp(1rem, 1.5vw, 1.15rem);
          line-height: 1.52;
          font-weight: 620;
          letter-spacing: -0.018em;
        }

        .primary-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 52px;
          margin-top: 24px;
          padding: 0 30px;
          border-radius: 999px;
          background: linear-gradient(135deg, #48dcff, #7657ff 58%, #ff5de4);
          color: #fff;
          text-decoration: none;
          font-size: 15.5px;
          font-weight: 950;
          letter-spacing: -0.01em;
          box-shadow: 0 18px 48px rgba(70,216,255,0.22), inset 0 1px 0 rgba(255,255,255,0.4);
          transition: transform 180ms ease, box-shadow 180ms ease;
        }

        .primary-cta:hover { transform: translateY(-2px); box-shadow: 0 22px 58px rgba(139,92,255,0.32), inset 0 1px 0 rgba(255,255,255,0.44); }
        .primary-cta:focus-visible, .method-link:focus-visible, .footer-links a:focus-visible { outline: 3px solid #8deaff; outline-offset: 4px; }

        .quiz-facts {
          margin: 14px 0 0;
          color: rgba(248,251,255,0.62);
          font-size: 13px;
          font-weight: 750;
          letter-spacing: -0.01em;
        }

        .result-preview { min-width: 0; }
        .preview-label {
          display: block;
          margin: 0 0 10px;
          color: #315f74;
          text-shadow: 0 1px 0 rgba(255,255,255,0.58);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .sample-card {
          position: relative;
          overflow: hidden;
          padding: clamp(18px, 2.6vw, 26px);
          border: 1px solid rgba(255,255,255,0.17);
          border-radius: 30px;
          background:
            radial-gradient(circle at 88% 8%, rgba(70,216,255,0.22), transparent 31%),
            radial-gradient(circle at 2% 96%, rgba(255,93,228,0.14), transparent 37%),
            linear-gradient(150deg, rgba(255,255,255,0.12), rgba(255,255,255,0.045));
          box-shadow: 0 30px 100px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.16);
          backdrop-filter: blur(26px);
        }

        .sample-card > * { position: relative; z-index: 1; }
        .sample-type {
          display: inline-flex;
          padding: 7px 11px;
          border: 1px solid rgba(49,95,116,0.22);
          border-radius: 999px;
          background: rgba(223,243,250,0.86);
          color: #315f74;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.06em;
        }

        .sample-title {
          margin: 16px 0 18px;
          color: #fff;
          font-size: clamp(2.5rem, 4.8vw, 3.65rem);
          line-height: 0.88;
          letter-spacing: -0.075em;
          font-weight: 950;
        }

        .role-preview {
          padding: 16px;
          border-radius: 20px;
          background: rgba(246,227,198,0.92);
          color: #15100d;
        }

        .role-preview small {
          display: block;
          color: rgba(74,54,28,0.64);
          font-size: 9px;
          font-weight: 950;
          letter-spacing: 0.15em;
          text-transform: uppercase;
        }
        .role-preview h3 { margin: 5px 0 7px; color: #15100d; font-size: clamp(1.2rem, 2vw, 1.45rem); line-height: 1; letter-spacing: -0.04em; font-weight: 950; }
        .role-preview p { margin: 0; color: rgba(21,16,13,0.72); font-size: 12px; line-height: 1.4; font-weight: 720; }

        .result-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin: 14px 0 0;
          padding: 0;
          list-style: none;
        }
        .result-list li {
          padding: 9px 10px;
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 14px;
          background: rgba(3,4,13,0.28);
          color: rgba(248,251,255,0.78);
          font-size: 11px;
          line-height: 1.28;
          font-weight: 760;
        }
        .preview-details { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 14px; }
        .preview-detail { min-width: 0; padding: 11px; border: 1px solid rgba(255,255,255,0.10); border-radius: 14px; background: rgba(3,4,13,0.28); }
        .preview-detail-label { display: block; color: rgba(174,239,255,0.72); font-size: 8px; font-weight: 900; letter-spacing: 0.12em; text-transform: uppercase; }
        .preview-detail strong { display: block; margin-top: 5px; color: #fff; font-size: 13px; line-height: 1.2; }
        .preview-detail p { margin: 5px 0 0; color: rgba(248,251,255,0.68); font-size: 10px; line-height: 1.36; font-weight: 650; }
        .trait-bars { display: grid; gap: 8px; margin-top: 7px; }
        .trait-bar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 8px; align-items: center; color: rgba(248,251,255,0.72); font-size: 11px; font-weight: 800; }
        .trait-bar b { font-size: 11px; font-weight: 800; letter-spacing: 0; white-space: nowrap; }
        .trait-bar i { grid-column: 1 / -1; display: block; height: 5px; overflow: hidden; border-radius: 999px; background: rgba(255,255,255,0.12); }
        .trait-bar i::after { content: ''; display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #48dcff, #a78bfa); }
        .trait-bar:nth-child(1) i::after { width: 82%; }.trait-bar:nth-child(2) i::after { width: 74%; }.trait-bar:nth-child(3) i::after { width: 68%; }

        .how-section { padding: clamp(48px, 7vw, 84px) 0; background: #070817; }
        .how-heading { max-width: 700px; margin: 0; color: #fff; font-size: clamp(2rem, 4vw, 3.65rem); line-height: 0.94; letter-spacing: -0.06em; font-weight: 950; }
        .how-copy { max-width: 640px; margin: 16px 0 0; color: rgba(248,251,255,0.66); font-size: 15px; line-height: 1.58; font-weight: 650; }
        .how-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 30px 0 0; padding: 0; list-style: none; }
        .how-step { min-height: 170px; padding: 20px; border: 1px solid rgba(255,255,255,0.11); border-radius: 20px; background: rgba(255,255,255,0.045); }
        .how-step-number { display: block; color: #aeefff; font-size: 10px; font-weight: 950; letter-spacing: 0.14em; }
        .how-step h3 { margin: 14px 0 8px; color: #fff; font-size: 1.2rem; line-height: 1; letter-spacing: -0.04em; }
        .how-step p { margin: 0; color: rgba(248,251,255,0.68); font-size: 13px; line-height: 1.46; font-weight: 650; }

        .trust-section {
          padding: clamp(48px, 7vw, 84px) 0;
          border-top: 1px solid rgba(255,255,255,0.08);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          background: linear-gradient(180deg, #03040d, #070817 52%, #03040d);
        }
        .trust-panel {
          display: grid;
          grid-template-columns: minmax(0, 0.82fr) minmax(260px, 0.58fr);
          gap: clamp(28px, 6vw, 76px);
          align-items: end;
        }
        .trust-title { max-width: 620px; margin: 0; color: #fff; font-size: clamp(2rem, 4vw, 3.65rem); line-height: 0.94; letter-spacing: -0.06em; font-weight: 950; }
        .trust-copy { margin: 0; color: rgba(248,251,255,0.66); font-size: 15px; line-height: 1.58; font-weight: 650; }
        .method-link { display: inline-flex; margin-top: 16px; color: #aeefff; font-size: 14px; font-weight: 900; text-underline-offset: 4px; }

        .final-section { padding: clamp(48px, 7vw, 82px) 0; background: #03040d; }
        .final-panel {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: clamp(24px, 4vw, 42px);
          border: 1px solid rgba(255,255,255,0.13);
          border-radius: 28px;
          background: linear-gradient(135deg, rgba(70,216,255,0.12), rgba(139,92,255,0.10), rgba(255,93,228,0.10));
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.10);
        }
        .final-title { margin: 0; color: #fff; font-size: clamp(1.75rem, 3.5vw, 3rem); line-height: 0.96; letter-spacing: -0.06em; font-weight: 950; }
        .final-copy { margin: 9px 0 0; color: rgba(248,251,255,0.67); font-size: 14px; line-height: 1.45; font-weight: 650; }
        .final-panel .primary-cta { margin: 0; flex: 0 0 auto; }

        .home-footer { padding: 24px 0; border-top: 1px solid rgba(255,255,255,0.08); color: rgba(248,251,255,0.46); font-size: 12px; }
        .guide-section, .after-section, .decide-section, .faq-section { padding: 28px 0 8px; background: #f8f3e8; color: #12263a; }
        .guide-section h2, .after-section h2, .decide-section h2, .faq-section h2 { margin: 0; font-family: "Space Grotesk", "Space Grotesk Fallback", Arial, sans-serif; font-size: clamp(1.6rem, 3vw, 2.2rem); letter-spacing: -0.04em; }
        .guide-section p, .after-section p, .decide-section p, .faq-section p { margin: 8px 0 0; color: #405f72; font-size: 15px; line-height: 1.5; }
        .guide-links { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0 0; padding: 0; list-style: none; }
        .guide-links a { display: inline-flex; align-items: center; min-height: 40px; padding: 0 12px; border: 1px solid rgba(18,38,58,.2); background: #fffdf8; color: #12263a; text-decoration: none; font-weight: 800; font-size: 13px; }
        .after-steps, .decide-check { margin: 16px 0 0; padding-left: 1.2rem; }
        .after-steps li, .decide-check li { margin: 8px 0; color: #12263a; font-size: 15px; line-height: 1.5; }
        .decide-table-wrap { overflow-x: auto; margin-top: 16px; }
        .decide-table { width: 100%; border-collapse: collapse; background: #fffdf8; }
        .decide-table th, .decide-table td { border: 1px solid rgba(18,38,58,.16); padding: 10px 12px; text-align: left; vertical-align: top; color: #28475d; font-size: 14px; line-height: 1.45; }
        .decide-table th { color: #12263a; font-weight: 800; background: #f8f3e8; }
        .faq-list { margin: 16px 0 0; }
        .faq-list details { margin: 0 0 10px; padding: 12px 14px; border: 1px solid rgba(18,38,58,.16); background: #fffdf8; }
        .faq-list summary { cursor: pointer; font-weight: 800; color: #12263a; }
        .home-inline-link { color: #1f5b70; font-weight: 800; }
        .footer-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 18px; }
        .footer-links { display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: center; }
        .footer-links a { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: 0 8px; color: rgba(248,251,255,0.52); text-decoration: none; }
        .footer-links a:hover { color: #8deaff; }

        @media (max-width: 860px) {
          .hero-grid, .trust-panel { grid-template-columns: 1fr; }
          .hero-section { padding-top: 94px; }
          .result-preview { max-width: 560px; }
        }

        @media (max-width: 640px) {
          .home-shell { width: min(100% - 28px, 1120px); }
          .hero-section { padding: 86px 0 48px; }
          .hero-title { font-size: clamp(2.655rem, 13.1vw, 3.675rem); }
          .hero-subtitle { font-size: 0.98rem; }
          .primary-cta { width: 100%; }
          .quiz-facts { line-height: 1.55; }
          .sample-card { border-radius: 24px; }
          .result-list, .preview-details, .how-steps { grid-template-columns: 1fr; }
          .how-step { min-height: 0; }
          .trust-section, .how-section, .final-section { padding: 46px 0; }
          .final-panel { align-items: stretch; border-radius: 24px; }
          .final-panel .primary-cta { width: 100%; }
        }

        @media (max-width: 360px) {
          .hero-title { min-height: 7lh; }
        }

        @media (max-width: 414px) and (max-height: 740px) {
          .hero-title {
            min-height: 0;
            font-size: 1.65rem;
            line-height: 0.95;
            letter-spacing: -0.04em;
          }
          .hero-subtitle { margin-top: 10px; font-size: 0.9rem; line-height: 1.35; }
          .eyebrow { margin-bottom: 8px; }
          .hero-section .primary-cta { margin-top: 12px; }
        }
      `}</style>

      <AppHeader />
      <script
        id="kyr-home-faq-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageFaqJsonLd).replace(/</g, "\\u003c") }}
      />

      <main>
        <section className="hero-section" aria-labelledby="home-hero-title">
          <div className="home-shell hero-grid">
            <div>
              <p className="eyebrow">For students and adults</p>
              <h1 id="home-hero-title" className="hero-title">
                Free Career Quiz: What Career Fits Me?
              </h1>
              <p className="hero-subtitle">
                {`If you're asking “What career is right for me?” or “What career fits me?”, take our free career quiz. Answer ${QUESTION_COUNT} questions about how you like to work or study, with no sign-up or name needed. You'll get a work-style result and career directions to explore.`}
              </p>
              <a className="primary-cta" href="/quiz">Take the free quiz</a>
              <p className="quiz-facts">{`${QUESTION_COUNT} questions · No timer · No account or name needed · `}<a href="/privacy">What we store</a></p>
            </div>

            <aside className="result-preview" aria-label="Example What Career Fits result">
              <span className="preview-label">An example of your result</span>
              <div className="sample-card">
                <span className="sample-type">INTJ-style pattern</span>
                <h2 className="sample-title">Systems<br />Builder</h2>
                <div className="role-preview">
                  <small>Best-fit role direction</small>
                  <h3>Strategic Analyst</h3>
                  <p>Explore the environments, problems, and working patterns that may fit you best.</p>
                </div>
                <div className="preview-details" aria-label="What the example result includes">
                  <section className="preview-detail">
                    <span className="preview-detail-label">Archetype</span>
                    <strong>Systems Builder</strong>
                    <p>A concise work-style pattern, not a permanent label.</p>
                  </section>
                  <section className="preview-detail">
                    <span className="preview-detail-label">Trait signals</span>
                    <div className="trait-bars" aria-label="Example trait signals, shown as leans rather than exact scores">
                      <span className="trait-bar"><span>Curiosity</span><b>Strong lean</b><i aria-hidden="true" /></span>
                      <span className="trait-bar"><span>Structure</span><b>Strong lean</b><i aria-hidden="true" /></span>
                      <span className="trait-bar"><span>Independence</span><b>Moderate lean</b><i aria-hidden="true" /></span>
                    </div>
                  </section>
                  <section className="preview-detail">
                    <span className="preview-detail-label">Role fit</span>
                    <strong>Strategic Analyst</strong>
                    <p>One direction to compare with nearby possibilities.</p>
                  </section>
                  <section className="preview-detail">
                    <span className="preview-detail-label">Decision brief</span>
                    <strong>Try one real experiment</strong>
                    <p>Use your result to choose a small project, conversation, or role to investigate.</p>
                  </section>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="how-section" aria-labelledby="how-title">
          <div className="home-shell">
            <p className="eyebrow">A simple, fixed flow</p>
            <h2 id="how-title" className="how-heading">Here&apos;s how your result comes together.</h2>
            <p className="how-copy">The quiz is designed to give you practical language for a next conversation or experiment—not to assign a permanent identity or make a career decision for you.</p>
            <ol className="how-steps">
              <li className="how-step">
                <span className="how-step-number">STEP 01</span>
                <h3>{`Answer ${QUESTION_COUNT} questions`}</h3>
                <p>Respond for your usual work, study, or project pattern—not the version of you that sounds most impressive.</p>
              </li>
              <li className="how-step">
                <span className="how-step-number">STEP 02</span>
                <h3>See your work-style picture</h3>
                <p>Get trait signals, preference language, communication patterns, and an explanation of the evidence.</p>
              </li>
              <li className="how-step">
                <span className="how-step-number">STEP 03</span>
                <h3>Explore a next direction</h3>
                <p>Compare possible roles and choose one small experiment worth testing in real life.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className="after-section" aria-labelledby="after-title">
          <div className="home-shell">
            <h2 id="after-title">{`What happens after you answer the ${QUESTION_COUNT} questions?`}</h2>
            <ol className="after-steps">
              <li><strong>Start the quiz.</strong> Open the <a className="home-inline-link" href="/quiz">career quiz</a>. You don't need an account or to enter your name.</li>
              <li><strong>Answer for a typical week.</strong> Think about your usual schoolwork, projects, or job. There are no right answers.</li>
              <li><strong>Read your work-style result.</strong> See how your answers relate to focus, decisions, people, and communication.</li>
              <li><strong>Mark what fits and what doesn't.</strong> You can disagree with any part of the result.</li>
              <li><strong>Compare two directions.</strong> Look at the daily work, training, and cost of each direction.</li>
              <li><strong>Try one small thing.</strong> Choose a class, a short project, or a conversation with someone who does that work.</li>
            </ol>
          </div>
        </section>

        <section className="decide-section" aria-labelledby="decide-title">
          <div className="home-shell">
            <h2 id="decide-title">How to decide what career is right for me</h2>
            <p>Start with three things: what you enjoy doing, how you like to work, and what you're willing to learn. What Career Fits focuses on how you like to work. It uses Big Five-informed traits, MBTI-style patterns, and DISC-style work behavior. It is built for reflection and career exploration, not diagnosis, hiring, or predicting your future. Read <a className="home-inline-link" href="/methodology">how the quiz works</a>.</p>
            <div className="decide-table-wrap">
              <table className="decide-table">
                <thead>
                  <tr>
                    <th>What you want to understand</th>
                    <th>A useful next step</th>
                    <th>What it adds</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>How you like to work or study</td>
                    <td>Take this work-style career quiz</td>
                    <td>Preferences to compare with your real experience</td>
                  </tr>
                  <tr>
                    <td>Which kinds of work interest you</td>
                    <td><a className="home-inline-link" href="https://www.mynextmove.org/explore/ip">O*NET Interest Profiler</a></td>
                    <td>A separate view based on work interests</td>
                  </tr>
                  <tr>
                    <td>What a specific job involves</td>
                    <td><a className="home-inline-link" href="https://www.mynextmove.org/">My Next Move</a></td>
                    <td>Job tasks and training information</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h2 id="checklist-title" style={{ marginTop: 28 }}>Before you choose a direction</h2>
            <ul className="decide-check">
              <li>I marked the parts of my result that sound like me and the parts that don't.</li>
              <li>I picked two career directions to compare.</li>
              <li>I checked the training each direction usually requires.</li>
              <li>I chose one small activity to try.</li>
            </ul>
          </div>
        </section>

        <section className="trust-section model-section" aria-labelledby="trust-title">
          <div className="home-shell trust-panel">
            <div>
              <p className="eyebrow">Grounded in multiple lenses</p>
              <h2 id="trust-title" className="trust-title section-title">A practical read, not a verdict on who you are.</h2>
            </div>
            <div>
              <p className="trust-copy section-copy">
                What Career Fits brings together Big Five trait language, familiar MBTI-style patterns, and DISC-style work behavior. It is built for reflection and career exploration — not diagnosis, hiring, or predicting your future.
              </p>
              <a className="method-link" href="/methodology">Read the methodology</a>
            </div>
          </div>
        </section>

        <section className="guide-section" aria-labelledby="guide-title">
          <div className="home-shell">
            <h2 id="guide-title">Guides for a specific question</h2>
            <p>The same free quiz, with a page for the decision in front of you. Each one explains what the quiz can and cannot tell you.</p>
            <ul className="guide-links">
              <li><a href="/career-quiz-for-13-year-olds">Career quiz for 13 year olds and middle school</a></li>
              <li><a href="/career-quiz-for-high-school-students">Career quiz for high school students</a></li>
              <li><a href="/career-quiz-for-teens">Career quiz for teens</a></li>
              <li><a href="/careers/trades-career-quiz">Trades career quiz</a></li>
              <li><a href="/careers/creator-careers-quiz">Creator careers quiz</a></li>
              <li><a href="/for-parents">Career quiz guide for parents</a></li>
              <li><a href="/for-counselors">Career quiz lesson for counselors</a></li>
              <li><a href="/careers">Browse all career paths</a></li>
            </ul>
          </div>
        </section>

        <section className="faq-section" aria-labelledby="home-faq-title">
          <div className="home-shell">
            <h2 id="home-faq-title">Free career quiz FAQ</h2>
            <div className="faq-list">
              {HOMEPAGE_FAQS.map((item) => (
                <details key={item.q} open>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <p>More questions are answered on the <a className="home-inline-link" href="/faq">FAQ page</a>. See the <a className="home-inline-link" href="/privacy">privacy policy</a> and <a className="home-inline-link" href="/student-data">student data page</a> for details.</p>
            <p><a className="home-inline-link" href="/quiz">Take the free career quiz</a></p>
          </div>
        </section>

        <section className="final-section testimonial-section" aria-labelledby="final-title">
          <div className="home-shell">
            <div className="final-panel testimonial-card">
              <div>
                <h2 id="final-title" className="final-title section-title">{`Get a useful starting point in ${QUESTION_COUNT} questions.`}</h2>
                <p className="final-copy section-copy">No account or name needed. Your result is saved without your name so you can come back to it.</p>
              </div>
              <a className="primary-cta" href="/quiz">Take the free quiz</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-shell footer-row">
          <span>© 2026 What Career Fits</span>
          <nav className="footer-links" aria-label="Footer links">
            <a href="/privacy">Privacy</a>
            <a href="/privacy#cookie-preferences">Cookie Settings</a>
            <a href="/methodology">Methodology</a>
            <a href="/terms">Terms</a>
            <a href="/faq">FAQ</a>
            <a href="/about">About</a>
            <a href="/for-schools">For schools</a>
            <a href="/for-parents">For parents</a>
            <a href="/for-counselors">For counselors</a>
            <a href="/career-quiz-for-teens">Quiz for teens</a>
            <a href="/career-quiz-for-high-school-students">High school</a>
            <a href="/career-quiz-for-13-year-olds">Middle school</a>
            <a href="/careers/trades-career-quiz">Trades</a>
            <a href="/careers/creator-careers-quiz">Creators</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
