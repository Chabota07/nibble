# Nibble: learn computer science

A learning website with 15 courses, 86 lessons, 58 marked tasks, quizzes, a code lab, coding challenges, simulators and 51 PDFs. It works without internet and needs no installation.

## Open it

1. In VS Code press Ctrl + Shift + P, choose **Git: Clone**, and paste this repository's address.
2. Open the folder when VS Code asks.
3. Open the site in one of two ways:
   - Double-click `index.html` in your file explorer, or
   - In VS Code, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**. The page then refreshes whenever you save.

## What is where

| Path | What it holds |
|---|---|
| `index.html` | the page shell: top bar and script list |
| `css/style.css` | all styling; colours are at the top |
| `js/app.js` | pages, progress, search, quizzes, exams, planner |
| `js/runner.js` | runs Python, SQL, JavaScript and HTML |
| `js/tools.js` | the simulators |
| `content/*.md` | **the lessons, tasks and quizzes; edit these** |
| `content/sheets/*.md` | reference sheets |
| `data/courses.js` | made from `content`; do not edit |
| `data/extras.js` | challenges, word list, links, projects, careers; edit directly |
| `data/my-pdfs.js` | list of your own PDFs |
| `data/site.js` | where visitor reports go |
| `.github/` | the automatic build and the report form |
| `pdfs/` | the downloads |
| `tools/` | the build scripts |
| `vendor/` | Python and SQL engines and fonts, stored for offline use |

## Change a lesson

1. Install [Node.js](https://nodejs.org) (once).
2. Edit a file in `content`.
3. In VS Code choose **Terminal > Run Build Task**, or run `node tools/build.js`.
4. Refresh the browser.

The build checks your work. It reports marking keys that do not add up, quiz questions with no correct answer, and shapes that overlap in diagrams.

### How a lesson file is written

````text
# Lesson title | 25                 25 = minutes
Normal text with **bold**, `code`, x_{1} and n^{2}.

:::why Optional title               boxes: why, example, mistakes, key, tip, real
Text in the box
:::

```py run                           "run" adds the Run button (py, js, sql, html)
print("hello")
```

?? A question for the reader?
>> The hidden answer.

# Tasks
## Task title | Medium | 6 marks
The question
### Solution
The solution
### Marking key
- 2 | First thing that earns marks
- 4 | Second thing (the total must be 6)

# Quiz
Q. The question
- wrong
* right
- wrong
! Why it is right
````

Diagrams are drawn from text too. `tools/diagram.js` lists the words you can use, and every existing lesson has examples.

### Add a whole course

Copy a file in `content`, change the lines between the `---` marks (give it a new `id` and `order`), and build. It appears everywhere by itself. Run the PDF step below to make its downloads.

## Add your own PDFs

Copy the file into `pdfs` and add a line to `data/my-pdfs.js`. No build is needed.

## Remake the PDFs

Only needed after changing lessons:

```text
pip install playwright
playwright install chromium
node tools/build.js
python tools/build-pdfs.py
```

## Running the site online

GitHub builds and publishes the site for you. The recipe is `.github/workflows/publish.yml`.

**Turn it on (once):** open **Settings > Pages** and set **Source** to **GitHub Actions**. Then open **Actions > Build and publish the website > Run workflow**.

**After that:** every change to `main` is checked, the lessons and PDFs are rebuilt, and the site updates by itself after a few minutes. Watch progress in the **Actions** tab. If a lesson has a mistake in it, such as a marking key that does not add up, the run fails, tells you which line, and the old site stays online.

**Edit from any device:** open a file in `content` on github.com, press the pencil, edit, and commit. No build is needed on your side.

**Before you work in VS Code, pull first.** GitHub adds a small "Rebuild lessons" commit when you edit online, so your computer needs the latest copy.

## Reports from visitors

"Report a mistake on this page" opens a GitHub issue with the page already filled in. Read them in the **Issues** tab. Visitors need a free GitHub account for that. To accept reports by email as well, put an address in `data/site.js`. It will be public.

## Limits to know about

- Progress is saved in one browser on one computer. There are no accounts. Use **More > Help and backup** to move it.
- Python in the page covers the core language and common modules, but not NumPy or pandas. C++ and Java run in VS Code, not in the page.
- Written tasks are marked by the student with the marking key.

## Being found on Google

Search engines ignore everything after `#` in an address. So the published site also has a plain page for every lesson under `learn/`, made by `tools/build-pages.js`, and a list of them in `sitemap.xml`. If the site ever moves, change `url` in `data/site.js` and the addresses near the top of `index.html`.

Two things prove to Google that the site is yours, so do not delete them: the `google….html` file and the `google-site-verification` line in `index.html`. Search Console (https://search.google.com/search-console) shows what people searched for and which pages are listed.

## Licence

- Lessons, tasks, diagrams and PDFs: [CC BY 4.0](LICENSE-CONTENT.md). Share and change them, with credit.
- Website code: [MIT](LICENSE).

## Credits

Python: [Skulpt](https://skulpt.org). SQL: [sql.js](https://sql.js.org) (SQLite). Font: Atkinson Hyperlegible Next and Mono. Their licences are in `vendor`.
