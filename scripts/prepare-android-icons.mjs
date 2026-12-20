import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = "android/app/src/main/res";
const source = await readFile("public/logo.svg");
const legacy = [
  ["mipmap-mdpi",48],["mipmap-hdpi",72],["mipmap-xhdpi",96],
  ["mipmap-xxhdpi",144],["mipmap-xxxhdpi",192]
];
for (const [folder,size] of legacy) {
  const dir=join(root,folder); await mkdir(dir,{recursive:true});
  await sharp(source).resize(size,size).png().toFile(join(dir,"ic_launcher.png"));
  await sharp(source).resize(size,size).png().toFile(join(dir,"ic_launcher_round.png"));
  await sharp(source).resize(size,size).png().toFile(join(dir,"ic_launcher_foreground.png"));
}
const any=join(root,"mipmap-anydpi-v26");await mkdir(any,{recursive:true});
const values=join(root,"values");await mkdir(values,{recursive:true});
await writeFile(join(values,"noor_colors.xml"),'<resources><color name="noor_icon_background">#062C24</color></resources>');
const adaptive='<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/noor_icon_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>';
await writeFile(join(any,"ic_launcher.xml"),adaptive);
await writeFile(join(any,"ic_launcher_round.xml"),adaptive);
console.log("NOOR Android launcher icons generated from public/logo.svg");
