import fs from "node:fs";
const path="android/app/src/main/AndroidManifest.xml";
if(!fs.existsSync(path)) throw new Error("AndroidManifest.xml was not generated");
let xml=fs.readFileSync(path,"utf8");
if(!xml.includes("android.permission.SCHEDULE_EXACT_ALARM")){
  xml=xml.replace(/<manifest([^>]*)>/,match=>match+'\n    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />');
  fs.writeFileSync(path,xml);
}
console.log("Configured exact-alarm permission for prayer reminders.");
