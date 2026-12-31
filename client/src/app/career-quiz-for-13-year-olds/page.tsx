import type { Metadata } from "next";
import { GuidePageView } from "@/components/seo/GuidePageView";
import { getGuidePage } from "@/lib/guidePages";
import { publicPageMetadata } from "@/lib/seo";

const path = "/career-quiz-for-13-year-olds";

export const metadata: Metadata = publicPageMetadata(path);

export default function CareerQuizForThirteenYearOldsPage() {
  return <GuidePageView page={getGuidePage(path)} />;
}
