export const SITE = {
  name: "Himanshu Chandela",
  title: "Himanshu Chandela, software developer in New Delhi",
  description:
    "I build desktop apps and computer vision that runs in the browser, solve contest problems in C++, and fix bugs in open-source projects. Seventeen projects, inside a snow globe that follows Delhi's weather.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://transmogrify-cell.github.io/portfolio",
};

export const profile = {
  first: "Himanshu",
  last: "Chandela",
  city: "New Delhi",
  intro:
    "I build desktop apps and computer vision that runs in the browser, solve contest problems in C++, and fix bugs in open-source projects.",
  now: "I study Information Technology at NSUT in New Delhi. I'm open to internships and collaborations, here or remote.",
  email: "himanshuchandela15@gmail.com",
  resume: "/himanshu-chandela-resume.pdf",
  study: {
    degree: "B.Tech in Information Technology",
    school: "Netaji Subhas University of Technology",
    years: "2024 to 2028",
  },
  lookingFor: "Open to internships and collaborations, in Delhi or remote.",
};

/** Contest and GitHub figures, read from the public profiles on the date below. */
export const checkedOn = "23 December 2026";

export const contests = [
  {
    id: "leetcode" as const,
    name: "LeetCode",
    rank: "Knight",
    peak: 1902,
    solved: "1,032 problems solved",
    note: "Top 5.45%, 41 contests",
    href: "https://leetcode.com/u/cogentHeisnberg/",
  },
  {
    id: "codeforces" as const,
    name: "Codeforces",
    rank: "Specialist",
    peak: 1583,
    solved: "11 rated rounds",
    note: "Best rank 256, in Round 1105 (Div. 2)",
    href: "https://codeforces.com/profile/himcha2006",
  },
  {
    id: "codechef" as const,
    name: "CodeChef",
    rank: "3 stars",
    peak: 1669,
    solved: "19 contests",
    note: "Global rank 99 in Starters 231",
    href: "https://www.codechef.com/users/smack_flame_26",
  },
];

/** Codeforces rating after each rated round, from the Codeforces API. */
export const codeforcesHistory = [
  { date: "2025-07-22", rating: 388 }, { date: "2025-08", rating: 629 }, { date: "2025-08", rating: 774 }, { date: "2025-08-21", rating: 923 },
  { date: "2026-05-16", rating: 1038 }, { date: "2026-05", rating: 1120 }, { date: "2026-06", rating: 1180 }, { date: "2026-06", rating: 1255 },
  { date: "2026-06", rating: 1332 }, { date: "2026-06", rating: 1403 }, { date: "2026-06-27", rating: 1583 },
];

export const socials = [
  { id: "github" as const, name: "GitHub", handle: "transmogrify-cell", href: "https://github.com/transmogrify-cell" },
  { id: "linkedin" as const, name: "LinkedIn", handle: "himanshu-chandela", href: "https://www.linkedin.com/in/himanshu-chandela-5947a6212/" },
  { id: "leetcode" as const, name: "LeetCode", handle: "cogentHeisnberg", href: "https://leetcode.com/u/cogentHeisnberg/" },
  { id: "codeforces" as const, name: "Codeforces", handle: "himcha2006", href: "https://codeforces.com/profile/himcha2006" },
  { id: "codechef" as const, name: "CodeChef", handle: "smack_flame_26", href: "https://www.codechef.com/users/smack_flame_26" },
];
