// ============================================================
//  פרטי קורסים, מרצים, קבוצות, מבחנים ומטלות - הקובץ הזה נערך ידנית
//  לוח המפגשים עצמו נמצא ב-schedule.js (נוצר אוטומטית מאתר המדור)
// ============================================================
//
//  איך מוסיפים מידע:
//  • מרצה:   lecturer: { name: "ד\"ר ישראל ישראלי", email: "...", phone: "...", office: "...", hours: "...", lemidaId: 123 }
//            lemidaId = מזהה המשתמש בלמדה (מ-user/view.php?id=...). יוצר באתר כפתור "הודעה בלמדה".
//  • סגל נוסף (מתרגלים וכו'): staff: [ { name: "...", role: "מתרגל", lemidaId: 123 } ]
//  • קבוצות: groups: [ { id: "a", name: "קבוצה 1", lecturer: {...}, zoom: "https://...", note: "..." } ]
//            (אם לקורס יש קבוצות, כל סטודנט בוחר את שלו באתר והפרטים מוצגים לפי הבחירה)
//  • lemida: מזהה הקורס בלמדה (course/view.php?id=...). יוצר קישור "הקורס בלמדה".
//  • grading: מרכיבי הציון, כפי שמופיעים בסילבוס.
//  • links: [ { label: "...", url: "https://..." } ]
//
//  שמות הקורסים (name) חייבים להיות זהים לשמות בלוח הזמנים.
//  מקור פרטי הסגל: רשימות המשתתפים והסילבוסים בלמדה (19.12.2026). כתובות המייל של המרצים לא מוצגות בלמדה.

const KINBERG = { name: "ד\"ר זהבית לוי קינברג", lemidaId: 59969 };

window.COURSES = [
  { name: "מבוא לפסיכולוגיה", lemida: 113237, lecturer: { name: "אמיר זילבר", lemidaId: 10974 }, groups: [], links: [], note: "" },
  { name: "פסיכולוגיה חברתית", lemida: 115885, lecturer: { name: "יערה טורן", lemidaId: 59103 }, groups: [], links: [], note: "" },
  { name: "תאוריות בקרימינולוגיה", lemida: 113239, lecturer: KINBERG, groups: [], links: [], note: "הרצאה ותרגיל",
    staff: [
      { name: "ד\"ר טל יעקובוביץ", role: "מתרגל/ת", lemidaId: 15301 },
      { name: "ערן מרטון", role: "מתרגל/ת", lemidaId: 209522 },
      { name: "מורן דודיאן", role: "סגל הקורס", lemidaId: 4714 },
    ],
    grading: "מבחן סמסטר א' 50%, מבחן סמסטר ב' 50%. ציון עובר: 60 בכל מבחן." },
  { name: "הפרעות קשב וריכוז", lemida: 113249, lecturer: KINBERG, groups: [], links: [], note: "",
    grading: "בחינה מסכמת 90%, מטלת אמצע 10%." },
  { name: "כתיבה מדעית", lemida: 115904, lecturer: { name: "יעל סקה", lemidaId: 59948 }, groups: [], links: [], note: "" },
  { name: "פרופילאות פלילית", lemida: 116247, lecturer: KINBERG, groups: [], links: [], note: "",
    grading: "מבחן מסכם 90% (ציון עובר במבחן: 60), מטלת אמצע 10%." },
  { name: "סטטיסטיקה א'", lemida: 115910, lecturer: { name: "דפנה עציון", lemidaId: 19661 }, groups: [], links: [], note: "5 מפגשים" },
  { name: "סיפורי המקרא ומה שקרה", lemida: 116470, lecturer: { name: "עמית דגן", lemidaId: 1945 }, groups: [], links: [], note: "2 מפגשים" },
  { name: "בינה מלאכותית ואוריינות אקדמית", lemida: 117940, lecturer: null, groups: [], links: [], note: "קורס מקוון, מפגשי זום" },
  { name: "אכיפת החוק", lecturer: null, groups: [], links: [], note: "קורס חופשת סמסטר" },
  { name: "תקשורת שכנועית", lecturer: null, groups: [], links: [], note: "" },
  { name: "אלימות כנגד נשים", lecturer: null, groups: [], links: [], note: "" },
  { name: "סטטיסטיקה ב'", lecturer: null, groups: [], links: [], note: "5 מפגשים" },
  { name: "פרקים נבחרים", lecturer: null, groups: [], links: [], note: "3 מפגשים" },
];

//  מבחנים, בחנים ומטלות
//  type: "מבחן" | "בוחן" | "מטלה" | "עבודה"
//  { course: "סטטיסטיקה א'", type: "מבחן", title: "מועד א'", date: "2027-02-10", time: "09:00", place: "", group: "", note: "" }
window.ASSESSMENTS = [
];

//  אנשי קשר כלליים
window.CONTACTS = [
  { name: "המדור לזרועות הביטחון, בר-אילן", role: "מזכירות התוכנית", phone: "03-5317005", phone2: "03-5317006", url: "https://mzb.biu.ac.il/contact" },
];

window.LINKS = [
  { label: "למידה (Moodle)", url: "https://lemida.biu.ac.il/" },
  { label: "לוח הזמנים באתר המדור", url: "https://mzb.biu.ac.il/node/5754" },
  { label: "נהלי בחינות והגשת עבודות", url: "https://mzb.biu.ac.il/node/3866" },
  { label: "תקנון משרתי מילואים", url: "https://mzb.biu.ac.il/MILUIM" },
];
