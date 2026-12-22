import type { BrandIconName } from "@/lib/brand-icons";

export type ToyId =
  | "rice" | "ledger" | "camera" | "bus" | "people" | "machine" | "stamp" | "package" | "notes"
  | "cricket" | "knight" | "spools" | "coins" | "bag" | "ship" | "books" | "clapper";

/** `pair` puts two neighbours side by side, for a before and after. */
export type Shot = { src: string; alt: string; w: number; h: number; caption: string; pair?: boolean };

export type Project = {
  slug: string;
  name: string;
  /** Shown next to the name when the name alone does not say what it is. */
  subject?: string;
  when: string;
  /** Sort key and timeline position, YYYY-MM. */
  date: string;
  kind: string;
  line: string;
  overview: string[];
  /** How visitors can see it. */
  access: "live" | "code" | "video" | "private";
  size: "xl" | "md" | "shelf";
  toy: ToyId;
  /** What the toy acts out when you hover it. */
  toyDoes: string;
  /** Three colours for the tile and page: light, main, deep. */
  hue: { light: string; main: string; deep: string };
  /** Text on `main`. */
  tech: { name: string; icon?: BrandIconName }[];
  part: string[];
  features: { title: string; body: string }[];
  hard: { title: string; body: string }[];
  links: { label: string; href: string }[];
  shots?: Shot[];
};

export const projects: Project[] = [
  {
    slug: "rice",
    name: "Rice",
    when: "Since September 2026",
    date: "2026-09",
    kind: "Desktop app for Mac and Windows",
    line: "An AI panel that floats over whatever you're working in. Capture a few screenshots, ask one question.",
    overview: [
      "Rice puts an AI chat on top of your desktop. You press a shortcut, capture the parts of the screen you care about, and ask about all of them at once. Press the shortcut again and it gets out of the way.",
      "It works with the AI account you already have: Claude, ChatGPT, Gemini or DeepSeek. It's in beta, with a website, a licence server and payments behind it.",
    ],
    access: "live",
    size: "xl",
    toy: "rice",
    toyDoes: "catches three screenshots and answers",
    hue: { light: "#FFE9C7", main: "#FF9A3D", deep: "#3B0B2C" },
    tech: [
      { name: "Swift", icon: "swift" }, { name: "SwiftUI and AppKit", icon: "apple" }, { name: "ScreenCaptureKit" }, { name: "WKWebView" },
      { name: "JavaScript", icon: "js" }, { name: "Node.js", icon: "node" }, { name: "Express 5", icon: "express" },
      { name: "PostgreSQL", icon: "postgres" }, { name: "Neon", icon: "neon" }, { name: "Vercel", icon: "vercel" }, { name: "Cloudflare", icon: "cloudflare" },
      { name: "Razorpay", icon: "razorpay" }, { name: "Dodo Payments" },
    ],
    part: ["The Mac app", "The website and its live demo", "The API: accounts, licences and payments"],
    features: [
      { title: "Several screenshots, one question", body: "Capture, scroll, capture again. Every image goes with your next message and stays in the chat for follow-ups." },
      { title: "One shortcut, any app", body: "Option Command G on a Mac, Alt G on Windows. The panel opens over your editor, browser or slides and hides the same way." },
      { title: "Four AIs, your own accounts", body: "Switch between Claude, ChatGPT, Gemini and DeepSeek in the middle of a task when you want a second opinion." },
      { title: "Talk instead of typing", body: "Tap the mic, speak, and the words appear as you go. They send when you pause." },
    ],
    hard: [
      { title: "A database an ocean away", body: "Every API call waited on a database in another region. Moving the two together took the median response from 0.40 s to 0.24 s." },
      { title: "Keys that survive a leaked table", body: "Keys are sealed with AES-GCM before they reach the database, so a copy of the table is not a list of working licences." },
    ],
    links: [{ label: "Open rice.flakethread.com", href: "https://rice.flakethread.com/" }],
    shots: [
      { src: "/shots/rice/panel.webp", w: 1920, h: 1207,
        alt: "The Rice panel floating over a code editor. Asked why the code skips the newest user, it answers that the loop stops one early and gives the fix.",
        caption: "Asking about the bug that is on the screen. The picture is from Rice's own website." },
    ],
  },
  {
    slug: "flake-far",
    name: "Flake FAR",
    subject: "Fixed Asset Register",
    when: "Since November 2026",
    date: "2026-11",
    kind: "Accounting software for Indian companies",
    line: "Upload a bill and it becomes an asset, depreciated correctly in three sets of books at once.",
    overview: [
      "Indian companies depreciate the same laptop three ways: once for the Companies Act, once for income tax and once for themselves. Flake FAR keeps all three side by side and posts the journals.",
      "In front of it sits an inbox. People upload bills in any of 14 formats, the system reads and checks them, and the accountant only sees the ones that need a decision.",
    ],
    access: "private",
    size: "xl",
    toy: "ledger",
    toyDoes: "depreciates one asset in three books, at three speeds",
    hue: { light: "#DDF7E3", main: "#3ECF8E", deep: "#04283A" },
    tech: [
      { name: "Python", icon: "python" }, { name: "FastAPI", icon: "fastapi" }, { name: "Next.js", icon: "next" }, { name: "TypeScript", icon: "ts" },
      { name: "PostgreSQL 16", icon: "postgres" }, { name: "Celery", icon: "celery" }, { name: "Redis", icon: "redis" }, { name: "MinIO and S3", icon: "minio" }, { name: "Docker", icon: "docker" },
    ],
    part: ["The accounting engine", "The API, database and workers", "The web app"],
    features: [
      { title: "Three books, one register", body: "Schedule II and Ind AS 16 for the statutory book, blocks of assets for income tax, and a management book of your own." },
      { title: "An inbox that reads bills", body: "Bills, receipts, spreadsheets, statements, e-mails and ZIPs. It removes duplicates and asks the uploader when something is unclear." },
      { title: "113 asset classes, 13 tax blocks", body: "The rates and useful lives come built in, so a new asset lands in the right place." },
      { title: "Nothing is ever edited", body: "Events and journals can only be added. A correction is a reversal, so the history always explains the balance." },
    ],
    hard: [
      { title: "AI proposes, plain code decides", body: "A model may read a bill, but it never touches an amount. Every figure comes from pure functions over decimals, with 97.6% of the engine covered by 215 tests." },
      { title: "Keeping companies apart", body: "The database itself enforces it. Row-level security is forced on every table, and the app connects as a user that cannot switch it off." },
    ],
    links: [],
  },
  {
    slug: "smart-vision-trainer",
    name: "Smart Vision Trainer",
    when: "November 2026",
    date: "2026-11",
    kind: "Computer vision in the browser",
    line: "Finds objects, faces and hands the moment it loads, then learns the things you teach it.",
    overview: [
      "Open the page and your webcam already knows 80 everyday objects, finds faces and tracks 21 points on each hand. Then add your own classes, a person or a thing, and train a small model on top without leaving the tab.",
      "All five models are served with the app. No photo ever leaves your device.",
    ],
    access: "live",
    size: "xl",
    toy: "camera",
    toyDoes: "locks on to an avocado and names it",
    hue: { light: "#E3DBFF", main: "#8B6CFF", deep: "#1A0B52" },
    tech: [
      { name: "TypeScript", icon: "ts" }, { name: "React", icon: "react" }, { name: "TensorFlow.js", icon: "tensorflow" },
      { name: "COCO-SSD" }, { name: "BlazeFace" }, { name: "MediaPipe Hands" }, { name: "MobileNet V2" }, { name: "Vite", icon: "vite" },
    ],
    part: ["Detection, training and the live preview", "The accuracy report", "Running every model offline"],
    features: [
      { title: "Detects before you do anything", body: "COCO-SSD, BlazeFace and hand landmarks run together at up to 10 frames a second." },
      { title: "Learns your classes", body: "A person class trains on the face, an object class on the whole picture. The model picks whichever view is more certain." },
      { title: "Tells you how good it is", body: "You get accuracy per class on photos it never trained on, not just a progress bar." },
    ],
    hard: [
      { title: "The first photo took a second", body: "Every new image size made the GPU rebuild its programs. Making them size-independent cut the first detection from about 1 s to about 150 ms." },
      { title: "Slow answers arriving late", body: "Each run takes a ticket, and a result that finishes after a newer one started is thrown away. An old box can never land on a new photo." },
    ],
    links: [
      { label: "Try it live", href: "https://transmogrify-cell.github.io/tm-clone/smart-vision-trainer/" },
      { label: "Read the code", href: "https://github.com/transmogrify-cell/tm-clone/tree/main/smart-vision-trainer" },
    ],
    shots: [
      { src: "/shots/smart-vision-trainer/portrait.webp", w: 1920, h: 1230,
        alt: "The app looking at a photo of me. A red box says person, 93 percent, and a yellow box marks the face.",
        caption: "Me, before any training: a person at 93%, and a face." },
      { src: "/shots/smart-vision-trainer/bus.webp", w: 1440, h: 923,
        alt: "The app looking at the toy bus from this site. A box around it says boat, 80 percent.",
        caption: "The toy bus from this site. The stock model is 80% sure it's a boat, which is why you can teach it your own classes." },
    ],
  },
  {
    slug: "bus-adda",
    name: "Bus Adda",
    when: "September 2025",
    date: "2025-09",
    kind: "Smart India Hackathon 2025",
    line: "One place for a city's buses: plan the trip, count the changes, know the fare.",
    overview: [
      "Bus Adda was our entry for Smart India Hackathon 2025, problem statement 25013. I led the team of six, Team<Innovate>.",
      "The prototype knows 54 Delhi bus routes. It plans a journey across them, weighs fewer changes against a shorter ride, and shows the fare before you leave.",
    ],
    access: "video",
    size: "xl",
    toy: "bus",
    toyDoes: "drives its route and stops at every stop",
    hue: { light: "#FFDCD3", main: "#FF5A3C", deep: "#3A0626" },
    tech: [
      { name: "React 19", icon: "react" }, { name: "TypeScript", icon: "ts" }, { name: "Vite", icon: "vite" },
      { name: "Dijkstra's algorithm" }, { name: "Java", icon: "java" }, { name: "Docker", icon: "docker" },
    ],
    part: ["Led the team of six", "Journey planning"],
    features: [
      { title: "A planner that hates changing buses", body: "It runs Dijkstra's shortest path with a penalty for every transfer, because the quickest route on paper is rarely the one people want." },
      { title: "The fare, up front", body: "Every suggested trip comes with its price." },
    ],
    hard: [
      { title: "Short is not the same as good", body: "The plain shortest path happily changes bus three times to save a minute. The transfer penalty is what makes the answers feel human." },
    ],
    links: [{ label: "Watch the demo", href: "https://www.youtube.com/watch?v=vSR4TqEIypI" }],
    shots: [
      { src: "/shots/bus-adda/trip.webp", w: 1400, h: 1609,
        alt: "A trip in the Bus Adda prototype from Kashmere Gate ISBT to Nehru Place: bus 355, a change at Lajpat Nagar, then bus 405.",
        caption: "Kashmere Gate to Nehru Place: take the 355, change once at Lajpat Nagar, pay ₹20." },
    ],
  },
  {
    slug: "person-recognizer",
    name: "Person Recognizer",
    when: "November 2026",
    date: "2026-11",
    kind: "Computer vision in the browser",
    line: "Teach it a few people. It learns their faces in your browser and admits when it isn't sure.",
    overview: [
      "Add a class for each person, give it photos or hold the camera button, and train. It crops the faces, learns from them and then tells you who is in front of the camera.",
      "It's a learning tool, not a lock. It only knows the people you taught it, and it says so.",
    ],
    access: "live",
    size: "md",
    toy: "people",
    toyDoes: "scans three faces and picks the one it knows",
    hue: { light: "#FFDDEE", main: "#FF6FB1", deep: "#3A0A48" },
    tech: [
      { name: "TypeScript", icon: "ts" }, { name: "React", icon: "react" }, { name: "TensorFlow.js", icon: "tensorflow" }, { name: "MobileNet V2" }, { name: "Vite", icon: "vite" },
    ],
    part: ["The whole app"],
    features: [
      { title: "An honest report", body: "Precision and recall for every person, and a confusion matrix, all measured on photos held back from training." },
      { title: "Allowed to say no", body: "Below 60% confidence it answers \"Not sure\". You can also teach it an Unknown class." },
      { title: "Works offline", body: "Both models live in the repo, so nothing is downloaded or uploaded while you use it." },
    ],
    hard: [
      { title: "A report that didn't flatter itself", body: "I split the photos before making augmented copies. Splitting after would have leaked near-twins of the test photos into training." },
      { title: "How it did", body: "On a public face dataset it scored 78.6% on 14 held-out photos. On 15 photos it had never seen it made no false matches." },
    ],
    links: [
      { label: "Try it live", href: "https://transmogrify-cell.github.io/person-recognizer/" },
      { label: "Read the code", href: "https://github.com/transmogrify-cell/person-recognizer" },
    ],
    shots: [
      { src: "/shots/person-recognizer/start.webp", w: 1920, h: 1290,
        alt: "The start page of Person Recognizer, with a list headed What this is and is not.",
        caption: "The first screen says what it can't do, before you start." },
    ],
  },
  {
    slug: "image-trainer",
    name: "Image Trainer",
    when: "November 2026",
    date: "2026-11",
    kind: "Computer vision in the browser",
    line: "Collect, train, test. Your own image classifier in three steps, on your own device.",
    overview: [
      "Image Trainer works the way Teachable Machine does: show it examples of each thing, press train, then point a camera at something and see what it thinks.",
      "It has been through three versions. The TypeScript edition also exports to TensorFlow Lite and Keras.",
    ],
    access: "live",
    size: "md",
    toy: "machine",
    toyDoes: "takes in photos and hands back labels",
    hue: { light: "#FFF3B8", main: "#FFD02E", deep: "#40142C" },
    tech: [{ name: "JavaScript", icon: "js" }, { name: "TypeScript", icon: "ts" }, { name: "TensorFlow.js", icon: "tensorflow" }, { name: "MobileNet V2" }],
    part: ["The whole app, all three versions", "The TypeScript edition with more export formats"],
    features: [
      { title: "Three steps, one screen", body: "Classes on the left, training in the middle, the live test on the right, joined by wires that light up as it learns." },
      { title: "Exports that work elsewhere", body: "The zip has the same format as a Teachable Machine export, so it loads anywhere theirs does." },
      { title: "Every version still runs", body: "v1 and v2 are kept as frozen copies next to v3." },
    ],
    hard: [
      { title: "Matching the original's exports", body: "The library's code defaults to MobileNet V1, while Teachable Machine's real exports use V2. Using V2 is what makes the files interchangeable." },
    ],
    links: [
      { label: "Try it live", href: "https://transmogrify-cell.github.io/image-classifier/" },
      { label: "TypeScript edition", href: "https://transmogrify-cell.github.io/tm-clone/" },
      { label: "Read the code", href: "https://github.com/transmogrify-cell/image-classifier" },
    ],
    shots: [
      { src: "/shots/image-trainer/toys.webp", w: 1920, h: 1595,
        alt: "Image Trainer with three classes, Bus, Books and Knight, each filled with pictures of this site's toys. The test picture is labelled Bus, 100 percent.",
        caption: "I trained it on 36 pictures of the toys on this site. Then it named a view of the bus it had never seen." },
    ],
  },
  {
    slug: "fact-club",
    name: "Fact Club",
    when: "October 2025",
    date: "2025-10",
    kind: "Fact checking with a crowd",
    line: "A model gives a claim its first score. If the score is shaky, people vote.",
    overview: [
      "Paste a claim and Fact Club scores it from two things: how the text reads to a trained classifier, and how reliable its source is.",
      "Confident results publish straight away. The uncertain middle goes to the community, and five votes settle it.",
    ],
    access: "private",
    size: "md",
    toy: "stamp",
    toyDoes: "stamps a verdict on the morning paper",
    hue: { light: "#D6EEFF", main: "#38A8FF", deep: "#07164F" },
    tech: [{ name: "Python", icon: "python" }, { name: "Flask", icon: "flask" }, { name: "scikit-learn", icon: "sklearn" }, { name: "TF-IDF" }, { name: "SQLite", icon: "sqlite" }, { name: "Browser extension", icon: "chrome" }],
    part: ["Scoring, voting and the API"],
    features: [
      { title: "Two signals, one score", body: "65% comes from the text model and 35% from the source's track record." },
      { title: "People decide the hard ones", body: "Above 80 publishes. Between 50 and 80 opens a vote." },
      { title: "Check a claim from any page", body: "A browser extension sends the text you selected to the same API." },
    ],
    hard: [
      { title: "Knowing when not to decide", body: "The useful part isn't the classifier, it's the band where the classifier has to hand over to people." },
    ],
    links: [],
    shots: [
      { src: "/shots/fact-club/claim.webp", w: 1920, h: 1071,
        alt: "The Fact Check page. The text says scientists admit the moon is one giant snowball. The score is 9.9 out of 100, likely misinformation.",
        caption: "A claim made up for this picture scores 9.9 out of 100." },
    ],
  },
  {
    slug: "packscan",
    name: "PackScan",
    when: "September 2026",
    date: "2026-09",
    kind: "Interface prototype, built with Satwik",
    line: "A clickable prototype: photograph a packet, see which legal details its label is missing.",
    overview: [
      "Packaged goods in India must print their price, weight, maker and more. PackScan is a clickable prototype of a tool that checks a label against the Legal Metrology rules, field by field.",
      "Shoppers get a plain answer. Officers get a console with the exact clause that was broken. The scans and numbers in it are demo data.",
    ],
    access: "code",
    size: "md",
    toy: "package",
    toyDoes: "gets scanned and ticks off its label",
    hue: { light: "#D2FBF4", main: "#1FD1B8", deep: "#04224A" },
    tech: [{ name: "JavaScript", icon: "js" }, { name: "HTML and CSS", icon: "html" }],
    part: ["The first version", "The interface redesign"],
    features: [
      { title: "Field by field", body: "Each declaration is listed with a pass or a fail and the rule it answers to." },
      { title: "Two ways in", body: "A shopper view for one packet and an officer view for many." },
    ],
    hard: [
      { title: "Law, in plain words", body: "A clause number helps an officer and confuses everyone else, so each view explains the same result differently." },
    ],
    links: [{ label: "Read the code", href: "https://github.com/satwk/MetricLens" }],
    shots: [
      { src: "/shots/packscan/shelf.webp", w: 1920, h: 867,
        alt: "PackScan's shelf scanner. Seven packets have green or red boxes, and a list beside them names the missing details.",
        caption: "The officer's view of a shelf. Red means something is missing. The shelf is demo data." },
      { src: "/shots/packscan/factories.webp", w: 1440, h: 650,
        alt: "PackScan's factory page, with units scanned, average compliance and a table of factories by risk.",
        caption: "The same idea before packets leave the factory. These numbers are made up too." },
    ],
  },
  {
    slug: "youtube-to-notes",
    name: "YouTube to Notes",
    when: "September 2026",
    date: "2026-09",
    kind: "Chrome extension",
    line: "Grab a clean frame from a video, write a note on it, and find both again on the timeline.",
    overview: [
      "Press Alt S while a video plays. The exact frame is saved, a note box opens, and a pin appears on the progress bar so you can jump back.",
      "Everything can leave as a laid-out PDF or a ZIP of images and notes. It's all stored in a database you own.",
    ],
    access: "private",
    size: "md",
    toy: "notes",
    toyDoes: "pulls frames out of a video and files them",
    hue: { light: "#FFD9D9", main: "#FF4D5E", deep: "#380632" },
    tech: [{ name: "JavaScript", icon: "js" }, { name: "Chrome Manifest V3", icon: "chrome" }, { name: "Supabase", icon: "supabase" }, { name: "PostgreSQL", icon: "postgres" }],
    part: [],
    features: [
      { title: "Frames, not screenshots", body: "The picture comes straight from the video at full size, with none of YouTube's buttons on it." },
      { title: "Pins on the timeline", body: "Every note leaves a marker under the progress bar. Hover to read it, click to go there." },
      { title: "Never loses a capture", body: "If the connection drops, the frame waits in a queue and uploads when you're back." },
    ],
    hard: [
      { title: "Typing \"k\" paused the video", body: "YouTube listens for keys everywhere, so the note box has to catch every keystroke before the player does." },
      { title: "PDFs that can write Hindi", body: "The PDF library only knows Latin letters. Any other script is drawn with the browser's own fonts and placed as an image." },
    ],
    links: [],
  },
  {
    slug: "predictplay",
    name: "PredictPlay",
    when: "November 2025",
    date: "2025-11",
    kind: "Sports prediction simulator",
    line: "A sports-betting site with pretend money, and a database design that keeps it honest.",
    overview: [
      "PredictPlay simulates a full betting platform for cricket, football and basketball: fixtures, odds, a slip and a wallet. No real money is involved anywhere.",
      "The screens run in the browser and keep their data there. Beside them sits the SQL for a real backend, where triggers take the stake, pay the winners and write the audit log.",
    ],
    access: "code",
    size: "md",
    toy: "cricket",
    toyDoes: "bowls, and hits the stumps",
    hue: { light: "#E6FFC2", main: "#A6F02B", deep: "#06352F" },
    tech: [{ name: "React", icon: "react" }, { name: "Vite", icon: "vite" }, { name: "Tailwind CSS", icon: "tailwind" }, { name: "Framer Motion", icon: "motion" }, { name: "SQL", icon: "mysql" }],
    part: ["The whole app", "The database design"],
    features: [
      { title: "A slip that adds up", body: "Pick several outcomes and the combined odds and payout update as you go." },
      { title: "Triggers do the accounting", body: "In the SQL design, placing a bet deducts the balance, a win pays out, and a withdrawal can never take you below zero." },
    ],
    hard: [
      { title: "Money rules belong in the database", body: "If only the screen checks the balance, two quick clicks can spend it twice. In this design the database refuses." },
    ],
    links: [{ label: "Read the code", href: "https://github.com/transmogrify-cell/predictplay" }],
    shots: [
      { src: "/shots/predictplay/slip.webp", w: 1920, h: 1200,
        alt: "PredictPlay's markets page beside a slip with India, Arsenal and Over 221.5. Combined odds 7.98, potential return 798 rupees.",
        caption: "Three picks on one slip. The odds multiply to 7.98, so a pretend ₹100 would come back as ₹798." },
    ],
  },
  {
    slug: "chess-oracle",
    name: "Chess Oracle",
    when: "July 2025",
    date: "2025-07",
    kind: "Browser game",
    line: "A chess board with an opponent that looks four moves ahead.",
    overview: [
      "Play against an engine that searches the game tree with minimax and skips the branches that can't matter, using alpha-beta pruning.",
      "A side panel shows what it's thinking and how the game is going.",
    ],
    access: "private",
    size: "shelf",
    toy: "knight",
    toyDoes: "jumps in an L",
    hue: { light: "#EADFFF", main: "#B48CFF", deep: "#1F0C52" },
    tech: [{ name: "TypeScript", icon: "ts" }, { name: "React", icon: "react" }, { name: "Tailwind CSS", icon: "tailwind" }, { name: "Minimax" }],
    part: [],
    features: [
      { title: "Searches four moves deep", body: "Alpha-beta pruning keeps that quick enough to play against in a browser tab." },
      { title: "Shows its reasoning", body: "An analysis panel and game statistics sit beside the board." },
    ],
    hard: [],
    links: [],
  },
  {
    slug: "threads",
    name: "threads",
    when: "December 2025",
    date: "2025-12",
    kind: "Java networking study",
    line: "The same Java server written three ways: one thread, many threads, and a pool.",
    overview: [
      "One socket server, written three times to see what changes. The first serves one client at a time, the second starts a thread for each, and the third hands work to a fixed pool.",
    ],
    access: "private",
    size: "shelf",
    toy: "spools",
    toyDoes: "unwinds one thread, then many at once",
    hue: { light: "#FFE0CC", main: "#FF8A4C", deep: "#3B0B30" },
    tech: [{ name: "Java", icon: "java" }, { name: "Sockets" }, { name: "Thread pools" }],
    part: ["All three servers and their clients"],
    features: [
      { title: "One at a time", body: "Simple, and everyone else waits." },
      { title: "A thread each", body: "Nobody waits, until there are too many threads." },
      { title: "A fixed pool", body: "A steady number of workers sharing the queue." },
    ],
    hard: [],
    links: [],
  },
  {
    slug: "salary-prediction",
    name: "SalaryPrediction",
    when: "January 2025",
    date: "2025-01",
    kind: "Machine learning app",
    line: "Estimates a developer's salary from their country, education and years of experience.",
    overview: [
      "I cleaned the Stack Overflow developer survey down to full-time developers with believable salaries, trained a regression model on it and wrapped it in a small Streamlit app.",
      "One page predicts, the other lets you explore the survey behind the prediction.",
    ],
    access: "code",
    size: "shelf",
    toy: "coins",
    toyDoes: "stacks up with experience",
    hue: { light: "#FFF1C9", main: "#FFC83D", deep: "#3A1230" },
    tech: [{ name: "Python", icon: "python" }, { name: "scikit-learn", icon: "sklearn" }, { name: "pandas", icon: "pandas" }, { name: "Streamlit", icon: "streamlit" }],
    part: ["Cleaning, training and the app"],
    features: [
      { title: "Predict", body: "Pick a country and education level, slide the years, get an estimate." },
      { title: "Explore", body: "Charts of the survey answers the model learned from." },
    ],
    hard: [
      { title: "Most of it was cleaning", body: "Rare countries are grouped, blanks dropped, and salaries outside $10,000 to $250,000 left out, or the averages mean nothing." },
    ],
    links: [{ label: "Read the code", href: "https://github.com/transmogrify-cell/SalaryPrediction" }],
    shots: [
      { src: "/shots/salary-prediction/estimate.webp", w: 1920, h: 1237,
        alt: "The Streamlit app. United States, less than a bachelor's, three years of experience: the estimated salary is 82,107.64 dollars.",
        caption: "Three years of experience in the United States, without a degree." },
      { src: "/shots/salary-prediction/countries.webp", w: 1440, h: 1049,
        alt: "A box plot of salaries in fourteen countries. The United States sits highest, India and Brazil lowest.",
        caption: "What it learned from: 18,491 full-time salaries in 14 countries, out of 64,461 survey answers." },
    ],
  },
  {
    slug: "shopping-trends",
    name: "EDA-ShoppingTrends-Analysis",
    when: "January 2025",
    date: "2025-01",
    kind: "Data analysis, internship project",
    line: "Who buys what, in which season, and how much they spend.",
    overview: [
      "This was my project for the AICTE and Edunet Foundation internship, \"Identifying Shopping Trends using Data Analysis\".",
      "It goes through a retail dataset with pandas and seaborn: age groups, categories, seasons, subscriptions, and how they relate.",
    ],
    access: "code",
    size: "shelf",
    toy: "bag",
    toyDoes: "opens up and shows its charts",
    hue: { light: "#FFDCF5", main: "#FF86D8", deep: "#3A0A52" },
    tech: [{ name: "Python", icon: "python" }, { name: "pandas", icon: "pandas" }, { name: "seaborn" }, { name: "Jupyter", icon: "jupyter" }],
    part: ["The whole analysis"],
    features: [
      { title: "Age and category", body: "Shoppers grouped by age, then compared across clothing, footwear, outerwear and accessories." },
      { title: "Seasons and subscriptions", body: "What changes over the year, and whether subscribers spend differently. They don't." },
    ],
    hard: [],
    links: [{ label: "Read the notebook", href: "https://github.com/transmogrify-cell/EDA-ShoppingTrends-Analysis." }],
    shots: [
      { src: "/shots/shopping-trends/ages.webp", w: 1440, h: 1088,
        alt: "A bar chart of shoppers by age group. The two groups over 30 are the largest.",
        caption: "3,900 shoppers. Three in four are over 30." },
      { src: "/shots/shopping-trends/payment.webp", w: 1440, h: 874,
        alt: "A bar chart of the average purchase for six payment methods. All are close to 60 dollars.",
        caption: "However people pay, the average purchase stays near $60." },
      { src: "/shots/shopping-trends/subscribers.webp", w: 1440, h: 732,
        alt: "A bar chart of total spending. Subscribers spent about 63 thousand dollars, everyone else about 170 thousand.",
        caption: "Subscribers spend less in total only because there are fewer of them. Per purchase it's $59.49 against $59.87." },
    ],
  },
  {
    slug: "eda-titanic",
    name: "EDA",
    subject: "Titanic passengers",
    when: "January 2025",
    date: "2025-01",
    kind: "Data analysis",
    line: "Who survived the Titanic, and what the gaps in the passenger list hide.",
    overview: [
      "A notebook that explores the Titanic passenger list by class, sex, age and fare, then fills in the missing ages using each passenger's class.",
      "It ends with a small model that guesses who survived. It was right for 76.5% of the 268 passengers it hadn't seen.",
    ],
    access: "code",
    size: "shelf",
    toy: "ship",
    toyDoes: "sails past the iceberg this time",
    hue: { light: "#D5F1FF", main: "#5CC8FF", deep: "#07205A" },
    tech: [{ name: "Python", icon: "python" }, { name: "pandas", icon: "pandas" }, { name: "scikit-learn", icon: "sklearn" }, { name: "seaborn" }, { name: "Jupyter", icon: "jupyter" }],
    part: ["The whole analysis"],
    features: [
      { title: "Seeing what's missing", body: "A heatmap of the empty cells comes first, because it decides everything after it." },
      { title: "Filling ages sensibly", body: "Wealthier classes were older on average, so missing ages are filled class by class." },
      { title: "Guessing who survived", body: "A logistic regression, trained on 70% of the passengers and tested on the rest." },
    ],
    hard: [],
    links: [{ label: "Read the notebook", href: "https://github.com/transmogrify-cell/EDA" }],
    shots: [
      { src: "/shots/eda-titanic/missing.webp", w: 1240, h: 1180, pair: true,
        alt: "A heatmap of the passenger list. Yellow lines mark empty cells, scattered through Age and filling most of Cabin.",
        caption: "Yellow is missing. 177 ages are blank." },
      { src: "/shots/eda-titanic/filled.webp", w: 1240, h: 1180, pair: true,
        alt: "The same heatmap after filling the ages. The Age column is now complete.",
        caption: "The same list, with the ages filled in." },
      { src: "/shots/eda-titanic/ages.webp", w: 1280, h: 1001,
        alt: "A box plot of age by ticket class. The middle age is 37 in first class, 29 in second and 24 in third.",
        caption: "Why class was a good guide: the middle age is 37 in first class, 29 in second and 24 in third." },
      { src: "/shots/eda-titanic/survived.webp", w: 1280, h: 987,
        alt: "A bar chart of who survived, split by sex. Most of the dead were men, most of the survivors women.",
        caption: "74% of the women lived. 19% of the men did." },
    ],
  },
  {
    slug: "cs-funda",
    name: "cs-funda",
    when: "July 2026",
    date: "2026-07",
    kind: "Study notes",
    line: "A working notebook for six core computer science subjects.",
    overview: [
      "Data structures, operating systems, databases, networks, object-oriented programming and system design, with diagrams and code you can run in C++ and Python.",
      "The public repo is only getting started. The full notebook still lives on my laptop.",
    ],
    access: "code",
    size: "shelf",
    toy: "books",
    toyDoes: "fans out, one book per subject",
    hue: { light: "#D9E4FF", main: "#6C9BFF", deep: "#0B1455" },
    tech: [{ name: "C++", icon: "cpp" }, { name: "Python", icon: "python" }, { name: "Markdown" }],
    part: ["All of the notes"],
    features: [],
    hard: [],
    links: [{ label: "Open the repo", href: "https://github.com/transmogrify-cell/cs-funda" }],
  },
  {
    slug: "ai-video-metadata",
    name: "AI Video Metadata",
    when: "",
    date: "2026-05",
    kind: "Generative video pipeline",
    line: "Sends prompts to Google Veo and records how each video was made.",
    overview: [
      "A Python pipeline that calls a generative video model, measures how long each prompt takes, and stores the details of every generation in PostgreSQL so they can be compared later.",
    ],
    access: "private",
    size: "shelf",
    toy: "clapper",
    toyDoes: "calls action",
    hue: { light: "#E5FFD9", main: "#7DEB5A", deep: "#06323A" },
    tech: [{ name: "Python", icon: "python" }, { name: "Google Veo" }, { name: "PostgreSQL", icon: "postgres" }, { name: "REST APIs" }],
    part: [],
    features: [
      { title: "Every generation on record", body: "Prompt, timing and result are saved together, so two runs can be compared." },
    ],
    hard: [],
    links: [],
  },
];

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);

export const accessLabel: Record<Project["access"], string> = {
  live: "Live",
  code: "Open code",
  video: "Demo video",
  private: "Private code",
};
