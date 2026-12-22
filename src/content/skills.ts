import type { BrandIconName } from "@/lib/brand-icons";

export type Skill = { name: string; icon?: BrandIconName; used: string[]; note?: string };
export type SkillArm = { id: string; name: string; line: string; colour: string; skills: Skill[] };

/** Every skill points at the projects that use it. No percentages: the work is the evidence. */
export const arms: SkillArm[] = [
  {
    id: "languages",
    name: "Languages",
    line: "C++ for contests, the rest for things people use.",
    colour: "#3B4BFF",
    skills: [
      { name: "C++", icon: "cpp", used: ["cs-funda"], note: "Contest language on LeetCode, Codeforces and CodeChef" },
      { name: "Python", icon: "python", used: ["flake-far", "fact-club", "salary-prediction", "shopping-trends", "eda-titanic", "ai-video-metadata"] },
      { name: "TypeScript", icon: "ts", used: ["smart-vision-trainer", "person-recognizer", "image-trainer", "bus-adda", "flake-far", "chess-oracle"] },
      { name: "JavaScript", icon: "js", used: ["rice", "image-trainer", "youtube-to-notes", "predictplay", "packscan"] },
      { name: "Swift", icon: "swift", used: ["rice"] },
      { name: "Java", icon: "java", used: ["threads", "bus-adda"] },
    ],
  },
  {
    id: "interfaces",
    name: "Interfaces",
    line: "From a Mac panel to a web page.",
    colour: "#FF5FA8",
    skills: [
      { name: "React", icon: "react", used: ["smart-vision-trainer", "person-recognizer", "predictplay", "bus-adda", "chess-oracle"] },
      { name: "Next.js", icon: "next", used: ["flake-far"], note: "And the page you're on" },
      { name: "SwiftUI and AppKit", icon: "apple", used: ["rice"] },
      { name: "Tailwind CSS", icon: "tailwind", used: ["predictplay", "chess-oracle"] },
      { name: "Three.js", icon: "three", used: [], note: "Every toy on this site" },
      { name: "Browser extensions", icon: "chrome", used: ["youtube-to-notes", "fact-club"] },
    ],
  },
  {
    id: "vision",
    name: "Vision and learning",
    line: "Small models that run where the data already is.",
    colour: "#8B6CFF",
    skills: [
      { name: "TensorFlow.js", icon: "tensorflow", used: ["smart-vision-trainer", "person-recognizer", "image-trainer"] },
      { name: "Transfer learning", used: ["smart-vision-trainer", "person-recognizer", "image-trainer"] },
      { name: "scikit-learn", icon: "sklearn", used: ["fact-club", "salary-prediction", "eda-titanic"] },
      { name: "pandas", icon: "pandas", used: ["salary-prediction", "shopping-trends", "eda-titanic"] },
      { name: "Streamlit", icon: "streamlit", used: ["salary-prediction"] },
      { name: "Jupyter", icon: "jupyter", used: ["shopping-trends", "eda-titanic"] },
    ],
  },
  {
    id: "servers",
    name: "Servers",
    line: "APIs, queues and the boring parts done properly.",
    colour: "#12B886",
    skills: [
      { name: "Node.js", icon: "node", used: ["rice"] },
      { name: "Express", icon: "express", used: ["rice"] },
      { name: "FastAPI", icon: "fastapi", used: ["flake-far"] },
      { name: "Flask", icon: "flask", used: ["fact-club"] },
      { name: "Celery", icon: "celery", used: ["flake-far"] },
      { name: "Sockets and threads", icon: "java", used: ["threads"] },
    ],
  },
  {
    id: "data",
    name: "Data",
    line: "Rules that live in the database, not just the code.",
    colour: "#FF8A2B",
    skills: [
      { name: "PostgreSQL", icon: "postgres", used: ["rice", "flake-far", "youtube-to-notes", "ai-video-metadata"] },
      { name: "SQL triggers", icon: "mysql", used: ["predictplay", "flake-far"] },
      { name: "SQLite", icon: "sqlite", used: ["fact-club"] },
      { name: "Supabase", icon: "supabase", used: ["youtube-to-notes"] },
      { name: "Redis", icon: "redis", used: ["flake-far"] },
      { name: "S3 and MinIO", icon: "minio", used: ["flake-far"] },
    ],
  },
  {
    id: "shipping",
    name: "Shipping",
    line: "Getting it out, and keeping it up.",
    colour: "#00A9D6",
    skills: [
      { name: "Git", icon: "git", used: ["rice", "flake-far", "packscan"] },
      { name: "GitHub Pages", icon: "github", used: ["smart-vision-trainer", "person-recognizer", "image-trainer"] },
      { name: "Vercel", icon: "vercel", used: ["rice"] },
      { name: "Docker", icon: "docker", used: ["flake-far", "bus-adda"] },
      { name: "Cloudflare", icon: "cloudflare", used: ["rice"] },
      { name: "Payments", icon: "razorpay", used: ["rice"], note: "Razorpay and Dodo Payments" },
    ],
  },
];
