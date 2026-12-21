import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";

export type PrayerMethod = "Algerian" | "Egyptian" | "MuslimWorldLeague" | "UmmAlQura" | "Karachi" | "NorthAmerica" | "MoonsightingCommittee" | "Turkey" | "Dubai" | "Kuwait" | "Qatar" | "Singapore" | "Tehran";
export type AsrMadhab = "Shafi" | "Hanafi";
export type PrayerSchedule = { Fajr: Date; Sunrise: Date; Dhuhr: Date; Asr: Date; Maghrib: Date; Isha: Date };

export const prayerMethodLabels: Record<PrayerMethod,string> = {
  Algerian:"وزارة الشؤون الدينية والأوقاف الجزائرية",
  Egyptian:"الهيئة المصرية العامة للمساحة",
  MuslimWorldLeague:"رابطة العالم الإسلامي",
  UmmAlQura:"أم القرى",
  Karachi:"جامعة العلوم الإسلامية – كراتشي",
  NorthAmerica:"ISNA – أمريكا الشمالية",
  MoonsightingCommittee:"لجنة رؤية الهلال",
  Turkey:"الشؤون الدينية التركية",
  Dubai:"دبي",
  Kuwait:"الكويت",
  Qatar:"قطر",
  Singapore:"سنغافورة",
  Tehran:"معهد الجيوفيزياء – طهران"
};

export function calculatePrayerSchedule(latitude:number,longitude:number,date:Date,method:PrayerMethod,madhab:AsrMadhab):PrayerSchedule|null {
  if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)return null;
  const coords=new Coordinates(latitude,longitude);
  const params=method==="Algerian"?CalculationMethod.Other():CalculationMethod[method]();
  if(method==="Algerian"){params.fajrAngle=18;params.ishaAngle=17;params.adjustments.maghrib=3;}
  params.madhab=madhab==="Hanafi"?Madhab.Hanafi:Madhab.Shafi;
  const times=new PrayerTimes(coords,date,params);
  const values=[times.fajr,times.sunrise,times.dhuhr,times.asr,times.maghrib,times.isha];
  if(values.some(value=>!(value instanceof Date)||!Number.isFinite(value.getTime())))return null;
  return {Fajr:times.fajr,Sunrise:times.sunrise,Dhuhr:times.dhuhr,Asr:times.asr,Maghrib:times.maghrib,Isha:times.isha};
}
export function formatPrayerTime(date:Date):string {
  return new Intl.DateTimeFormat("ar-DZ",{hour:"2-digit",minute:"2-digit",hour12:false}).format(date);
}
