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
//  מקור פרטי הסגל: רשימות המשתתפים והסילבוסים בלמדה (19.12.2026). כתובות המייל: מתיאור קבוצת הוואטסאפ של המחזור (19.12.2026).

const KINBERG = { name: "ד\"ר זהבית לוי קינברג", email: "zehavit.kinberg@gmail.com", lemidaId: 59969 };
const TAL = { name: "ד\"ר טל יעקובוביץ", email: "yako1990@gmail.com", lemidaId: 15301 };

window.COURSES = [
  { name: "מבוא לפסיכולוגיה", lemida: 113237, lecturer: { name: "אמיר זילבר", email: "amir.zilber@gmail.com", lemidaId: 10974 }, groups: [], links: [], note: "" },
  { name: "פסיכולוגיה חברתית", lemida: 115885, lecturer: { name: "יערה טורן", email: "Yaara.toren@gmail.com", lemidaId: 59103 }, groups: [], links: [], note: "" },
  { name: "תאוריות בקרימינולוגיה", lemida: 113239, lecturer: KINBERG, groups: [], links: [], note: "הרצאה ותרגיל",
    staff: [
      { ...TAL, role: "מתרגל/ת" },
      { name: "ערן מרטון", role: "מתרגל/ת", email: "martone@biu.ac.il", lemidaId: 209522 },
      { name: "מורן דודיאן", role: "סגל הקורס", lemidaId: 4714 },
    ],
    grading: "מבחן סמסטר א' 50%, מבחן סמסטר ב' 50%. ציון עובר: 60 בכל מבחן." },
  { name: "הפרעות קשב וריכוז", lemida: 113249, lecturer: KINBERG, groups: [], links: [], note: "",
    grading: "בחינה מסכמת 90%, מטלת אמצע 10%." },
  { name: "כתיבה מדעית", lemida: 115904, lecturer: null, links: [], note: "2 קבוצות",
    groups: [
      { id: "yael", name: "קבוצה של יעל סקה", lecturer: { name: "יעל סקה", email: "Yaelsaka@walla.co.il", lemidaId: 59948 } },
      { id: "tal", name: "קבוצה של טל יעקובוביץ", lecturer: TAL },
    ] },
  { name: "פרופילאות פלילית", lemida: 116247, lecturer: KINBERG, groups: [], links: [], note: "",
    grading: "מבחן מסכם 90% (ציון עובר במבחן: 60), מטלת אמצע 10%." },
  { name: "סטטיסטיקה א'", lemida: 115910, lecturer: { name: "דפנה עציון", lemidaId: 19661 }, groups: [], links: [], note: "5 מפגשים" },
  { name: "סיפורי המקרא ומה שקרה", lemida: 116470, lecturer: { name: "עמית דגן", email: "amit.dagan@biu.ac.il", lemidaId: 1945 }, groups: [], links: [], note: "2 מפגשים" },
  { name: "בינה מלאכותית ואוריינות אקדמית", lemida: 117940, lecturer: { name: "יניב פוקס", email: "yaniv.fox@biu.ac.il" }, groups: [], links: [], note: "קורס מקוון, מפגשי זום",
    grading: "מטלה סופית 60% מהציון (טרם פורסמה)." },
  { name: "אכיפת החוק", lecturer: null, groups: [], links: [], note: "קורס חופשת סמסטר" },
  { name: "תקשורת שכנועית", lecturer: null, groups: [], links: [], note: "" },
  { name: "אלימות כנגד נשים", lecturer: null, groups: [], links: [], note: "" },
  { name: "סטטיסטיקה ב'", lecturer: null, groups: [], links: [], note: "5 מפגשים" },
  { name: "פרקים נבחרים", lecturer: null, groups: [], links: [], note: "3 מפגשים" },
];

//  מבחנים, בחנים ומטלות
//  type: "מבחן" | "בוחן" | "מטלה" | "עבודה"
//  { course: "סטטיסטיקה א'", type: "מבחן", title: "מועד א'", date: "2027-02-10", time: "09:00", place: "", group: "", note: "" }
//  group: מזהה קבוצה (למשל "tal") אם המועד רלוונטי רק לקבוצה אחת. ריק = לכולם.
//  מקור: הודעה בקבוצת הוואטסאפ, "מטלות ומבחנים - סמסטר א'" (19.12.2026)
window.ASSESSMENTS = [
  { course: "פסיכולוגיה חברתית", type: "מטלה", title: "מטלה 1", date: "2026-12-25", note: "הגשה בלמדה" },
  { course: "פסיכולוגיה חברתית", type: "מטלה", title: "קבלת מטלה 2", date: "2027-01-15" },
  { course: "כתיבה מדעית", type: "מטלה", title: "הגשת עבודה לטל יעקובוביץ", date: "2027-01-15", group: "tal", note: "הגשה פיזית בכיתה, עותק מודפס." },
  { course: "כתיבה מדעית", type: "מבחן", title: "מבחן אמריקאי", date: "2027-01-31" },
  { course: "בינה מלאכותית ואוריינות אקדמית", type: "מטלה", title: "מטלה 6", date: "2026-12-28", note: "הגשה בלמדה. המטלה הסופית (60% מהציון) טרם פורסמה." },
  { course: "סיפורי המקרא ומה שקרה", type: "מבחן", title: "25 שאלות אמריקאיות", date: "2027-01-17", note: "ללמוד את כל החומר, לפתור שאלות ולעשות חזרה בלמדה." },
  { course: "סיפורי המקרא ומה שקרה", type: "בוחן", title: "בוחן בלמדה, 10% מהציון", date: "2027-01-17", time: "23:59", note: "10 שאלות רב-ברירה, שעה מרגע ההתחלה (ביום האחרון להתחיל עד 22:59). ניסיון אחד, בלי מועד ב'. החומר: יחידות 1-2." },
  { course: "סטטיסטיקה א'", type: "מבחן", title: "מבחן עם חומר פתוח", date: "2027-01-24" },
  { course: "פרופילאות פלילית", type: "מבחן", title: "מבחן", date: "2027-02-07" },
  { course: "תאוריות בקרימינולוגיה", type: "מבחן", title: "מבחן", date: "2027-02-21", note: "ד\"ר זהבית לוי קינברג" },
  { course: "אכיפת החוק", type: "מבחן", title: "מבחן", date: "2027-03-07" },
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
