// ============================================================
//  ניצבים כ"ה - שרת עדכונים וסיכומים (Google Apps Script)
//  רץ בחשבון Google של מנהל האתר, ומחזיר לאתר:
//   • עדכונים: מיילים שסומנו בתווית Gmail אחת בלבד (ברירת מחדל: "אתר-התואר")
//   • סיכומים: רשימת הקבצים בתיקיית Drive משותפת (תת-תיקייה לכל קורס)
//  הוראות התקנה: google/README.md
// ============================================================

const CONFIG = {
  // רק מיילים עם התווית הזו יוצגו באתר. מיילים בלי התווית לא נקראים בכלל.
  LABEL: 'אתר-התואר',
  // כמה זמן אחורה להציג עדכונים
  NEWER_THAN: '150d',
  MAX_UPDATES: 40,
  // כמה תווים מגוף המייל להציג (התחלת ההודעה בלבד)
  MAX_TEXT: 1200,
  // מזהה תיקיית הסיכומים ב-Drive (החלק שאחרי folders/ בכתובת התיקייה)
  SUMMARIES_FOLDER_ID: '1TIV3R3KDM0QxaQUjo9fQ-df7w7beS5Cn',
  // כמה דקות לשמור את התשובה בזיכרון לפני שקוראים שוב את Gmail ו-Drive
  CACHE_MINUTES: 10,
};

function doGet(e) {
  const cb = String((e && e.parameter && e.parameter.callback) || '');
  const data = getFeed_();
  const json = JSON.stringify(data);
  if (/^[A-Za-z_$][\w.$]{0,60}$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function getFeed_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('feed');
  if (hit) return JSON.parse(hit);
  const data = { updated: new Date().toISOString(), updates: [], summaries: [], errors: [] };
  try { data.updates = readUpdates_(); } catch (err) { data.errors.push('updates'); console.error(err); }
  try { data.summaries = readSummaries_(); } catch (err) { data.errors.push('summaries'); console.error(err); }
  const out = JSON.stringify(data);
  if (out.length < 90000) cache.put('feed', out, CONFIG.CACHE_MINUTES * 60);
  return data;
}

function readUpdates_() {
  const q = 'label:' + CONFIG.LABEL.replace(/ /g, '-') + ' newer_than:' + CONFIG.NEWER_THAN;
  const threads = GmailApp.search(q, 0, CONFIG.MAX_UPDATES);
  const out = [];
  threads.forEach(t => {
    t.getMessages().forEach(m => {
      if (m.isInTrash()) return;
      out.push({
        id: m.getId(),
        date: m.getDate().toISOString(),
        from: senderName_(m.getFrom()),
        subject: m.getSubject() || '(ללא נושא)',
        text: cleanBody_(m.getPlainBody()),
        files: m.getAttachments({ includeInlineImages: false }).length,
      });
    });
  });
  out.sort((a, b) => b.date.localeCompare(a.date));
  return out.slice(0, CONFIG.MAX_UPDATES);
}

// מציג רק את שם השולח, בלי כתובת המייל
function senderName_(from) {
  const m = String(from).match(/^\s*"?([^"<]+?)"?\s*</);
  return m ? m[1].trim() : String(from).split('@')[0];
}

// מנקה ציטוטים של מיילים קודמים, חתימות, כתובות מייל ומספרי טלפון
function cleanBody_(body) {
  let s = String(body || '').replace(/\r/g, '');
  s = s.split(/\n(?:-{2,}\s*\n|_{5,}|On .+wrote:|ב-.+כתב\/ה:|From: |מאת: |-----Original Message)/)[0];
  s = s.split('\n').filter(l => !/^\s*>/.test(l)).join('\n');
  s = s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[מייל]');
  s = s.replace(/(?<!\d)(?:\+?972[-\s]?|0)5\d[-\s]?\d{3}[-\s]?\d{4}(?!\d)/g, '[טלפון]');
  s = s.replace(/\n{3,}/g, '\n\n').trim();
  return s.length > CONFIG.MAX_TEXT ? s.slice(0, CONFIG.MAX_TEXT).trim() + '…' : s;
}

function readSummaries_() {
  if (!CONFIG.SUMMARIES_FOLDER_ID) return [];
  const root = DriveApp.getFolderById(CONFIG.SUMMARIES_FOLDER_ID);
  const out = [];
  const add = (folder, course) => {
    const files = folder.getFiles();
    while (files.hasNext() && out.length < 400) {
      const f = files.next();
      out.push({ course: course, name: f.getName(), url: f.getUrl(), date: f.getLastUpdated().toISOString(), type: f.getMimeType() });
    }
  };
  add(root, '');
  const subs = root.getFolders();
  while (subs.hasNext()) {
    const sub = subs.next();
    out.push({ course: sub.getName(), folder: true, url: sub.getUrl() });
    add(sub, sub.getName());
  }
  out.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  return out;
}

// הרצה ידנית מהעורך: יוצר את התווית, מבקש הרשאות ומציג דוגמה ביומן
function setup() {
  if (!GmailApp.getUserLabelByName(CONFIG.LABEL)) GmailApp.createLabel(CONFIG.LABEL);
  CacheService.getScriptCache().remove('feed');
  const d = getFeed_();
  console.log('עדכונים: ' + d.updates.length + ', פריטי סיכומים: ' + d.summaries.length + (d.errors.length ? ', שגיאות: ' + d.errors.join(',') : ''));
  if (d.updates[0]) console.log(JSON.stringify(d.updates[0], null, 2));
}

// הרצה ידנית פעם אחת: יוצר בתיקיית הסיכומים תת-תיקייה לכל קורס (מדלג על קיימות)
const COURSE_NAMES = ["מבוא לפסיכולוגיה","פסיכולוגיה חברתית","תאוריות בקרימינולוגיה","הפרעות קשב וריכוז","כתיבה מדעית","פרופילאות פלילית","סטטיסטיקה א'","סיפורי המקרא ומה שקרה","בינה מלאכותית ואוריינות אקדמית","אכיפת החוק","תקשורת שכנועית","אלימות כנגד נשים","סטטיסטיקה ב'","פרקים נבחרים"];
function createCourseFolders() {
  const root = DriveApp.getFolderById(CONFIG.SUMMARIES_FOLDER_ID);
  let made = 0;
  COURSE_NAMES.forEach(name => {
    if (!root.getFoldersByName(name).hasNext()) { root.createFolder(name); made++; }
  });
  CacheService.getScriptCache().remove('feed');
  console.log('נוצרו ' + made + ' תיקיות, ' + (COURSE_NAMES.length - made) + ' כבר היו קיימות');
}

// מנקה את הזיכרון: אפשר להריץ אחרי שינוי, כדי שהאתר יתעדכן מיד
function clearCache() { CacheService.getScriptCache().remove('feed'); }
