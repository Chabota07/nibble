"""
Makes every PDF in /pdfs from data/courses.js.

Only needed if you change the lessons and want new PDFs. Set up once:
    pip install playwright
    playwright install chromium
Then:
    node tools/build.js
    python tools/build-pdfs.py
"""
import html, json, pathlib, re
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "pdfs"
raw = (ROOT / "data" / "courses.js").read_text(encoding="utf-8")
start, mid = raw.index("window.COURSES = ") + 17, raw.index(";\nwindow.SHEETS = ")
COURSES = json.loads(raw[start:mid])
SHEETS = json.loads(raw[mid + 18:].strip().rstrip(";"))
e = html.escape
CSS = """
body{font-size:10.5pt;line-height:1.5} main{padding:0;max-width:none} h1{font-size:24pt;margin:0 0 6pt} h2{font-size:17pt;margin:0 0 8pt} h3{font-size:13pt} h4{font-size:11.5pt}
.lesson{margin-top:26pt;padding-top:14pt;border-top:2px solid var(--green)} .lesson:first-of-type{break-before:page;border:0;margin-top:0} .new{break-before:page} table{min-width:60%} table{font-size:9.5pt} code,pre{font-size:9pt} .code pre{padding:8pt 10pt} .dia svg{min-width:0;max-height:270px} .code-bar button{display:none} .code-bar{min-height:0;padding:3pt 10pt}
details.check summary{list-style:none} details.check summary::-webkit-details-marker{display:none} .table{overflow:visible} .task{border-top:2px solid var(--green);padding-top:10pt;margin-bottom:24pt} .key td:first-child{width:46px;font-weight:700} p,li{orphans:3;widows:3} .space{height:90pt} .task:last-child .space{height:0} th,td{padding-right:14pt}
.sheet table{font-size:9pt;width:100%} .sheet td,.sheet th{padding-top:2.6pt;padding-bottom:2.6pt} .sheet h3{margin:12pt 0 4pt} .sheet .table{margin:4pt 0} .sheet code{font-size:8.4pt}
"""

def opened(h): return h.replace('<details class="check">', '<details class="check" open>')

def key(t):
    return '<div class="table key"><table><thead><tr><th>Marks</th><th>For</th></tr></thead><tbody>' + "".join(f'<tr><td>{k["m"]}</td><td>{k["t"]}</td></tr>' for k in t["key"]) + f'<tr><td>{t["marks"]}</td><td><b>Total</b></td></tr></tbody></table></div>'

def jobs():
    for c in COURSES:
        head = f'<h1>{e(c["title"])}</h1>'
        outcomes = "".join(f"<li>{e(o)}</li>" for o in c["outcomes"])
        contents = "".join(f'<li>{e(l["title"])}</li>' for l in c["lessons"])
        yield c["id"] + "-notes", c["title"], head + f'<p class="lede">{e(c["summary"])}</p><h3>By the end you can</h3><ul>{outcomes}</ul><h3>Lessons</h3><ol>{contents}</ol>' + "".join(f'<section class="lesson"><h2>{e(l["title"])}</h2>{opened(l["html"])}</section>' for l in c["lessons"])
        total = sum(t["marks"] for t in c["tasks"])
        quiz = "".join(f'<div style="break-inside:avoid"><p><b>{i}. {q["q"]}</b></p><ol type="A">{"".join(f"<li>{o}</li>" for o in q["o"])}</ol></div>' for i, q in enumerate(c["quiz"], 1))
        yield c["id"] + "-questions", c["title"] + ": question paper", head + f'<p>Question paper. Section A: {len(c["quiz"])} multiple-choice questions, 1 mark each. Section B: written tasks, {total} marks. Total {total + len(c["quiz"])} marks. Suggested time: {round((total * 1.8 + len(c["quiz"]) * 1.5) / 5) * 5} minutes.</p><p>Name: ______________________________ &nbsp; Date: ____________________</p><h2 style="margin-top:18pt">Section A</h2>{quiz}<h2 class="new">Section B</h2>' + "".join(f'<section class="task"><h3 style="margin-top:0">{i}. {e(t["title"])} ({t["marks"]} marks)</h3>{t["q"]}<div class="space"></div></section>' for i, t in enumerate(c["tasks"], 1))
        ans = "".join(f'<tr><td>{i}</td><td>{"ABCD"[q["a"]]}</td><td>{q["e"]}</td></tr>' for i, q in enumerate(c["quiz"], 1))
        yield c["id"] + "-solutions", c["title"] + ": solutions and marking key", head + f'<p>Solutions and marking key.</p><h2 style="margin-top:14pt">Section A</h2><div class="table"><table><thead><tr><th>No.</th><th>Answer</th><th>Reason</th></tr></thead><tbody>{ans}</tbody></table></div><h2 style="margin-top:20pt">Section B</h2>' + "".join(f'<section class="task"><h3 style="margin-top:0">{i}. {e(t["title"])} ({t["marks"]} marks)</h3>{t["sol"]}<h4>Marking key</h4>{key(t)}</section>' for i, t in enumerate(c["tasks"], 1))
    for s in SHEETS:
        yield "sheet-" + s["id"], s["title"], f'<div class="sheet"><h1>{e(s["title"])}</h1>{s["html"]}</div>'

def main():
    OUT.mkdir(exist_ok=True)
    tmp = ROOT / "_print.html"   # sits in the main folder so that css/ and fonts are found
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(); page = browser.new_page(); n = 0
            for name, title, body in jobs():
                tmp.write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{e(title)}</title><link rel="stylesheet" href="css/style.css"><style>{CSS}</style></head><body><main>{body}</main></body></html>', encoding="utf-8")
                page.goto(tmp.as_uri()); page.evaluate("document.fonts.ready")
                foot = f'<div style="font:8px sans-serif;color:#555;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>{e(title)}. Nibble by Chabota, CC BY 4.0</span><span class="pageNumber"></span></div>'
                page.pdf(path=str(OUT / f"{name}.pdf"), format="A4", print_background=True, display_header_footer=True, header_template="<span></span>", footer_template=foot, margin={"top": "15mm", "bottom": "17mm", "left": "16mm", "right": "16mm"}, tagged=True, outline=True)
                n += 1
            browser.close(); print(n, "PDFs written to", OUT)
    finally:
        tmp.unlink(missing_ok=True)

if __name__ == "__main__":
    main()
