# CLAUDE.md

אתר לא רשמי לסטודנטים בתוכנית ניצבים כ"ה (בר-אילן, שנה א' תשפ"ז): לוח מפגשים, קורסים, מבחנים ומטלות, אנשי קשר.
עונים למשתמש בעברית.

## טכנולוגיה
- אתר סטטי בעמוד אחד: `site/index.html` מכיל את כל ה-HTML, ה-CSS וה-JS. אין פריימוורק, אין build, אין תלויות npm.
- חייב לעבוד גם בפתיחה ישירה מהדיסק (`file://`), לכן הנתונים נטענים כ-`<script src="data/*.js">` שמגדירים `window.*` ולא דרך `fetch`.
- עברית, `dir="rtl"`. מספרים ושעות עטופים ב-`.num` (`direction:ltr; unicode-bidi:isolate`). מעדיפים מאפייני CSS לוגיים (`inline-start/end`, `text-align:end`).
- צבעים דרך משתני CSS עם `light-dark()` (מצב בהיר/כהה); אדום מותג `--red`. גופן Heebo מ-Google Fonts.
- נתונים שמוזרקים ל-`innerHTML` חייבים לעבור דרך `esc()`.
- בחירות משתמש (קבוצות וכו') נשמרות ב-`localStorage` דרך `store`.

## נתונים
- `site/data/schedule.js` ו-`schedule.json` נוצרים אוטומטית. **לא לערוך ידנית.** עורכים את `sources/schedule_raw.txt` ומריצים:
  `python3 scripts/parse_schedule.py` (Python 3.9, ספרייה סטנדרטית בלבד).
- `site/data/courses.js` נערך ידנית: `COURSES`, `ASSESSMENTS`, `CONTACTS`, `LINKS`. שם קורס (`name`) חייב להיות זהה לשם בלוח הזמנים.
- מקור לוח הזמנים: https://mzb.biu.ac.il/node/5754

## בדיקה
- פותחים את `site/index.html` בדפדפן. בודקים ברוחב טלפון ובמחשב, ובמצב בהיר וכהה.
