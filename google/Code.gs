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
  // דרייב המקור של הסיכומים (של מי שאוסף אותם). נקרא ישירות, כך שכל שינוי בו מופיע באתר בלי להעתיק
  SOURCE_FOLDER_ID: '1td858iKPnjUjvq4Mas9IdKbELAWkRlvq',
  // כמה דקות לשמור את התשובה בזיכרון לפני שקוראים שוב את Gmail ו-Drive
  CACHE_MINUTES: 10,
  // הודעות שהנושא או תחילת הטקסט שלהן מכילים אחת מהמילים האלה לא יוצגו באתר, גם אם יש להן את התווית
  BLOCK_WORDS: ['שכר לימוד', 'שכר הלימוד', 'צילום ת"ז', 'תעודת זהות', 'פניה מספר', 'פנייה מספר', 'אישור למועד מיוחד', 'הצעת עבודה', 'חשבון בנק'],
  // מילים שחוסמות מייל, חוץ מהודעות בפורום של קורס (נשלחות לכולם, ולרוב מזכירות את משקל הבוחן בציון)
  BLOCK_WORDS_EXCEPT_FORUM: ['ציון', 'ציונים'],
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
      const text = bodyText_(m);
      const subject = m.getSubject() || '(ללא נושא)';
      if (isBlocked_(subject + '\n' + text)) return;
      out.push({
        id: m.getId(),
        date: m.getDate().toISOString(),
        from: senderName_(m.getFrom()),
        subject: subject,
        text: cleanBody_(text),
        files: m.getAttachments({ includeInlineImages: false }).length,
      });
    });
  });
  out.sort((a, b) => b.date.localeCompare(a.date));
  return out.slice(0, CONFIG.MAX_UPDATES);
}

function isBlocked_(s) {
  const has = w => s.indexOf(w) !== -1;
  // הודעת פורום ב-Moodle מתחילה בנתיב כמו "קורס » פורומים » לוח הודעות"
  const forumPost = /(»|->)\s*פורומים\s*(»|->)/.test(s);
  return CONFIG.BLOCK_WORDS.some(has) || (!forumPost && CONFIG.BLOCK_WORDS_EXCEPT_FORUM.some(has));
}

// טקסט ההודעה. אם יש רק HTML (כמו במיילים של האוניברסיטה) מחלצים ממנו טקסט
function bodyText_(m) {
  const plain = String(m.getPlainBody() || '').trim();
  if (plain && !/has only HTML Content/i.test(plain)) return plain;
  return htmlToText_(m.getBody());
}

function htmlToText_(html) {
  let s = String(html || '');
  s = s.replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<br\s*\/?>|<\/(p|div|tr|li|h[1-6])>/gi, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
       .replace(/&#(\d+);/g, (x, n) => String.fromCharCode(+n));
  return s.split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(Boolean).join('\n');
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

// שמות נוספים שבהם קורס עשוי להופיע בשם קובץ או תיקייה
const COURSE_ALIASES = {
  "מבוא לפסיכולוגיה": ["מבוא לפסיכו"],
  "תאוריות בקרימינולוגיה": ["מבוא לקרימינולוגיה", "תיאוריות בקרימינולוגיה", "תאוריות קרימינולוגיות", "תיאוריות קרימינולוגיות"],
  "הפרעות קשב וריכוז": ["הפרעות קשב", "ADHD"],
  "פרופילאות פלילית": ["פרופילאות", "פרופיילינג"],
  "סיפורי המקרא ומה שקרה": ["סיפורי המקרא", "מקרא ומה שקרה"],
  "סטטיסטיקה א'": ["סטטיסטיקה"],
  "בינה מלאכותית ואוריינות אקדמית": ["בינה מלאכותית", "אוריינות אקדמית"],
};

// מזהים קורס לפי שם הקובץ, ואם אין - לפי התיקייה הקרובה ביותר מעליו
function courseFor_(fileName, path) {
  const norm = s => String(s).toLowerCase().replace(/['"׳״`\-_.,()]/g, ' ').replace(/\s+/g, ' ').trim();
  // שמות ארוכים קודם, כדי ש"סטטיסטיקה ב" לא ייתפס בטעות כשם קצר יותר
  const keys = [];
  COURSE_NAMES.forEach(c => [c].concat(COURSE_ALIASES[c] || []).forEach(k => keys.push({ course: c, key: norm(k) })));
  keys.sort((a, b) => b.key.length - a.key.length);
  const names = [fileName].concat(path.slice().reverse());
  for (let i = 0; i < names.length; i++) {
    const t = norm(names[i]);
    const k = keys.find(k => t.indexOf(k.key) !== -1);
    if (k) return k.course;
  }
  return '';
}

function readSummaries_() {
  const out = [];
  const seen = {};
  const add = (f, course) => {
    const key = course + '|' + f.getName();
    if (seen[key] || out.length >= 400) return;
    seen[key] = true;
    out.push({ course: course, name: f.getName(), url: f.getUrl(), date: f.getLastUpdated().toISOString(), type: f.getMimeType(), desc: (f.getDescription() || '').slice(0, 300) });
  };

  // קודם דרייב המקור: כשקובץ קיים גם בתיקיית האתר (העתק ישן), מוצג המקור
  const walk = (folder, path) => {
    const files = folder.getFiles();
    while (files.hasNext()) { const f = files.next(); add(f, courseFor_(f.getName(), path)); }
    const subs = folder.getFolders();
    while (subs.hasNext()) { const s = subs.next(); walk(s, path.concat(s.getName())); }
  };
  if (CONFIG.SOURCE_FOLDER_ID) {
    // אם אין יותר גישה למקור, ממשיכים להציג את תיקיית האתר
    try { walk(DriveApp.getFolderById(CONFIG.SOURCE_FOLDER_ID), []); } catch (err) { console.error(err); }
  }

  if (CONFIG.SUMMARIES_FOLDER_ID) {
    const root = DriveApp.getFolderById(CONFIG.SUMMARIES_FOLDER_ID);
    const addAll = (folder, course) => {
      const files = folder.getFiles();
      while (files.hasNext()) add(files.next(), course);
    };
    addAll(root, '');
    const subs = root.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      out.push({ course: sub.getName(), folder: true, url: sub.getUrl() });
      addAll(sub, sub.getName());
    }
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
