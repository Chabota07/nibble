---
id: software-engineering
title: Software Engineering
order: 11
level: Year 3
area: Building software
summary: Build software with other people, for real users, over a long time. Process, requirements, UML, testing, Git and project estimation.
outcomes: Choose a development process and defend it; Write clear requirements and user stories; Draw the main UML diagrams; Design test cases systematically; Use Git confidently in a team
prereq: programming, oop
---
# Process models | 25
Programming is writing code. Software engineering is everything needed so the code is **right, on time, and still changeable in five years**.

Every process contains the same activities: find out what is needed, design, build, test, release, maintain. Processes differ in how they order them.

```diagram Waterfall runs once. Agile repeats a small cycle
size 640 250
text 150 16 "Waterfall" bold
box a 75 50 "Requirements" w=120
box b 125 95 "Design" w=90
box c 170 140 "Build" w=90
box d 215 185 "Test" w=90
box e 260 230 "Release" a w=90
edge a b
edge b c
edge c d
edge d e
text 490 16 "Agile sprint (1 to 4 weeks)" bold
round p 490 60 "Plan" b
round q 580 135 "Build" b
round r 490 210 "Review" b
round s 400 135 "Improve" b
edge p q
edge q r
edge r s
edge s p
```

| | Waterfall | Agile (Scrum) |
|---|---|---|
| Change | expensive after design | expected each sprint |
| Customer sees it | at the end | every few weeks |
| Documents | many | enough |
| Fits | fixed, well-understood needs, safety rules | needs that are unclear or moving |

:::why Why Agile appeared
A mistake in requirements costs little to fix on paper and a great deal after release. Waterfall finds it at the end. Agile shows working software early, so the mistake is found while it is cheap.
:::

### Scrum in one paragraph
The **product owner** keeps an ordered list of wanted features (the **product backlog**). The team picks the top items for a **sprint**, meets for a few minutes each day, and shows the result at the **sprint review**. In the **retrospective** they ask how to work better. The **Scrum Master** removes obstacles.

?? Software for a heart pacemaker has fixed legal requirements. Which process leans better, and why?
>> A plan-driven model such as waterfall or the V-model. Requirements are stable, and regulators demand full documents and proof of testing at every stage.

# Requirements | 25
- **Functional**: what it does. "A student can register for a course."
- **Non-functional**: how well it does it. "The page loads within 2 seconds for 500 users."

:::example Bad and good requirements
| Bad | Why | Better |
|---|---|---|
| "The system should be fast" | cannot be tested | "Search results appear within 2 seconds" |
| "User-friendly" | opinion | "A new user can register in under 3 minutes without help" |
| "Handle many users" | how many? | "Support 1000 users at the same time" |
A requirement is good when a tester can say yes or no.
:::

### User stories
**As a** student, **I want** to see my results on my phone, **so that** I do not have to travel to campus.

The "so that" part matters. It gives the reason and may reveal a better solution. Add **acceptance criteria**:
- Given I am signed in, when I open Results, then I see all my marks for this term.
- Given a mark has not been published, then it shows "Not released".

### Use case diagram

```diagram Use cases for a course registration system
size 600 250
group 170 10 270 225 "Registration system"
round s 80 115 "Student" b
round a 525 115 "Admin" b
box u1 305 60 "Sign in" a w=170
box u2 305 120 "Register for a course" a w=180
box u3 305 185 "Approve registration" a w=180
edge s u1 none
edge s u2 none
edge a u1 none
edge a u3 none
```

### Finding out what people need
Interviews, questionnaires, watching people work, studying present forms, and showing prototypes. Watching is powerful, because people forget to mention what they do without thinking.

?? "The system shall store passwords securely." Functional or non-functional? Improve it.
>> **Non-functional** (security). Better: "Passwords are stored only as salted hashes using a recognised password-hashing function, and never in readable form."

# Design and UML | 30
Design answers "how" before the code does. Two words judge every design:
- **Cohesion**: do the parts of one module belong together? You want it **high**.
- **Coupling**: how much do modules depend on each other? You want it **low**.

:::why
High cohesion means a change lands in one place. Low coupling means that change does not spread to others.
:::

### Which UML diagram?
| Question | Diagram |
|---|---|
| What can users do? | Use case |
| What are the classes and links? | Class |
| Who calls whom, in what order? | Sequence |
| What steps and choices are there? | Activity |
| How does one object change over time? | State |

```diagram Sequence diagram for signing in. Time runs downward
size 620 270
box u 80 25 "User" a w=100
box p 310 25 "Login page" a w=110
box d 540 25 "Database" a w=100
line 80 45 80 260 dash
line 310 45 310 260 dash
line 540 45 540 260 dash
line 80 80 306 80 arrow
text 195 70 "email, password" small
line 310 115 536 115 arrow
text 425 105 "find user by email" small
line 540 150 314 150 dash arrow
text 425 140 "stored hash" small
line 310 175 350 175
line 350 175 350 200
line 350 200 314 200 arrow
text 405 192 "compare hash" small
line 310 235 84 235 dash arrow
text 195 225 "welcome, or error" small
```

### Class relationships
| Line | Meaning | Example |
|---|---|---|
| Association | uses or knows | Student — Course |
| Aggregation (hollow diamond) | has, can live separately | Team ◇— Player |
| Composition (filled diamond) | owns, dies together | House ◆— Room |
| Inheritance (hollow triangle) | is a | Car —▷ Vehicle |

### Common architectures
- **Layered**: interface, logic, data. Simple and common.
- **Client-server**: browsers ask, servers answer.
- **MVC**: Model (data), View (screen), Controller (handles input).
- **Microservices**: many small services. Flexible for large teams, but complicated to run. Start without it.

?? An Order class also sends emails and prints PDFs. Comment on cohesion.
>> **Low cohesion**: three unrelated jobs. Move email and PDF work into their own classes so that Order deals only with orders.

# Testing | 30

```diagram The test pyramid: many small quick tests at the bottom, few slow ones on top
size 520 200
box a 260 35 "System and acceptance: few, slow" b w=250
box b 260 95 "Integration: do parts work together?" w=330
box c 260 155 "Unit: many, fast, one function each" a w=430
```

- **Black box**: test from the requirements, without seeing the code.
- **White box**: test using the code's structure, so every branch is run.

### Equivalence classes and boundaries
Rule: marks from 0 to 100 are valid, and 50 or more is a pass.

| Class | Example | Expected |
|---|---|---|
| Below 0 | −5 | error |
| 0 to 49 | 30 | fail |
| 50 to 100 | 75 | pass |
| Above 100 | 120 | error |

Boundary values: **−1, 0, 49, 50, 100, 101**.

:::why Why test the edges?
Programmers mix up `>` and `>=` all the time. That bug is invisible for 30 or 75 and only shows up at exactly 50.
:::

```py run
def result(mark):
    if mark < 0 or mark > 100:
        raise ValueError("Mark out of range")
    if mark >= 50:
        return "pass"
    return "fail"

assert result(0) == "fail"
assert result(49) == "fail"
assert result(50) == "pass"
assert result(100) == "pass"
for bad in [-1, 101]:
    try:
        result(bad)
        print("Missed error for", bad)
    except ValueError:
        print("Correctly rejected", bad)
```

### Cyclomatic complexity
Number of independent paths = **decisions + 1**. The function above has `if`, `or` and `if` = 3 decisions, so the complexity is 4. You need about that many tests to cover the paths. Above 10, think about splitting the function.

### Test-driven development
**Red**: write a failing test. **Green**: write the simplest code that passes. **Refactor**: tidy up while the tests protect you.

:::real
Testing can show that bugs are present, but not that they are absent. 100% line coverage still does not prove that the logic is right.
:::

?? A ticket is free for under 5, half price from 5 to 12, and full price from 13. List the boundary values.
>> **4, 5, 12, 13**, plus invalid ones such as −1.

# Git and teamwork | 30
Git records the history of your project, so you can go back, compare and combine work.

```diagram Your work passes through three places before it is shared
size 640 130
box w 80 60 "Working\nfolder" w=110
box s 255 60 "Staging\narea" b w=100
box l 420 60 "Local\nhistory" a w=100
cyl r 575 60 "GitHub" w=90
edge w s "git add"
edge s l "commit"
edge l r "push"
```

```sh
git init                        # start tracking a folder
git status                      # what changed?
git add app.py                  # choose what goes in the next snapshot
git commit -m "Add login check" # save the snapshot
git push                        # send it to GitHub
git pull                        # get other people's work
```

### Branches

```diagram Work on a branch, then merge it back when it is ready
size 560 160
circle a 60 50 "1"
circle b 160 50 "2"
circle c 260 120 "3" b
circle d 360 120 "4" b
circle e 460 50 "5" a
edge a b none
edge b c none
edge c d none
edge d e none
edge b e none
text 300 32 "main" small
text 310 150 "feature branch" small
```

```sh
git switch -c add-search    # make a branch and move to it
# ... edit, add, commit ...
git switch main
git merge add-search
```

:::why Why branch?
`main` should always work. On a branch you can break things freely. Teammates review the change in a **pull request** before it joins main.
:::

### Fixing a merge conflict
If two people change the same line, Git asks you to choose:
```text
<<<<<<< HEAD
price = 20
=======
price = 25
>>>>>>> add-discount
```
Edit the file so it says what is right, delete the three marker lines, then `git add` and `git commit`.

:::mistakes
- Commit messages such as "stuff". Write what the change does: "Reject negative deposits".
- Committing passwords or keys. They stay in the history even after you delete the file.
- One giant commit per week. Small commits are easier to review and undo.
:::

?? What is the difference between git commit and git push?
>> `commit` saves a snapshot on **your computer**. `push` sends your commits to the **shared server**. You can commit without internet.

# Planning and estimating | 20
### Critical path
Some tasks can overlap and others must wait. The **critical path** is the longest chain, and it fixes the shortest possible project time.

```diagram Task network with days. The longest path is A, C, D, E
size 600 190
box a 70 95 "A: design\n3 days" b w=100
box b 240 40 "B: screens\n4 days" w=100
box c 240 150 "C: database\n6 days" b w=110
box d 400 95 "D: connect\n2 days" b w=100
box e 540 95 "E: test\n3 days" b w=90
edge a b
edge a c
edge b d
edge c d
edge d e
```
A, B, D, E = 3 + 4 + 2 + 3 = 12. A, C, D, E = 3 + 6 + 2 + 3 = **14 days**. B has 2 days of **slack**: it may be late by 2 days with no effect. Any delay in C delays everything.

### Risk
Risk exposure = probability × cost. A 30% chance of losing 10 days is worth 3 days of planning. Deal with the largest numbers first.

### Why adding people can slow a project
Brooks's law: adding people to a late project makes it later. New people must be taught, and with n people there are n(n − 1)/2 possible conversations. For 5 people that is 10, and for 10 people it is 45.

?? If task B above grew to 7 days, what is the new critical path?
>> A, B, D, E = 3 + 7 + 2 + 3 = **15 days**, so B is now critical.

# Tasks
## Write user stories | Easy | 8 marks
For a campus food-ordering app, write two user stories with two acceptance criteria each, and one testable non-functional requirement.
### Solution
**Story 1.** As a student, I want to order food before class ends, so that I do not wait in a long queue.
- Given I have items in my basket, when I confirm, then I get an order number and a ready time.
- Given an item is sold out, then I cannot add it.

**Story 2.** As a cook, I want to see new orders in time order, so that I prepare them fairly.
- Given a new order arrives, then it appears at the bottom of the list within 5 seconds.
- Given I mark an order ready, then the student is notified.

**Non-functional**: "At lunch the system accepts 200 orders in 10 minutes, and confirmation takes under 3 seconds."
### Marking key
- 2 | Two stories in the as/want/so that form
- 1 | Reasons are real, not repeats of the want
- 4 | Four testable acceptance criteria
- 1 | Measurable non-functional requirement

## Test design | Medium | 10 marks
A delivery is free for orders of 500 or more. Below that it costs 40. Orders of 0 or less are rejected. Give the equivalence classes, the boundary values, and a table of six tests with expected results.
### Solution
Classes: amount ≤ 0 (invalid); 0 < amount < 500 (fee 40); amount ≥ 500 (free).
Boundaries: 0, 1, 499, 500 (assuming whole amounts).

| Test | Input | Expected |
|---|---|---|
| 1 | −20 | rejected |
| 2 | 0 | rejected |
| 3 | 1 | fee 40 |
| 4 | 250 | fee 40 |
| 5 | 499 | fee 40 |
| 6 | 500 | free |
### Marking key
- 3 | Three equivalence classes
- 2 | Boundary values around 0 and 500
- 4 | Test table with inputs and expected results (lose 1 per error)
- 1 | Both 499 and 500 are included

## Critical path | Medium | 10 marks
Tasks: A 2 days; B 5 days after A; C 3 days after A; D 4 days after C; E 2 days after B and D. Find all paths, the critical path, the project length and the slack of B.
### Solution
Paths: A, B, E = 2 + 5 + 2 = 9. A, C, D, E = 2 + 3 + 4 + 2 = **11**.
Critical path: **A, C, D, E, 11 days**.
B may start on day 2 and must finish by day 9 (when D ends). It needs 5 of those 7 days, so its slack is **2 days**.
### Marking key
- 2 | Network drawn or dependencies set out
- 2 | Both paths found
- 2 | Critical path A, C, D, E
- 1 | Length 11
- 2 | Slack of B is 2 days
- 1 | Explains the slack

## Improve a design | Hard | 9 marks
A single class `School` stores students, calculates fees, connects to the database, prints receipts and sends SMS messages. Criticise it using cohesion, coupling and the single responsibility principle, then suggest a better design.
### Solution
**Criticism.** Cohesion is low, since five unrelated jobs share a class. It has five reasons to change, which breaks single responsibility. Coupling is high: changing SMS provider means editing the class that also calculates fees, and a mistake there can break fees. It is hard to test fees without a database.

**Better.** `Student` (data), `FeeCalculator` (rules only), `StudentRepository` (database), `ReceiptPrinter`, and a `Notifier` interface with `SmsNotifier` behind it. A small `RegistrationService` coordinates them. Fees can now be tested alone, and an email notifier can be added without touching other classes.
### Marking key
- 2 | Low cohesion explained with evidence
- 2 | High coupling explained with an effect
- 1 | Single responsibility principle applied
- 3 | Sensible split into separate classes
- 1 | States a benefit, such as testing

# Quiz
Q. Which model suits requirements that keep changing?
- Waterfall
* Agile
- V-model
- None
! Short cycles let the plan be updated often.

Q. "Pages load within 2 seconds" is
- A functional requirement
* A non-functional requirement
- A user story
- A test case
! It says how well the system works, not what it does.

Q. A good design has
- High coupling, low cohesion
* Low coupling, high cohesion
- High coupling, high cohesion
- Low coupling, low cohesion
! Parts belong together inside a module and depend little on others.

Q. Which diagram shows messages between objects in time order?
- Class
* Sequence
- Use case
- State
! Time runs downward.

Q. For a valid range of 1 to 10, the boundary tests are
- 5 only
- 1 and 10
* 0, 1, 10, 11
- 2 and 9
! Test each side of both edges.

Q. git commit saves changes
* In your local history
- On GitHub
- In the staging area
- To a zip file
! Use push to send them to GitHub.

Q. A task on the critical path has slack of
* Zero
- One day
- Its own length
- Unlimited
! Any delay delays the whole project.

Q. A function with 4 decisions has a cyclomatic complexity of
- 4
* 5
- 8
- 16
! Decisions plus one.
