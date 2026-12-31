import { QUESTION_COUNT } from "@/lib/quiz/quizConfig";
import { ANONYMOUS_RETENTION_SENTENCE } from "@/lib/privacy/publicPrivacyCopy";

export type HomepageFaq = { q: string; a: string };

/** Homepage-only questions. These are distinct from the /faq list. */
export const HOMEPAGE_FAQS: HomepageFaq[] = [
  {
    q: "What career will best suit me?",
    a: "No single quiz can name the one career that suits you best. Compare the activities you enjoy, how you like to work, your skills, and the training each career needs. A career quiz suggests directions to explore; try a class, project, or conversation to test them.",
  },
  {
    q: "Is this career quiz free, and do I need to sign up?",
    a: "The career quiz is free, and you can see your result without creating an account or entering your name.",
  },
  {
    q: "How long does the career quiz take, and how many questions are there?",
    a: `There are ${QUESTION_COUNT} questions, and the quiz has no timer.`,
  },
  {
    q: "Who can take this free career quiz?",
    a: "The quiz is for junior high and high school students, college students, and adults. For students under 13, the Terms say use should be teacher-led.",
  },
  {
    q: "Is my result saved, and does the quiz diagnose anything?",
    a: `We save your answers and result on our servers so we can show and recover the result. We do not ask for your name. ${ANONYMOUS_RETENTION_SENTENCE} The quiz is for career exploration, not diagnosis, and it does not tell you which job you must choose.`,
  },
];
