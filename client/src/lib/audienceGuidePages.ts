import { QUESTION_COUNT } from "@/lib/quiz/quizConfig";
import {
  ANONYMOUS_RETENTION_SENTENCE,
  DELETION_REQUEST_SENTENCE,
} from "@/lib/privacy/publicPrivacyCopy";
import type { GuidePage } from "@/lib/guidePages";

const quizCount = QUESTION_COUNT;
const UPDATED = "2026-12-31";

export const highSchoolGuide: GuidePage = {
  path: "/career-quiz-for-high-school-students",
  slug: "career-quiz-for-high-school-students",
  title: "Free Career Quiz for High School Students, No Sign-Up",
  description:
    `Take a free career quiz for high school students. Answer ${quizCount} questions to find ideas for classes, clubs, jobs and life after graduation. No sign-up.`,
  h1: "Free Career Quiz for High School Students",
  eyebrow: "For high school students",
  intro:
    `Our career quiz for high school students is free and has ${quizCount} questions about how you like to work, study, and solve problems. You don't need to sign up or enter your name. Use your result to choose classes, activities, and careers to explore, whether you're thinking about college, a trade, or working after graduation.`,
  breadcrumbs: [{ name: "Career quiz for high school students", path: "/career-quiz-for-high-school-students" }],
  sections: [
    {
      heading: "What you'll get",
      paragraphs: [
        "This is the same [free career quiz](/) you'll find on our homepage. It looks at how you focus, make decisions, and work with other people, using Big Five-informed traits, MBTI-style patterns, and DISC-style work behavior. Your result describes your work style and suggests directions, which can include hands-on trades, creative work, helping roles, or more structured work.",
        "It's a reflection tool, not a test you pass or a diagnosis. It doesn't pick your major or your job, and you don't need work experience to take it.",
      ],
    },
    {
      heading: "How to use your career quiz result",
      paragraphs: ["Keep the next step small. A result is a starting point, not a decision."],
      steps: [
        { name: "Take the quiz.", detail: "Answer for a typical week. Think about group projects, homework, clubs, volunteering, or a part-time job. You can go back and change an answer." },
        { name: "Mark your reaction.", detail: "Write down one part of the result that sounds like you and one part that doesn't." },
        { name: "Choose two directions.", detail: "Pick one that appeared in your result and one other direction you're curious about." },
        { name: "Look up the real work.", detail: "Use [My Next Move](https://www.mynextmove.org/) to read what people in those jobs do and what training they usually need." },
        { name: "Find something to do this semester.", detail: "Look through your school's course list, clubs, volunteering, and work opportunities for a way to try each direction." },
        { name: "Talk to your counselor or another trusted adult.", detail: "Bring your two directions and ask which classes or programs your school offers." },
        { name: "Check back later.", detail: "After you've tried something, decide whether to keep exploring it, change direction, or retake the quiz." },
      ],
    },
    {
      heading: "What to try in each year of high school",
      paragraphs: ["These are suggestions, not deadlines. Start wherever you are now."],
      table: {
        headers: ["Year", "A useful question", "Something to try"],
        rows: [
          ["9th grade", "What kinds of activities do I enjoy enough to come back to?", "Try a club or elective that is new to you. Keep a short list of activities you liked."],
          ["10th grade", "Do I like the subject itself, or the way the class is taught?", "Compare two classes or projects. Start looking at career and technical education courses."],
          ["11th grade", "What does this work look like outside school?", "Ask your counselor about job shadowing, a school program, or someone working in the field you could talk to."],
          ["12th grade", "What is a realistic next step after graduation?", "Compare programs by cost, training, and requirements. Bring your notes to a meeting with your counselor."],
        ],
      },
    },
    {
      heading: "Comparing paths after high school",
      paragraphs: [
        "The same interest can lead down more than one path. Someone who likes building things, for example, could explore an engineering class, a construction program, or a job helping a local repair business.",
        "If hands-on work sounds interesting, read the [trades career quiz](/careers/trades-career-quiz). If you like making or editing things, see the [creator careers quiz](/careers/creator-careers-quiz). You can also [browse career paths](/careers).",
      ],
      table: {
        headers: ["Path", "How to explore it in high school", "What to ask"],
        rows: [
          ["Four-year college", "Take introductory classes or join a related club", "Which subjects are part of this major, and can I change majors later?"],
          ["Community college", "Ask about dual enrollment or transfer options", "Does this course or program transfer or lead to a certificate?"],
          ["Skilled trade or apprenticeship", "Take a career and technical class or make a small project", "What training, age requirements, and costs apply locally?"],
          ["Creative work", "Make a writing sample, design, video, or recording", "What work does a person in this role do on an ordinary day?"],
          ["Work, volunteering, or military service", "Talk with a counselor, employer, or service member", "What training is provided, and what commitments would I make?"],
        ],
      },
    },
    {
      heading: "Checklist for your next counselor meeting",
      paragraphs: [
        "Questions you can ask: \"Which classes at this school would help me explore this?\" \"Is there a club, internship, or job-shadowing opportunity I could join?\" \"What paths do students take if they don't go straight to a four-year college?\"",
      ],
      checklist: [
        "I wrote down two directions I want to compare.",
        "I noted one part of my result that fits and one that doesn't.",
        "I found one class, club, or project related to at least one direction.",
        "I looked up the training or education each direction usually needs.",
        "I asked my counselor which opportunities are available at my school.",
        "I considered cost, time, and transportation.",
      ],
    },
    {
      heading: "Privacy for students and parents",
      paragraphs: [
        "You don't need an account, and the quiz doesn't ask for your name. We save your quiz answers, the result, a random session ID, and the age range you choose, so we can show and recover your result. Optional feedback is saved only if you choose to send it. We don't sell quiz results.",
        `${ANONYMOUS_RETENTION_SENTENCE} Print or copy anything you want to keep longer. ${DELETION_REQUEST_SENTENCE} Google Analytics runs only after someone turns it on in cookie settings; Vercel Web Analytics counts page visits without cookies or identifiers.`,
        "Read the full details on [student data and privacy](/student-data) and in our [privacy policy](/privacy). Parents can find conversation questions in our [career quiz guide for parents](/for-parents).",
      ],
    },
    {
      heading: "For teachers and counselors",
      paragraphs: [
        "Classroom use is free. Our [counselor lesson plan](/for-counselors) turns the quiz into a reflection activity, and the [schools page](/for-schools) explains student data and network access. Don't use results for grades, placement, or admissions.",
      ],
    },
    {
      heading: "Explore more",
      paragraphs: [
        `Learn about our [free career quiz](/) and explore what career fits me. You can also [start the ${quizCount}-question quiz](/quiz).`,
        "Younger student? See the [career quiz for 13 year olds and middle school](/career-quiz-for-13-year-olds). You can also read the [career quiz for teens](/career-quiz-for-teens), [how to use personality tests for career direction](/learn/how-to-use-personality-tests-for-career-direction), and [how the quiz works](/methodology).",
      ],
    },
  ],
  faqs: [
    {
      q: "Is this career quiz for high school students really free?",
      a: `Yes. You can answer all ${quizCount} questions and see your result without paying, creating an account, or entering your name.`,
    },
    {
      q: "Do I need work experience to take it?",
      a: "No. Answer based on your usual experience with schoolwork, clubs, projects, volunteering, or a job if you have one. There are no right or wrong answers.",
    },
    {
      q: "Should a career quiz decide my college major?",
      a: "No. Use the result as one input when choosing classes or activities to try. Compare it with your interests, your school's options, training requirements, and advice from people you trust.",
    },
    {
      q: "What does the site save when I take the quiz?",
      a: `We save your answers and result with a random session ID and the age range you choose. No name is attached. ${ANONYMOUS_RETENTION_SENTENCE}`,
    },
    {
      q: "Can I retake the quiz later in high school?",
      a: "Yes. You can retake it to compare how you answered at different times. For the most comparable results, answer from a typical week rather than a particularly stressful day.",
    },
  ],
  related: [
    "/",
    "/quiz",
    "/career-quiz-for-13-year-olds",
    "/career-quiz-for-teens",
    "/for-parents",
    "/for-counselors",
    "/for-schools",
    "/careers/trades-career-quiz",
    "/careers/creator-careers-quiz",
    "/methodology",
    "/privacy",
  ],
  lastModified: UPDATED,
};

export const ageThirteenGuide: GuidePage = {
  path: "/career-quiz-for-13-year-olds",
  slug: "career-quiz-for-13-year-olds",
  title: "Free Career Quiz for 13 Year Olds | What Career Fits",
  description:
    `A free career quiz for 13 year olds and middle school students. Answer ${quizCount} questions and explore classes, clubs and jobs. No name or account needed.`,
  h1: "Free Career Quiz for 13 Year Olds and Middle School",
  eyebrow: "For 13 year olds and middle school",
  intro:
    `Our career quiz for 13 year olds is a free way to explore how you like to learn, make things, and work with other people. It has ${quizCount} questions, and you don't need an account or to type in your name. You don't have to choose a job; use your result to find a class, club, or activity to try.`,
  breadcrumbs: [{ name: "Career quiz for 13 year olds", path: "/career-quiz-for-13-year-olds" }],
  sections: [
    {
      heading: "If you're under 13",
      paragraphs: [
        "Take the quiz with your teacher, as part of a teacher-led activity. Don't enter an email address or other personal information.",
      ],
    },
    {
      heading: "What the quiz tells you",
      paragraphs: [
        "This is the same [free career quiz](/) on the What Career Fits homepage. Think of \"work style\" as the way you like to do things. Maybe you like following clear steps, trying new ideas, working by yourself, or figuring things out with a team.",
        "The quiz is for middle school and junior high students who are curious about different kinds of jobs. It isn't a test, and you can't fail it. It is not a diagnosis, and it doesn't decide what you can be when you grow up.",
      ],
    },
    {
      heading: "Six steps to find something to try",
      paragraphs: ["You do not have to pick a career. One small activity is enough."],
      steps: [
        { name: "Take the quiz.", detail: "Answer based on what you usually do at school, at home, or in your free time. If a question is confusing, ask a parent or teacher to explain it. Still choose your own answer." },
        { name: "Read your result.", detail: "Look for the parts that talk about things you like doing." },
        { name: "Pick something that sounds right.", detail: "Tell someone: \"This part sounds like me because...\"" },
        { name: "Pick something that doesn't.", detail: "It's fine to say: \"This part doesn't sound like me.\"" },
        { name: "Try one activity.", detail: "Use the table below to choose a club, class, or project you can start soon." },
        { name: "Talk about what happened.", detail: "After trying it, notice what you enjoyed. Would you do it again?" },
      ],
    },
    {
      heading: "Turn what you enjoy into an activity",
      paragraphs: ["These are examples to get you started. Anyone can try any activity, whatever their quiz result says."],
      table: {
        headers: ["If you like...", "Try this at school or home", "Jobs that can involve this"],
        rows: [
          ["Building, fixing, or taking things apart", "Build a model, repair a loose item with an adult, or visit a robotics club", "Electrician, mechanic, engineer"],
          ["Drawing, writing, music, or making videos", "Make a comic, a short story, or a poster for a school event", "Designer, writer, video editor"],
          ["Helping or explaining things to people", "Help a classmate with a homework skill, or help at a library event", "Teacher, nurse, coach"],
          ["Asking questions and figuring things out", "Do a simple science experiment or solve a puzzle", "Scientist, veterinarian, data analyst"],
          ["Planning and organizing", "Plan a game for friends or organize a group project", "Event planner, project manager"],
          ["Working with animals, plants, or outdoors", "Help with a garden or look after a pet", "Gardener, park ranger, animal care worker"],
        ],
      },
    },
    {
      heading: "Checklist before you finish exploring",
      paragraphs: ["Use this list as a reminder, not a grade."],
      checklist: [
        "I answered the questions honestly.",
        "I found one part of my result that sounds like me.",
        "I found one part that doesn't sound like me, or I can say why.",
        "I chose one activity to try.",
        "I talked with a parent, teacher, or another trusted adult if I wanted to.",
        "I didn't share my name, school, address, phone number, or email.",
      ],
    },
    {
      heading: "For parents and guardians: what we save",
      paragraphs: [
        "We save your child's quiz answers and the result, a random session ID used to show and recover the result, and the age range they pick so the wording fits their age. If they choose to send feedback, that is saved too. We don't collect names, student ID numbers, grades, school name, home address, or phone number. We never sell student data or quiz results, and we don't show ads.",
        `${ANONYMOUS_RETENTION_SENTENCE} You or your child can print or save the result to keep a copy. ${DELETION_REQUEST_SENTENCE}`,
        "Google Analytics loads only after someone turns it on in cookie settings. Vercel Web Analytics counts page visits without cookies or identifiers.",
        "Students under 13: Our Terms say use should be teacher-led, and students should not enter an email address or other personal information. Our [privacy policy](/privacy) says we don't knowingly collect personal information from children under 13 without appropriate consent. If your younger child is curious about jobs at home, you can use the activity table above together on paper.",
        "Full details: [student data and privacy](/student-data) and [privacy policy](/privacy). For more conversation ideas, see our [guide for parents](/for-parents).",
      ],
    },
    {
      heading: "Questions parents can ask",
      paragraphs: ["You are listening for what they want to try, not closing a case."],
      bullets: [
        "What was fun about this activity?",
        "Would you rather do this alone or with other people?",
        "Is there a class or club you'd like to try next term?",
        "Was there anything in the result you don't agree with?",
      ],
    },
    {
      heading: "For middle school and junior high teachers",
      paragraphs: [
        "You can use the result as a starting point for a class discussion about activities and electives. Let students choose whether to share their result, and don't use it for grades or placement. See the [counselor lesson](/for-counselors) and the [information for schools](/for-schools). Your school's student-data rules come first.",
      ],
    },
    {
      heading: "Explore more",
      paragraphs: [
        `Learn more about the [free career quiz](/). You can also [start the ${quizCount}-question quiz](/quiz).`,
        "Planning for high school? See the [career quiz for high school students](/career-quiz-for-high-school-students). You can also read the [career quiz for teens](/career-quiz-for-teens), the [trades career quiz](/careers/trades-career-quiz), and the [creator careers quiz](/careers/creator-careers-quiz).",
      ],
    },
  ],
  faqs: [
    {
      q: "Is this career quiz okay for a 13 year old?",
      a: "Yes. Thirteen-year-olds can use it to explore activities and kinds of work they might enjoy. You can take it on your own or with a parent, teacher, or counselor.",
    },
    {
      q: "What about students who are under 13?",
      a: "For students under 13, the quiz should be teacher-led. They should not enter an email address or other personal information. Parents can read our student data page before their child starts.",
    },
    {
      q: "Does the quiz save anything?",
      a: `Yes. We save your answers, your result, a random session ID, and the age range you pick. We don't attach your name. ${ANONYMOUS_RETENTION_SENTENCE}`,
    },
    {
      q: "What if I don't like my result?",
      a: "That's okay. The result is a starting point, not a grade or a diagnosis. You can ignore the parts that don't sound like you and try any activity that interests you.",
    },
    {
      q: "Do I have to choose a job at 13?",
      a: "No. Use the quiz to find a club, class, or small project to try. Your interests can change, and you can explore different ideas later.",
    },
  ],
  related: [
    "/",
    "/quiz",
    "/career-quiz-for-high-school-students",
    "/career-quiz-for-teens",
    "/for-parents",
    "/for-counselors",
    "/for-schools",
    "/careers/trades-career-quiz",
    "/careers/creator-careers-quiz",
    "/privacy",
    "/student-data",
  ],
  lastModified: UPDATED,
};

export const audienceGuidePages: GuidePage[] = [highSchoolGuide, ageThirteenGuide];
