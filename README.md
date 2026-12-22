# Himanshu Chandela's portfolio

**Live: https://transmogrify-cell.github.io/portfolio/**

*Hima* is snow and *anshu* is a ray of light, so this portfolio is a snow globe. Seventeen projects stand inside it as working 3D toys. What falls outside follows the month and the live weather in New Delhi: snow in December, mustard flowers in February, Holi colour in March, amaltas petals in May, rain in July, marigolds in October. The name on the first screen melts as the city gets hotter.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Writes the finished site to `out/`. It is plain files, no server needed. |
| `npm start` | Serves `out/` locally. |
| `npm run lint` and `npm run typecheck` | Check the code. |
| `npm run assets` | Rebuilds the logos and app icons. |

## Put it online

**GitHub Pages.** Every push to `main` builds and publishes the site through [.github/workflows/deploy.yml](.github/workflows/deploy.yml). In the repo's settings, Pages must have *GitHub Actions* as its source. If you rename the repo, change `NEXT_PUBLIC_BASE_PATH` in that file to the new name.

**Vercel.** Import the repo and deploy. No settings are needed. To make share links and search results use that address, set `NEXT_PUBLIC_SITE_URL` to it, without a slash at the end.

## Change the content

Everything the site says lives in `src/content`. Edit a file, push, and the site updates.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, intro, email, links, contest ratings and the date they were checked |
| `projects.ts` | All seventeen projects: text, tools, links, screenshots, colours |
| `open-source.ts` | Pull requests |
| `skills.ts` | The six arms of the snowflake |
| `journey.ts` | The twelve flags on the mountain |
| `credits.ts` | 3D models and other resources |

The resume is `public/himanshu-chandela-resume.pdf`. Replace the file and keep the name.

## Where things are

```
src/
  app/          pages, metadata, sitemap, global styles
  content/      all text and data
  sections/     the parts of the home page
  components/   navigation, cursor, weather dial, page change, melting name
  sky/          month colours, live weather, everything that falls
  stage/        the one 3D canvas shared by every page
    scenes/     globe, moon, snowflake, mountain, playground, letter box
    toys/       one toy per project
  fonts/        fonts and their licences
public/
  models/       the two outside 3D models
  shots/        project screenshots
  og/           share images
scripts/        build the models, logos and icons
```

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, three.js with React Three Fiber and drei, GSAP for the falling headings, Motion for the sliding highlights, Lenis for scrolling, Lucide icons.

It respects the reduced motion setting, works with a keyboard, and lowers its 3D quality by itself on slower devices.

## Credits and licences

| What | Made by | Licence |
| --- | --- | --- |
| [RobotExpressive](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive), the robot | Tomás Laulhé, changes by Don McCurdy | CC0 1.0 |
| [A Beautiful Game](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame), the chess knight only | Moeen Sayed and Mujtaba Sayed for SideFX | CC BY 4.0 |
| Every other 3D object | Modelled in code for this site | Same as the code |
| [Climate Crisis](https://fonts.google.com/specimen/Climate+Crisis) | Daniel Coull, Eino Korkala, Eunyou Noh, Joohee Lee | SIL OFL 1.1 |
| [Anek Latin](https://fonts.google.com/specimen/Anek+Latin), [Modak](https://fonts.google.com/specimen/Modak) | Ek Type | SIL OFL 1.1 |
| [Open-Meteo](https://open-meteo.com/) weather | Open-Meteo.com | CC BY 4.0 |
| [Simple Icons](https://simpleicons.org/) | Simple Icons contributors | CC0 1.0 |
| [Lucide](https://lucide.dev/) | Lucide contributors | ISC |

The robot was recoloured, lost two animations and was compressed. The knight was taken from its chess set, simplified and given a new material. To rebuild both from their originals, put `robot.glb` and `chess.glb` in a folder and run `node scripts/build-models.mjs <folder>`.

The code is in the public domain under the [Unlicense](LICENSE).
