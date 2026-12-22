export type Fix = {
  project: string;
  what: string;
  title: string;
  body: string;
  state: "merged" | "open";
  when: string;
  pr: string;
  href: string;
};

/** Pull requests and their state on GitHub, checked on 23 December 2026. */
export const fixes: Fix[] = [
  {
    project: "SoapyRemote",
    what: "Radio hardware over a network, C++",
    title: "A dropped connection no longer burns a whole CPU",
    body: "If the server hung up halfway through a message, the client kept reading nothing, forever, at 100% CPU. Now it fails cleanly and moves on.",
    state: "merged",
    when: "November 2026",
    pr: "pothosware/SoapyRemote#113",
    href: "https://github.com/pothosware/SoapyRemote/pull/113",
  },
  {
    project: "InvenTree",
    what: "Inventory management, Python",
    title: "Broken stock can't be promised to a repair",
    body: "Quarantined, damaged or already delivered items could be set aside for a repair order. Merged into the branch behind InvenTree's own pull request, inventree/InvenTree#12072, which is still open.",
    state: "merged",
    when: "November 2026",
    pr: "adityakrmishra/InvenTree#1",
    href: "https://github.com/adityakrmishra/InvenTree/pull/1",
  },
  {
    project: "React",
    what: "The UI library, JavaScript",
    title: "Loading states stop restarting themselves",
    body: "When a page was still loading as React took over, it deleted the server's placeholder and drew an identical one, so the animation jumped back to the start. This keeps the original in place.",
    state: "open",
    when: "November 2026",
    pr: "react/react#38174",
    href: "https://github.com/react/react/pull/38174",
  },
  {
    project: "Cline",
    what: "AI coding agent, TypeScript",
    title: "Sessions stay inside their own workspace",
    body: "Some connections are meant to reach one workspace only, but that was checked just when a session was created. This applies the limit to every session command.",
    state: "open",
    when: "October 2026",
    pr: "cline/cline#15406",
    href: "https://github.com/cline/cline/pull/15406",
  },
  {
    project: "microG GmsCore",
    what: "Open replacement for Google Play services, Kotlin",
    title: "Remote DroidGuard, running end to end",
    body: "I built the branch behind microg/GmsCore#3841, ran the full path against a real device check, and fixed what stopped it compiling and connecting.",
    state: "open",
    when: "November 2026",
    pr: "woahwhattheheck/GmsCore#17",
    href: "https://github.com/woahwhattheheck/GmsCore/pull/17",
  },
  {
    project: "auditpulse-core",
    what: "Smart contract scanner, Rust contracts",
    title: "Permission checks written as macros now count",
    body: "Contracts that guard a function with a macro such as only_owner looked unguarded to the scanner. This teaches it to recognise them.",
    state: "open",
    when: "November 2026",
    pr: "Emmanuel-Ugochukwu1/auditpulse-core#61",
    href: "https://github.com/Emmanuel-Ugochukwu1/auditpulse-core/pull/61",
  },
];
