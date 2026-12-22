// Turns the downloaded source models into the small files the site ships.
// Usage: node scripts/build-models.mjs <folder with robot.glb and chess.glb>
// Sources and licences are listed in src/content/credits.ts and the README.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup, prune, quantize, simplify, weld, meshopt, resample, center, unpartition,
} from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import { statSync } from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Pass the folder that holds robot.glb and chess.glb");
const out = path.resolve("public/models");

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const kb = (f) => `${(statSync(f).size / 1024).toFixed(0)} KB`;

// 1. Robot: keep only the clips the site plays.
{
  const doc = await io.read(path.join(src, "robot.glb"));
  const keep = new Set(["Dance", "Death", "Idle", "Jump", "No", "Running", "Sitting", "Standing", "ThumbsUp", "Walking", "Wave", "Yes"]);
  for (const a of doc.getRoot().listAnimations()) if (!keep.has(a.getName())) a.dispose();
  await doc.transform(dedup(), resample(), prune(), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  const f = path.join(out, "robot.glb");
  await io.write(f, doc);
  console.log("robot.glb", kb(f));
}

// 2. Chess knight: one piece out of "A Beautiful Game", untextured and simplified.
{
  const doc = await io.read(path.join(src, "chess.glb"));
  const root = doc.getRoot();
  for (const n of root.listNodes()) if (n.getName() !== "Knight_W1") n.dispose();
  const node = root.listNodes()[0];
  node.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]);
  for (const m of root.listMaterials()) {
    m.setBaseColorTexture(null).setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null);
  }
  for (const mesh of root.listMeshes())
    for (const p of mesh.listPrimitives()) {
      p.setAttribute("TEXCOORD_0", null);
      p.setAttribute("TANGENT", null);
    }
  await doc.transform(
    prune(), weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0.42, error: 0.002 }),
    center({ pivot: "below" }), dedup(), prune(), unpartition(),
    quantize(), meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  const f = path.join(out, "knight.glb");
  await io.write(f, doc);
  const tris = root.listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3;
  console.log("knight.glb", kb(f), tris, "triangles");
}
