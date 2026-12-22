import fs from "node:fs";
const path="android/app/src/main/AndroidManifest.xml";
if(!fs.existsSync(path)) throw new Error("AndroidManifest.xml was not generated");
let xml=fs.readFileSync(path,"utf8");
for (const permission of ["android.permission.ACCESS_COARSE_LOCATION","android.permission.ACCESS_FINE_LOCATION","android.permission.POST_NOTIFICATIONS","android.permission.SCHEDULE_EXACT_ALARM","android.permission.RECEIVE_BOOT_COMPLETED","android.permission.VIBRATE"]) {
  if(!xml.includes(permission)) {
    xml=xml.replace(/<manifest([^>]*)>/,match=>match+`\n    <uses-permission android:name="${permission}" />`);
  }
}
fs.writeFileSync(path,xml);
console.log("Configured location and exact-alarm permissions for prayer times.");
