"""ממיר את טבלאות לוח הזמנים מאתר המדור (sources/schedule_raw.txt) לקבצים site/data/schedule.json ו-site/data/schedule.js.

שימוש:  python3 scripts/parse_schedule.py
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "sources" / "schedule_raw.txt"
OUT = ROOT / "site" / "data" / "schedule.json"
OUT_JS = ROOT / "site" / "data" / "schedule.js"

PERIOD_BY_TABLE = {0: "סמסטר א'", 1: "חופשה בין הסמסטרים", 2: "סמסטר ב'"}
DATE_RE = re.compile(r"(\d{2})/(\d{2})/(\d{4})")
TIME_RE = re.compile(r"^(\d{2}:\d{2})-(\d{2}:\d{2})$")


def parse_cell(raw):
    cs = re.search(r"\{cs(\d+)\}", raw)
    rs = re.search(r"\{rs(\d+)\}", raw)
    text = re.sub(r"\{(cs|rs)\d+\}", "", raw).strip()
    return text, int(cs.group(1)) if cs else 1, int(rs.group(1)) if rs else 1


def build_grid(rows, ncols=6):
    grid, pending = [], {}  # pending[col] = (text, remaining_rows)
    for row in rows:
        out, col, cells = [None] * ncols, 0, list(row)
        while col < ncols:
            if col in pending:
                text, left = pending[col]
                out[col] = ("span", text)
                pending[col] = (text, left - 1)
                if pending[col][1] == 0:
                    del pending[col]
                col += 1
                continue
            if not cells:
                out[col] = ("cell", "")
                col += 1
                continue
            text, cs, rs = parse_cell(cells.pop(0))
            for k in range(cs):
                if col + k < ncols:
                    out[col + k] = ("cell" if k == 0 else "colspan", text)
                    if rs > 1:
                        pending[col + k] = (text, rs - 1)
            col += cs
        grid.append(out)
    return grid


def norm_course(name):
    is_last = bool(re.search(r"-\s*סיום", name))
    name = re.sub(r"\s*-\s*סיום", "", name)
    m = re.search(r"\s*-\s*מפגש\s*(\d+)", name)
    meeting = int(m.group(1)) if m else None
    name = re.sub(r"\s*-\s*מפגש\s*\d+", "", name)
    kind = None
    km = re.search(r"\s*-\s*(הרצאה|תרגיל)$", name)
    if km:
        kind = km.group(1)
        name = name[: km.start()]
    return name.strip(), kind, meeting, is_last


def main():
    text = RAW.read_text(encoding="utf-8")
    tables, cur = [], None
    for line in text.split("\n"):
        if line.startswith("### TABLE"):
            cur = []
            tables.append(cur)
        elif cur is not None and line.strip():
            cur.append([c for c in line.split("|")])
    sessions, holidays = [], []
    for ti, rows in enumerate(tables):
        # skip header rows until the "תאריך | שעות" row
        start = next(i for i, r in enumerate(rows) if r[0].strip().startswith("תאריך")) + 1
        grid = build_grid(rows[start:])
        for g in grid:
            for base, day in ((0, "רביעי"), (3, "שישי")):
                d_cell, t_cell, c_cell = g[base], g[base + 1], g[base + 2]
                if not d_cell:
                    continue
                dm = DATE_RE.search(d_cell[1])
                if not dm:
                    continue
                iso = f"{dm.group(3)}-{dm.group(2)}-{dm.group(1)}"
                note = DATE_RE.sub("", d_cell[1]).strip()
                tm = TIME_RE.match(t_cell[1]) if t_cell else None
                if not tm:
                    # holiday spanning time+course columns
                    if t_cell and t_cell[1] and t_cell[0] == "cell":
                        holidays.append({"date": iso, "day": day, "name": t_cell[1]})
                    continue
                if note and not any(h["date"] == iso for h in holidays):
                    holidays.append({"date": iso, "day": day, "name": note, "classes": True})
                cname = c_cell[1] if c_cell else ""
                if not cname:
                    continue
                name, kind, meeting, last = norm_course(cname)
                sessions.append({
                    "date": iso, "day": day, "start": tm.group(1), "end": tm.group(2),
                    "course": name, "kind": kind, "meeting": meeting, "last": last,
                    "period": PERIOD_BY_TABLE[ti],
                })
    # Zoom course listed above the tables on the source page
    for iso in ("2026-10-18", "2026-12-27"):
        sessions.append({"date": iso, "day": "ראשון", "start": "20:00", "end": "21:30",
                         "course": "בינה מלאכותית ואוריינות אקדמית", "kind": None, "meeting": None,
                         "last": iso == "2026-12-27", "period": "סמסטר א'", "online": True})
    sessions.sort(key=lambda s: (s["date"], s["start"]))
    holidays.sort(key=lambda h: h["date"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps({
        "source": "https://mzb.biu.ac.il/node/5754",
        "sourceUpdated": "2026-10-15",
        "sessions": sessions, "holidays": holidays,
    }, ensure_ascii=False, indent=1)
    OUT.write_text(payload, encoding="utf-8")
    OUT_JS.write_text("// נוצר אוטומטית ע\"י scripts/parse_schedule.py - לא לערוך ידנית\nwindow.SCHEDULE = " + payload + ";\n", encoding="utf-8")
    from collections import Counter
    print(len(sessions), "sessions;", len(holidays), "holidays")
    for c, n in Counter(s["course"] for s in sessions).most_common():
        print(f"  {n:3}  {c}")
    print(holidays)


if __name__ == "__main__":
    main()
