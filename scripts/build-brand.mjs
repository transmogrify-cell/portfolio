// Draws the snow globe icon once and writes every size the site needs.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

/** `pad` leaves room around the globe, `back` fills the square behind it (phones crop icons themselves). */
const globe = ({ pad = 0, back = "" } = {}) => {
  const s = (512 - pad * 2) / 512;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>
<radialGradient id="g" cx=".36" cy=".28" r=".86"><stop offset="0" stop-color="#8FB4FF"/><stop offset=".42" stop-color="#4A3CF0"/><stop offset="1" stop-color="#150C55"/></radialGradient>
<linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF7A5C"/><stop offset="1" stop-color="#E0263F"/></linearGradient>
<clipPath id="c"><circle cx="256" cy="226" r="208"/></clipPath>
</defs>
${back && `<rect width="512" height="512" fill="${back}"/>`}
<g transform="translate(${pad} ${pad}) scale(${s})">
<path d="M112 400h288l34 82a22 22 0 0 1-20 30H98a22 22 0 0 1-20-30Z" fill="url(#b)"/>
<circle cx="256" cy="226" r="218" fill="#E9F0FF"/>
<circle cx="256" cy="226" r="204" fill="url(#g)"/>
<g clip-path="url(#c)">
<circle cx="352" cy="128" r="36" fill="#FFE27A"/>
<path d="M20 352c90-52 164-34 232-16s150 12 244-28v170H20Z" fill="#fff"/>
<rect x="226" y="306" width="36" height="50" rx="8" fill="#9A5B2E"/>
<path d="M244 84l62 92h-28l48 66h-30l46 72H146l46-72h-30l48-66h-28Z" fill="#23D487" stroke="#23D487" stroke-width="14" stroke-linejoin="round"/>
<path d="M244 78l36 54c-14 10-24-4-36 4s-24 6-36-4Z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>
</g>
<g fill="#fff"><circle cx="116" cy="214" r="13"/><circle cx="388" cy="222" r="13"/><circle cx="168" cy="128" r="10"/><circle cx="408" cy="180" r="8"/></g>
</g></svg>`;
};

const png = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** An .ico is a small header followed by PNGs. */
const ico = async (svg, sizes) => {
  const files = await Promise.all(sizes.map((s) => png(svg, s)));
  const head = Buffer.alloc(6 + 16 * files.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(files.length, 4);
  let at = head.length;
  files.forEach((f, i) => {
    const o = 6 + i * 16;
    head[o] = head[o + 1] = sizes[i] % 256;
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(f.length, o + 8);
    head.writeUInt32LE(at, o + 12);
    at += f.length;
  });
  return Buffer.concat([head, ...files]);
};

const plain = globe();
await writeFile("src/app/icon.svg", plain);
await writeFile("src/app/favicon.ico", await ico(plain, [16, 32, 48]));
await writeFile("src/app/apple-icon.png", await png(globe({ pad: 58, back: "#0B0F3C" }), 180));
await writeFile("public/icon-192.png", await png(plain, 192));
await writeFile("public/icon-512.png", await png(plain, 512));
await writeFile("public/icon-maskable.png", await png(globe({ pad: 92, back: "#0B0F3C" }), 512));
console.log("icons written");
