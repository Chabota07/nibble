---
id: web
title: Web Development
order: 13
level: Year 2
area: Building software
summary: Build pages and web applications with HTML, CSS and JavaScript, then connect them to a server and database. The site you are reading is made this way.
outcomes: Write clear, accessible HTML; Lay out pages with flexbox and grid; Respond to users with JavaScript; Fetch data from an API; Build a small server and keep it safe
prereq: programming
---
# HTML: structure | 25
HTML says **what** each piece of content is. It does not decide how it looks.

```diagram Three languages, three jobs
size 600 100
box a 100 50 "HTML\nstructure" a w=130
box b 300 50 "CSS\nappearance" b w=130
box c 500 50 "JavaScript\nbehaviour" w=130
edge a b none
edge b c none
```

```html run
<!DOCTYPE html>
<html lang="en">
<head>
  <title>Study group</title>
</head>
<body>
  <header>
    <h1>Algorithms study group</h1>
  </header>
  <main>
    <p>We meet every <strong>Tuesday</strong> in the library.</p>
    <h2>Topics</h2>
    <ul>
      <li>Sorting</li>
      <li>Trees</li>
    </ul>
    <form>
      <label for="email">Your email</label>
      <input id="email" type="email" required>
      <button>Join</button>
    </form>
  </main>
</body>
</html>
```

The browser turns this text into a tree called the **DOM**: html contains body, body contains main, and so on. CSS and JavaScript work on that tree.

:::why Why use meaningful tags and not div for everything?
`<nav>`, `<main>`, `<button>` tell screen readers and search engines what things are. A `<button>` can already be reached with the keyboard and pressed with Enter. A clickable `<div>` can do neither until you rebuild it all by hand.
:::

:::mistakes
- An `<img>` with no `alt` text. Blind users, and anyone whose image fails to load, get nothing.
- An `<input>` with no `<label>`.
- Choosing a heading level because of its size. Levels show structure. CSS sets size.
:::

?? Which is right for a control that opens a menu: a link or a button?
>> A **button**. Links go somewhere, and buttons do something.

# CSS: appearance and layout | 30
A CSS rule is a selector followed by declarations.

```html run
<style>
  body  { font-family: sans-serif; margin: 24px; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; }
  .card { border: 2px solid #0B6E4F; padding: 16px; }
  .card h2 { margin: 0 0 8px; font-size: 18px; }
</style>
<div class="cards">
  <div class="card"><h2>HTML</h2>Structure</div>
  <div class="card"><h2>CSS</h2>Appearance</div>
  <div class="card"><h2>JavaScript</h2>Behaviour</div>
</div>
```

### The box model

```diagram Every element is a box inside boxes
size 480 220
group 20 10 440 200 "margin (space outside)"
group 70 40 340 140 "border"
group 90 62 300 100 "padding (space inside)"
box c 240 118 "content" a w=180 h=44
```

:::why Why box-sizing: border-box is everywhere
By default `width: 200px` means the content only. Add 20px padding on both sides and the box is 240px wide, which breaks layouts. With `border-box`, 200px is the total.
:::

### Which rule wins?
When two rules disagree: an **id** beats a **class**, which beats a **tag name**. If they are equal, the later one wins. If you find yourself writing `!important`, simplify the selectors instead.

### Layout tools
- **Flexbox**: items in **one** line, a row or a column. Menus, toolbars.
- **Grid**: rows **and** columns. Whole pages, galleries.

### Responsive design
```css
.layout { display: block; }
@media (min-width: 800px) {
  .layout { display: grid; grid-template-columns: 250px 1fr; }
}
```
Start with the phone layout and add columns when there is room. Many people will only ever see your site on a phone.

?? `p { color: blue }` and `.note { color: green }`. What colour is `<p class="note">`?
>> **Green.** A class is more specific than a tag name, whatever the order.

# JavaScript: behaviour | 35

```html run
<button id="add">Add one</button>
<p>Count: <span id="count">0</span></p>
<script>
  let count = 0;                                   // 1. the state
  const label = document.getElementById("count");  // 2. find elements
  document.getElementById("add").addEventListener("click", () => {
    count = count + 1;                             // 3. change the state
    label.textContent = count;                     // 4. show it
  });
</script>
```

Almost every interactive page repeats this pattern: **event → change state → update the page**.

### Essentials of the language
```js run
const marks = [55, 72, 40, 90];          // const: the name cannot be reassigned
const passed = marks.filter(m => m >= 50);
const curved = marks.map(m => m + 5);
const total  = marks.reduce((sum, m) => sum + m, 0);
console.log(passed, curved, total);

const student = { name: "Chileshe", year: 2 };
console.log(`${student.name} is in year ${student.year}`);

console.log("5" == 5, "5" === 5);        // == converts types, === does not
```
Always use `===`. The hidden conversions of `==` cause strange bugs.

### Asynchronous code
Fetching data takes time. JavaScript does not stop and wait. It carries on and comes back when the answer arrives.

```js run
console.log("1. ask for data");
setTimeout(() => console.log("3. data has arrived"), 100);
console.log("2. page still works");
```

:::why Why JavaScript works this way
A page has one main thread that also draws the screen. If it stopped for two seconds to wait for a server, the page would freeze: no scrolling and no clicks.
:::

`async` and `await` let you write this in a natural order:
```js
async function loadCourses() {
  try {
    const reply = await fetch("/api/courses");
    if (!reply.ok) throw new Error("Server said " + reply.status);
    const courses = await reply.json();
    showCourses(courses);
  } catch (err) {
    showMessage("Courses could not be loaded. Check your connection.");
  }
}
```
`fetch` only fails by itself when the network fails. A 404 is still a "successful" reply, so check `reply.ok`.

?? What is printed first: a console.log after setTimeout(..., 0), or the one inside it?
>> The one **after** it. The timer's function must wait until the current code has finished, even with a delay of 0.

# Servers and APIs | 30

```diagram A typical web application
size 640 150
box b 85 70 "Browser\nHTML, CSS, JS" a w=130
box s 335 70 "Server\nrules and security" b w=160
cyl d 555 70 "Database" w=110
line 154 58 253 58 arrow
text 203 46 "request" small
line 253 84 154 84 arrow
text 203 98 "HTML, JSON" small
edge s d "SQL" both
```

### REST: one address per thing, HTTP verbs for actions
| Request | Meaning | Usual reply |
|---|---|---|
| GET /students | list | 200 |
| GET /students/7 | one | 200 or 404 |
| POST /students | create | 201 |
| PUT /students/7 | replace | 200 |
| DELETE /students/7 | remove | 204 |

A small server using Node.js and Express:
```js
const express = require("express");
const app = express();
app.use(express.json());

const students = [{ id: 1, name: "Mary" }];

app.get("/students", (req, res) => res.json(students));

app.post("/students", (req, res) => {
  const name = (req.body.name || "").trim();
  if (!name) return res.status(400).json({ error: "Name is required" });
  const s = { id: students.length + 1, name };
  students.push(s);
  res.status(201).json(s);
});

app.listen(3000, () => console.log("Open http://localhost:3000/students"));
```
To run it: `npm init -y`, `npm install express`, `node server.js`.

:::why Never trust the browser
A visitor can edit your page's JavaScript or send requests without using your page at all. Checks in the browser are for **convenience**. Checks on the server are for **safety**. You need both.
:::

### Remembering who is signed in
HTTP forgets you after every request. After sign-in the server creates a random **session ID** and sends it as a **cookie**. The browser returns it with each request, and the server looks it up.

?? Why is GET /students/7/delete a bad design?
>> GET must only **read**. Browsers and search engines follow GET links by themselves and could delete data without anyone clicking. Use DELETE.

# Keeping it safe and publishing it | 20

| Attack | What happens | Defence |
|---|---|---|
| SQL injection | user text becomes part of a query | parameters (`?`) |
| XSS | user text runs as script on your page | use `textContent`; escape output |
| CSRF | another site sends requests in your name | SameSite cookies, tokens |
| Stolen passwords | database leaks | salted slow hashes, never plain text |

:::example XSS in one line
```js
box.innerHTML = comment;     // dangerous: the comment may contain a script
box.textContent = comment;   // safe: shown as ordinary text
```
:::

### Checklist before you publish
1. Works at phone width.
2. Works with only a keyboard.
3. Text contrast is clear.
4. Images are compressed. Data costs money.
5. Error messages say what to do next.
6. HTTPS is on.
7. No passwords or keys in the code.

A site made only of files (like this one) can be hosted free on services such as GitHub Pages.

?? Your colleague hashes passwords with SHA-256 and no salt. What are two problems?
>> 1. It is **fast**, so an attacker can try billions of guesses per second. 2. With no **salt**, equal passwords have equal hashes, and ready-made tables can reverse common ones. Use bcrypt, scrypt or Argon2.

# Tasks
## Build a profile page | Easy | 10 marks
Write an HTML page with a heading, a photo, a paragraph, a list of three skills and a link to an email address. Style it so that the content is centred, at most 600px wide, and readable on a phone.
### Solution
```html run
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Taonga Phiri</title>
  <style>
    body { font-family: sans-serif; line-height: 1.6; margin: 0; padding: 16px; }
    main { max-width: 600px; margin: 0 auto; }
    img  { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <main>
    <h1>Taonga Phiri</h1>
    <img src="me.jpg" alt="Taonga at a desk with a laptop">
    <p>I study computer science and enjoy building small tools.</p>
    <h2>Skills</h2>
    <ul>
      <li>Python</li>
      <li>SQL</li>
      <li>HTML and CSS</li>
    </ul>
    <p><a href="mailto:taonga@example.com">Send me an email</a></p>
  </main>
</body>
</html>
```
`max-width` with `margin: 0 auto` centres the page and still lets it shrink. The viewport line stops phones from pretending to be a wide screen.
### Marking key
- 1 | Valid document structure
- 1 | Viewport line present
- 1 | One h1 and a sensible h2
- 2 | Image with useful alt text
- 1 | List of three skills
- 1 | Working mailto link
- 2 | Centred with max-width 600px
- 1 | Image cannot overflow the screen

## To-do list | Medium | 14 marks
Build a page where the user types a task, presses Add, and sees it in a list. Clicking a task marks it as done. Empty tasks must be refused. User text must be displayed safely.
### Solution
```html run
<style>.done { text-decoration: line-through; color: #666; }</style>
<form id="f">
  <label for="t">New task</label>
  <input id="t">
  <button>Add</button>
</form>
<p id="msg" role="alert"></p>
<ul id="list"></ul>
<script>
  const input = document.getElementById("t");
  const list = document.getElementById("list");
  const msg = document.getElementById("msg");

  document.getElementById("f").addEventListener("submit", event => {
    event.preventDefault();              // do not reload the page
    const text = input.value.trim();
    if (text === "") { msg.textContent = "Type a task first."; return; }
    msg.textContent = "";
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = text;              // safe: never innerHTML
    btn.addEventListener("click", () => btn.classList.toggle("done"));
    li.appendChild(btn);
    list.appendChild(li);
    input.value = "";
    input.focus();
  });
</script>
```
Using a form means the Enter key works too. Using a button inside each item makes it work with a keyboard.
### Marking key
- 2 | Form with label, input and button
- 2 | Submit handled and page reload prevented
- 2 | Empty text refused with a message
- 3 | New element created and added
- 2 | textContent used, with a reason about safety
- 2 | Clicking toggles the done style
- 1 | Input cleared afterwards

## Design a REST API | Medium | 10 marks
Design the routes for a library API: list books, search by author, get one book, add a book, borrow a book. Give the method, path, and success and failure codes.
### Solution
| Action | Request | Success | Failure |
|---|---|---|---|
| List | GET /books | 200 | |
| Search | GET /books?author=Achebe | 200 (possibly an empty list) | |
| One | GET /books/12 | 200 | 404 if there is no such book |
| Add | POST /books | 201 | 400 if the title is missing |
| Borrow | POST /loans with `{ "book_id": 12 }` | 201 | 409 if it is already on loan |

Borrowing **creates a loan**, so it is a POST to /loans. This is neater than a verb in the path such as /books/12/borrow, and it lets you list loans later.
### Marking key
- 2 | GET used for the reading actions
- 1 | Search uses a query string
- 1 | POST /books for adding
- 2 | Borrowing modelled sensibly
- 2 | Success codes correct
- 2 | Failure codes correct

# Quiz
Q. Which language gives a page its structure?
* HTML
- CSS
- JavaScript
- SQL
! CSS styles it and JavaScript makes it respond.

Q. Which selector is the strongest?
- p
- .note
* #main
- All are equal
! An id beats a class, and a class beats a tag.

Q. Flexbox is mainly for
* One-dimensional layout
- Two-dimensional layout
- Animations
- Fonts
! Use grid when you need rows and columns together.

Q. "7" === 7 gives
- true
* false
- An error
- undefined
! Triple equals also compares the type.

Q. Which method should create a new record?
- GET
* POST
- DELETE
- HEAD
! The usual reply is 201 Created.

Q. The safe way to show a user's comment is
- innerHTML
* textContent
- eval
- document.write
! It shows the text as text and never runs it.

Q. Checks on a form should be made
- Only in the browser
- Only by the user
* In the browser and on the server
- Nowhere
! Browser checks can be bypassed.
