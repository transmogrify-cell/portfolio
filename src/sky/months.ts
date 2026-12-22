export type Fall =
  | "snow" | "frost" | "mustard" | "gulal" | "fluff" | "amaltas" | "dust" | "rain" | "kites" | "harsingar" | "marigold" | "lamps";

export type Month = {
  n: number;
  name: string;
  short: string;
  fall: Fall;
  /** What the visitor sees, in plain words. */
  says: string;
  /** 0 is frozen solid, 1 is fully melted. Used when there is no live temperature. */
  melt: number;
  /** How much settles on top of the 3D toys, and its colour. */
  cap: number;
  capColour: string;
  sky: [string, string, string, string];
  glow: [string, string, string];
  name3: string;
  /** The name's colour where the globe's light runs out. */
  far: string;
  accent: string;
};

export const MONTHS: Month[] = [
  { n: 1, name: "January", short: "Jan", fall: "frost", says: "Fine frost and mist", melt: 0, cap: 0.85, capColour: "#F4FBFF", sky: ["#000516", "#00132A", "#002436", "#00313E"], glow: ["#0BB8D6", "#3F4ADD", "#3596CC"], name3: "#2794FB", far: "#183D9C", accent: "#8FE2FF" },
  { n: 2, name: "February", short: "Feb", fall: "mustard", says: "Mustard flowers", melt: 0.14, cap: 0.3, capColour: "#FFE14A", sky: ["#050021", "#14003C", "#2B004E", "#580F00"], glow: ["#EEB400", "#7C25EA", "#1C69E3"], name3: "#9364FF", far: "#64019C", accent: "#FCD948" },
  { n: 3, name: "March", short: "Mar", fall: "gulal", says: "Holi colour", melt: 0.32, cap: 0.55, capColour: "#FF6FB4", sky: ["#0D0022", "#230039", "#45003B", "#630026"], glow: ["#FB0586", "#06A141", "#F68001"], name3: "#FE2A8C", far: "#86006F", accent: "#FFAFD4" },
  { n: 4, name: "April", short: "Apr", fall: "fluff", says: "Silk-cotton fluff", melt: 0.55, cap: 0.35, capColour: "#FFF8F2", sky: ["#0F0013", "#2B001C", "#480017", "#611000"], glow: ["#FA5D36", "#DA1D69", "#325AC2"], name3: "#FE5E51", far: "#990143", accent: "#FFB6A7" },
  { n: 5, name: "May", short: "May", fall: "amaltas", says: "Amaltas petals", melt: 0.8, cap: 0.4, capColour: "#FFD52E", sky: ["#00090F", "#001A1E", "#002A28", "#003424"], glow: ["#E9B60B", "#099B8F", "#E68101"], name3: "#F4BA00", far: "#A95A00", accent: "#F7DB58" },
  { n: 6, name: "June", short: "Jun", fall: "dust", says: "Hot, dusty wind", melt: 1, cap: 0.3, capColour: "#EBB57A", sky: ["#130001", "#310000", "#480C00", "#5E2300"], glow: ["#F68001", "#D02010", "#DC9E12"], name3: "#FE7824", far: "#A51200", accent: "#FFC57C" },
  { n: 7, name: "July", short: "Jul", fall: "rain", says: "Monsoon rain", melt: 0.72, cap: 0, capColour: "#BFE8FF", sky: ["#000712", "#00161F", "#002529", "#00312A"], glow: ["#029E72", "#1570D1", "#04A598"], name3: "#1A97F4", far: "#123EB2", accent: "#6EF3CE" },
  { n: 8, name: "August", short: "Aug", fall: "kites", says: "Drizzle and kites", melt: 0.62, cap: 0, capColour: "#BFE8FF", sky: ["#000816", "#001A22", "#002A22", "#003915"], glow: ["#F78C08", "#03A14A", "#017DD6"], name3: "#14CC61", far: "#046852", accent: "#90FAA8" },
  { n: 9, name: "September", short: "Sep", fall: "harsingar", says: "Harsingar blossoms", melt: 0.55, cap: 0.4, capColour: "#FFFFFF", sky: ["#070022", "#16003E", "#30004F", "#5B0022"], glow: ["#FD7933", "#712DEF", "#D7397B"], name3: "#9769FC", far: "#6E0098", accent: "#D2C3FE" },
  { n: 10, name: "October", short: "Oct", fall: "marigold", says: "Marigold petals", melt: 0.42, cap: 0.45, capColour: "#FF9A1F", sky: ["#120015", "#2F0020", "#4B001D", "#611900"], glow: ["#FD9905", "#D2036F", "#E19000"], name3: "#FE4498", far: "#830076", accent: "#FFC577" },
  { n: 11, name: "November", short: "Nov", fall: "lamps", says: "Lamp glow", melt: 0.22, cap: 0.1, capColour: "#FFE2A8", sky: ["#050022", "#110039", "#2B0048", "#580002"], glow: ["#EFA804", "#CD0087", "#6825EA"], name3: "#875DFF", far: "#630094", accent: "#FFCC5F" },
  { n: 12, name: "December", short: "Dec", fall: "snow", says: "Snow", melt: 0.03, cap: 1, capColour: "#FFFFFF", sky: ["#03001F", "#08003E", "#17005A", "#39005E"], glow: ["#0CB0D4", "#CD0087", "#4421F6"], name3: "#4E6AFE", far: "#4000B3", accent: "#70E8FF" },
];

export const monthOf = (n: number) => MONTHS[(((n - 1) % 12) + 12) % 12];

/** The month in New Delhi right now, 1 to 12. */
export const delhiMonth = () =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", month: "numeric" }).format(new Date()));

/** Letters start to soften at 14 degrees and are fully melted at 42. */
export const meltFromTemp = (t: number) => Math.min(1, Math.max(0, (t - 14) / 28));

export const monthCss = MONTHS.map(
  (m) =>
    `:root[data-month="${m.n}"]{--s1:${m.sky[0]};--s2:${m.sky[1]};--s3:${m.sky[2]};--s4:${m.sky[3]};--g1:${m.glow[0]};--g2:${m.glow[1]};--g3:${m.glow[2]};--name:${m.name3};--far:${m.far};--accent:${m.accent}}`,
).join("");
