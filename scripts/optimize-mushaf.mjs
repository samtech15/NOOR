import fs from "node:fs";
import path from "node:path";
import { optimize } from "svgo";

const roots = ["public/mushaf/hafs/svg", "public/mushaf/warsh/svg"];
let before = 0;
let after = 0;
let count = 0;
for (const root of roots) {
  if (!fs.existsSync(root)) throw new Error("Missing Mushaf directory: " + root);
  for (const name of fs.readdirSync(root)) {
    if (!/^\\d{3}\\.svg$/.test(name)) continue;
    const file = path.join(root, name);
    const source = fs.readFileSync(file, "utf8");
    if (!source.includes('class="ayahPolygon"') || !/\sayah="/.test(source) || !/\ssurah="/.test(source)) {
      throw new Error("Missing Quran verse hit targets before optimization: " + file);
    }
    const result = optimize(source, {
      multipass: true,
      plugins: [{
        name: "preset-default",
        params: { overrides: {
          cleanupIds: false,
          removeViewBox: false,
          removeUnknownsAndDefaults: false,
          convertPathData: { floatPrecision: 3 }
        }}
      }]
    });
    if (!result.data.includes("ayahPolygon") || !/\sayah="/.test(result.data) || !/\ssurah="/.test(result.data)) {
      throw new Error("SVG optimization removed Quran verse hit targets: " + file);
    }
    fs.writeFileSync(file, result.data);
    before += Buffer.byteLength(source);
    after += Buffer.byteLength(result.data);
    count++;
  }
}
if (count !== 1208) throw new Error("Expected 1208 Mushaf SVG pages, optimized " + count);
console.log("Optimized " + count + " Mushaf pages: " + (before/1024/1024).toFixed(1) + " MiB -> " + (after/1024/1024).toFixed(1) + " MiB");
