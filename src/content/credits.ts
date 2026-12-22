export type Credit = { what: string; where: string; by: string; licence: string; licenceHref?: string; href: string; changes?: string };

export const modelCredits: Credit[] = [
  {
    what: "Robot (RobotExpressive)",
    where: "Snow globe, mountain, playground, letter box",
    by: "Tomás Laulhé, with changes by Don McCurdy",
    licence: "CC0 1.0",
    licenceHref: "https://creativecommons.org/publicdomain/zero/1.0/",
    href: "https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive",
    changes: "Recoloured, two animations removed, compressed",
  },
  {
    what: "Chess knight, from A Beautiful Game",
    where: "Snow globe, Chess Oracle",
    by: "Moeen Sayed and Mujtaba Sayed for SideFX",
    licence: "CC BY 4.0",
    licenceHref: "https://creativecommons.org/licenses/by/4.0/",
    href: "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame",
    changes: "One piece taken from the set, simplified, new material",
  },
  {
    what: "Every other object",
    where: "The globe, the other sixteen toys, the moon, snowflake, mountain and letter box",
    by: "Modelled in code for this site",
    licence: "Same licence as the site",
    href: "https://github.com/transmogrify-cell/portfolio",
  },
];

export const resourceCredits: Credit[] = [
  { what: "Climate Crisis", where: "The melting letters", by: "Daniel Coull, Eino Korkala, Eunyou Noh and Joohee Lee", licence: "SIL OFL 1.1", href: "https://fonts.google.com/specimen/Climate+Crisis" },
  { what: "Anek Latin", where: "All other text", by: "Ek Type", licence: "SIL OFL 1.1", href: "https://fonts.google.com/specimen/Anek+Latin" },
  { what: "Modak", where: "The name on the globe's base", by: "Ek Type", licence: "SIL OFL 1.1", href: "https://fonts.google.com/specimen/Modak" },
  { what: "Open-Meteo", where: "Live weather", by: "Open-Meteo.com", licence: "CC BY 4.0", href: "https://open-meteo.com/" },
  { what: "Simple Icons", where: "Tool and brand logos", by: "Simple Icons contributors", licence: "CC0 1.0", href: "https://simpleicons.org/" },
  { what: "Lucide", where: "Interface icons", by: "Lucide contributors", licence: "ISC", href: "https://lucide.dev/" },
];
