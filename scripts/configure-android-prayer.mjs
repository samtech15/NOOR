import fs from "node:fs";
const path="android/app/src/main/AndroidManifest.xml";
if(!fs.existsSync(path)) throw new Error("AndroidManifest.xml was not generated");
let xml=fs.readFileSync(path,"utf8");
for (const permission of ["android.permission.ACCESS_COARSE_LOCATION","android.permission.ACCESS_FINE_LOCATION","android.permission.SCHEDULE_EXACT_ALARM"]) {
  if(!xml.includes(permission)) {
    xml=xml.replace(/<manifest([^>]*)>/,match=>match+`\n    <uses-permission android:name="${permission}" />`);
  }
}
if(false){
  xml=xml.replace(/<manifest([^>]*)>/,match=>match+'\n    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />');
  fs.writeFileSync(path,xml);
}
console.log("Configured location and exact-alarm permissions for prayer times.");
