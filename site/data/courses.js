// ============================================================
//  פרטי קורסים, מרצים, קבוצות, מבחנים ומטלות - הקובץ הזה נערך ידנית
//  לוח המפגשים עצמו נמצא ב-schedule.js (נוצר אוטומטית מאתר המדור)
// ============================================================
//
//  איך מוסיפים מידע:
//  • מרצה:   lecturer: { name: "ד\"ר ישראל ישראלי", email: "...", phone: "...", office: "..." }
//  • קבוצות: groups: [ { id: "a", name: "קבוצה 1", lecturer: {...}, zoom: "https://...", note: "..." } ]
//            (אם לקורס יש קבוצות, כל סטודנט בוחר את שלו באתר והפרטים מוצגים לפי הבחירה)
//  • קישורים: links: [ { label: "הקורס בלמידה", url: "https://lemida.biu.ac.il/..." } ]
//
//  שמות הקורסים (name) חייבים להיות זהים לשמות בלוח הזמנים.

window.COURSES = [
  { name: "מבוא לפסיכולוגיה", lecturer: null, groups: [], links: [], note: "" },
  { name: "פסיכולוגיה חברתית", lecturer: null, groups: [], links: [], note: "" },
  { name: "תאוריות בקרימינולוגיה", lecturer: null, groups: [], links: [], note: "הרצאה ותרגיל" },
  { name: "הפרעות קשב וריכוז", lecturer: null, groups: [], links: [], note: "" },
  { name: "כתיבה מדעית", lecturer: null, groups: [], links: [], note: "" },
  { name: "פרופילאות פלילית", lecturer: null, groups: [], links: [], note: "" },
  { name: "סטטיסטיקה א'", lecturer: null, groups: [], links: [], note: "5 מפגשים" },
  { name: "סיפורי המקרא ומה שקרה", lecturer: null, groups: [], links: [], note: "2 מפגשים" },
  { name: "בינה מלאכותית ואוריינות אקדמית", lecturer: null, groups: [], links: [], note: "קורס מקוון, מפגשי זום" },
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
