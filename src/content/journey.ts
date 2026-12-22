export type Step = { when: string; title: string; body: string; slug?: string; href?: string; kind: "study" | "build" | "contest" | "work" | "open" };

/** Only dated things that a certificate, a public profile or a repository backs up. */
export const journey: Step[] = [
  { when: "2024", kind: "study", title: "Started at NSUT", body: "B.Tech in Information Technology at Netaji Subhas University of Technology, New Delhi." },
  { when: "October 2024", kind: "open", title: "GirlScript Summer of Code", body: "Contributor in the 2024 Extended season. The same autumn I competed in Round 1 of Meta Hacker Cup 2024." },
  { when: "November 2024", kind: "work", title: "Data internship", body: "Four weeks with AICTE and Edunet Foundation, in the TechSaksham programme by Microsoft and SAP. I analysed shopping trends.", slug: "shopping-trends" },
  { when: "January 2025", kind: "build", title: "First machine learning app", body: "SalaryPrediction, trained on the Stack Overflow survey.", slug: "salary-prediction" },
  { when: "September 2025", kind: "build", title: "Smart India Hackathon", body: "Led a team of six to build Bus Adda, a trip planner for city buses.", slug: "bus-adda" },
  { when: "November 2025", kind: "work", title: "Community internship", body: "With the NGO Umeed, A Drop of Hope, as part of my degree at NSUT." },
  { when: "March 2026", kind: "contest", title: "99th in the world, for one evening", body: "Global rank 99 in CodeChef Starters 231.", href: "https://www.codechef.com/users/smack_flame_26" },
  { when: "June 2026", kind: "contest", title: "Codeforces Specialist", body: "From 388 to 1583 in eleven rated rounds.", href: "https://codeforces.com/profile/himcha2006" },
  { when: "July 2026", kind: "contest", title: "LeetCode Knight", body: "Peak rating 1902, in Weekly Contest 512.", href: "https://leetcode.com/u/cogentHeisnberg/" },
  { when: "September 2026", kind: "build", title: "Started Rice", body: "A floating AI panel for Mac and Windows, with its own website and licence server.", slug: "rice" },
  { when: "November 2026", kind: "open", title: "Merged into SoapyRemote", body: "A fix for a client that could spin forever after a dropped connection.", href: "https://github.com/pothosware/SoapyRemote/pull/113" },
  { when: "December 2026", kind: "build", title: "Flake FAR goes live", body: "Nineteen days after the first commit, the asset register was in production.", slug: "flake-far" },
];
