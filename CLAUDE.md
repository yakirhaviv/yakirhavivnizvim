# CLAUDE.md

אתר לא רשמי לסטודנטים בתוכנית ניצבים כ"ה (בר-אילן, שנה א' תשפ"ז): לוח מפגשים, קורסים, מבחנים ומטלות, אנשי קשר.
עונים למשתמש בעברית.

## טכנולוגיה
- אתר סטטי בעמוד אחד: `site/index.html` מכיל את כל ה-HTML, ה-CSS וה-JS. אין פריימוורק, אין build, אין תלויות npm.
- חייב לעבוד גם בפתיחה ישירה מהדיסק (`file://`), לכן הנתונים נטענים כ-`<script src="data/*.js">` שמגדירים `window.*` ולא דרך `fetch`.
- עברית, `dir="rtl"`. מספרים ושעות עטופים ב-`.num` (`direction:ltr; unicode-bidi:isolate`). מעדיפים מאפייני CSS לוגיים (`inline-start/end`, `text-align:end`).
- צבעים דרך משתני CSS עם `light-dark()` (מצב בהיר/כהה); צבע מוביל `--primary` (אולטרמרין), אדום `--signal` רק ל"דחוף" ו"עכשיו". גופנים מ-Google Fonts: Karantina לכותרות ולמספרים, IBM Plex Sans Hebrew לטקסט.
- האינפוגרפיה של שנת הלימודים (`yearChart`) נבנית ב-SVG מנתוני לוח הזמנים. ניווט: סרגל צד במחשב, סרגל תחתון עם "עוד" בטלפון.
- נתונים שמוזרקים ל-`innerHTML` חייבים לעבור דרך `esc()`.
- בחירות משתמש (קבוצות וכו') נשמרות ב-`localStorage` דרך `store`.

## נתונים
- `site/data/schedule.js` ו-`schedule.json` נוצרים אוטומטית. **לא לערוך ידנית.** עורכים את `sources/schedule_raw.txt` ומריצים:
  `python3 scripts/parse_schedule.py` (Python 3.9, ספרייה סטנדרטית בלבד).
- `site/data/courses.js` נערך ידנית: `COURSES`, `ASSESSMENTS`, `CONTACTS`, `LINKS`. שם קורס (`name`) חייב להיות זהה לשם בלוח הזמנים.
- `site/data/study.js` נערך ידנית: `STUDY`, ערך לכל עמוד הכנה למבחן (`#prep-<id>`). `course` זהה לשם הקורס; התאריך נלקח מ-`ASSESSMENTS`. לא לשנות `id` של נושא קיים (הסימונים נשמרים לפיו ב-`nz-study`). רק נושאים בניסוח שלנו, בלי להעתיק חומרים של מרצים.
- מקור לוח הזמנים: https://mzb.biu.ac.il/node/5754
- `site/data/config.js`: הגדרות (`SITE_CONFIG.feedUrl`, `summariesFolder`).

## עדכונים מהמייל וסיכומים (Google)
- `google/Code.gs` הוא Apps Script שרץ בחשבון של מנהל האתר. הוא מחזיר JSONP (`?callback=`) עם `updates` (רק מיילים עם התווית `אתר-התואר`) ו-`summaries` (קבצים מתיקיית Drive, תת-תיקייה לכל קורס בשם זהה לשם הקורס). הוראות התקנה ב-`google/README.md`.
- האתר טוען את המידע דרך תגית `<script>` (ולא `fetch`) כדי שיעבוד גם מ-`file://`. עותק אחרון נשמר ב-`localStorage` (`nz-feed`).
- פרטיות: באתר מוצגים רק שם השולח, הנושא ותחילת ההודעה. כתובות מייל ומספרי טלפון מוסתרים. לא להרחיב את הסינון מעבר לתווית.

## אחסון
- GitHub Pages דרך `.github/workflows/pages.yml`, שמפרסם את `site/` בכל push ל-main. הקישור לא מפורסם, ויש `noindex`.

## בדיקה
- פותחים את `site/index.html` בדפדפן. בודקים ברוחב טלפון ובמחשב, ובמצב בהיר וכהה.
