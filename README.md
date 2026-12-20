# NOOR – نور
Smart Islamic Wheel | Developed by SamAbdennourTech

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Features in this starter
- Arabic RTL responsive interface, emerald/gold visual system, dark mode.
- Three interactive random wheels: Quran surahs, selected duas, selected hadith.
- Quran surah metadata loaded from AlQuran Cloud API; reading opens Quran.com.
- Read tracking, favorites, tasbih counter stored in browser localStorage.
- Responsive navigation and animated wheel.

## Religious-content and production notes
This is an initial working starter, not a fully audited religious reference or a completed production release. The Quran surah list is fetched from AlQuran Cloud at runtime. The dua and hadith collections are intentionally small; verify all wording, grading, narrators and numbering against chosen authoritative editions before public release. Hadith numbering may vary by edition. Explanations are brief and are not substitutes for scholarly commentaries. Offline caching, user accounts/cloud sync, scheduled reminders, multilingual UI, audio recitation, and full Quran text reader are not yet implemented.

## Deployment
Build with `npm run build`; deploy the `dist` directory using GitHub Pages, Netlify, or Vercel. Do not put secrets in frontend code.