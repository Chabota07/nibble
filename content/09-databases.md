---
id: databases
title: Databases and Information Management
order: 9
level: Year 2
area: Data
summary: Store information without losing or repeating it. Entity-relationship design, SQL from first query to joins and grouping, normalisation, transactions and indexing.
outcomes: Draw an ER diagram from a story; Write SQL with joins, grouping and subqueries; Normalise a table to 3NF; Explain ACID; Choose good indexes
prereq: programming
---
# Why databases? | 20
Imagine a university keeping student details in spreadsheets. The exams office, the library and the accounts office each have a copy. A student changes phone number, and two copies are now wrong.

A **database management system** (DBMS) solves this and more:
- **One copy** of each fact, so nothing disagrees.
- **Many users** at once without damage.
- **Rules** enforced by the system (a mark cannot be 150).
- **Recovery** after a crash.
- **Questions** in a simple language, SQL.

### The relational model
Data lives in **tables** (relations). Each **row** is one thing, and each **column** is one fact about it.

```diagram Two tables linked by a foreign key
size 640 230
text 180 20 "students" bold
cells 20 35 "id|name|programme_id" w=106 h=30 on=0
cells 20 65 "1|Mary|10" w=106 h=30
cells 20 95 "2|Brian|20" w=106 h=30
cells 20 125 "3|Ruth|10" w=106 h=30
text 530 20 "programmes" bold
cells 430 35 "id|title" w=100 h=30 on=0
cells 430 65 "10|Comp Sci" w=100 h=30
cells 430 95 "20|Maths" w=100 h=30
line 340 80 428 80 arrow b
line 340 110 428 110 arrow b
line 340 140 428 88 arrow b
text 345 185 "programme_id is a foreign key: it must match\nan id that exists in programmes" small
```

| Term | Meaning |
|---|---|
| Primary key | the column (or columns) that identifies each row; unique and never empty |
| Foreign key | a column that refers to the primary key of another table |
| Candidate key | any column set that *could* be the primary key |
| Composite key | a key made of two or more columns |
| NULL | "unknown or not applicable", not zero and not an empty string |

:::why Why not use the name as the key?
Two students can have the same name, and names change. A key must be unique and stable. That is why institutions give everyone a number.
:::

?? What should happen if you try to delete the Comp Sci programme while Mary and Ruth belong to it?
>> The DBMS refuses, because their foreign keys would point at nothing. This protection is called **referential integrity**.

# Entity-relationship design | 30
Draw the design before you create a table. Mistakes on paper cost nothing.

- **Entity**: a thing you store facts about (Student).
- **Attribute**: a fact (name).
- **Relationship**: how entities are linked (a student *takes* a course).
- **Cardinality**: how many on each side: 1:1, 1:N or M:N.

```diagram ER diagram: a lecturer teaches many courses, and students take many courses
size 640 190
box l 80 60 "Lecturer" a w=110
diamond t 220 60 "teaches"
box c 370 60 "Course" a w=100
diamond k 500 130 "takes"
box s 370 150 "Student" a w=100
edge l t "1" none
edge t c "N" none
edge c k "N" none
edge k s "M" none
```

### Turning a diagram into tables
| Relationship | Rule |
|---|---|
| 1:N | put the "one" side's key into the "many" side's table |
| M:N | make a **new table** holding both keys |
| 1:1 | put either key in the other table |

:::why Why M:N needs a third table
A student takes many courses, so one `course_id` column in students is not enough. A course has many students, so the reverse fails too. A linking table stores one row per pair, and it is also the natural home for facts about the pair, such as the mark.
:::

```sql
CREATE TABLE enrolments (
    student_id INTEGER REFERENCES students(id),
    course_id  INTEGER REFERENCES courses(id),
    mark       INTEGER CHECK (mark BETWEEN 0 AND 100),
    PRIMARY KEY (student_id, course_id)
);
```
The composite primary key stops a student from enrolling in the same course twice.

:::example From story to design
"A clinic has doctors. Each patient registers with one doctor. Patients book visits, and each visit has a date and a fee."
Nouns that have facts: Doctor, Patient, Visit. Doctor 1:N Patient. Patient 1:N Visit. Tables: doctors(**id**, name), patients(**id**, name, *doctor_id*), visits(**id**, *patient_id*, date, fee).
:::

?? A book can have several authors and an author can write several books. Which tables do you need?
>> Three: books, authors, and **book_authors**(book_id, author_id) with both columns as the primary key.

# SQL queries | 35
SQL says **what** you want. The DBMS decides how to get it. Every example here can be run on the site's sample college database.

```sql run
SELECT name, year
FROM students
WHERE year >= 2
ORDER BY name;
```

### Joins
A join combines rows from two tables where a condition matches.

```sql run
SELECT s.name, c.title, e.mark
FROM students s
JOIN enrolments e ON e.student_id = s.id
JOIN courses c    ON c.id = e.course_id
WHERE e.mark >= 70
ORDER BY e.mark DESC;
```

| Join | Keeps |
|---|---|
| INNER JOIN | only rows that match on both sides |
| LEFT JOIN | every row on the left, with NULL where nothing matches |

```sql run
-- students who have not enrolled in anything
SELECT s.name
FROM students s
LEFT JOIN enrolments e ON e.student_id = s.id
WHERE e.student_id IS NULL;
```

### Grouping
```sql run
SELECT c.title, COUNT(*) AS students, ROUND(AVG(e.mark), 1) AS average
FROM courses c
JOIN enrolments e ON e.course_id = c.id
GROUP BY c.title
HAVING COUNT(*) >= 2
ORDER BY average DESC;
```

:::why WHERE and HAVING
WHERE filters **rows** before they are grouped. HAVING filters **groups** after they are formed. You cannot write `WHERE COUNT(*) >= 2`, because no group exists yet at that moment.
:::

### The real order of execution
FROM and JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.
This explains many puzzles, such as why some systems do not let WHERE use a name you invented in SELECT.

### Subqueries
```sql run
SELECT name FROM students
WHERE id IN (SELECT student_id FROM enrolments
             WHERE mark > (SELECT AVG(mark) FROM enrolments));
```

:::mistakes
- `WHERE mark = NULL` never matches. Use `IS NULL`.
- Joining without an ON condition: 6 students × 10 rows gives 60 meaningless rows.
- `UPDATE students SET year = 2;` without WHERE changes **everyone**.
:::

?? You want every course and its number of students, including courses with none. Which join, and what do you count?
>> LEFT JOIN from courses to enrolments, and `COUNT(e.student_id)`. `COUNT(*)` would count the empty row as 1. `COUNT(column)` ignores NULL.

# Normalisation | 35
Normalisation removes repeated facts. Repetition causes three problems, called **anomalies**.

| order_id | customer | phone | product | price | qty |
|---|---|---|---|---|---|
| 1 | Zindaba | 0970001 | Pen | 5 | 10 |
| 1 | Zindaba | 0970001 | Book | 40 | 2 |
| 2 | Lweendo | 0960002 | Pen | 5 | 4 |

- **Update**: Zindaba's phone is in two rows. Change one and they disagree.
- **Insert**: you cannot add a new product until somebody orders it.
- **Delete**: remove order 2 and Lweendo's phone number is gone.

### Functional dependency
A → B means "if you know A, there is only one possible B". Here order_id → customer, customer → phone, product → price, and (order_id, product) → qty.

### The normal forms

| Form | Rule | In plain words |
|---|---|---|
| 1NF | one value per cell | no lists inside a cell |
| 2NF | 1NF and no partial dependency | facts depend on the **whole** key |
| 3NF | 2NF and no transitive dependency | facts depend on **nothing but** the key |
| BCNF | every determinant is a candidate key | a stricter 3NF |

:::tip A sentence to remember
Every non-key fact must depend on "the key, the whole key, and nothing but the key".
:::

:::example Normalising the order table
The key is (order_id, product). It is already in 1NF.

**2NF**: customer and phone depend only on order_id. Price depends only on product. These are partial dependencies, so split:
- orders(**order_id**, customer, phone)
- products(**product**, price)
- order_items(**order_id, product**, qty)

**3NF**: in orders, order_id → customer → phone. Phone depends on customer, not directly on the key. Split again:
- orders(**order_id**, customer)
- customers(**customer**, phone)

Now each fact is stored once. The phone number is in one place, a product can exist without an order, and deleting an order loses no customer.
:::

:::why Is normal always better?
Normalised data needs joins when reading. Reporting systems sometimes repeat data on purpose (**denormalise**) for speed. Do it only after measuring, and know what you are giving up.
:::

?? Table marks(student_id, course_id, course_title, mark) with key (student_id, course_id). Which normal form does it break?
>> **2NF**. `course_title` depends only on `course_id`, a part of the key. Move it to courses(course_id, course_title).

# Transactions and indexes | 30
### Transactions
Moving 100 from account A to B takes two updates. If the power fails between them, money disappears. A **transaction** makes them one unit.

```sql
BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- or ROLLBACK to cancel both
```

| Letter | Property | Meaning | Achieved by |
|---|---|---|---|
| A | Atomicity | all or nothing | log, rollback |
| C | Consistency | rules hold before and after | constraints |
| I | Isolation | transactions do not see each other half done | locks, versions |
| D | Durability | once committed, it survives a crash | log on disk |

### Problems when users overlap
- **Lost update**: two people read 100 and each adds 10. The result is 110, not 120.
- **Dirty read**: you read a change that is later cancelled.
- **Non-repeatable read**: you read the same row twice and get different answers.
- **Phantom**: a repeated query finds new rows.

**Two-phase locking**: first only take locks, then only release them. This guarantees a correct result but can cause deadlock.

### Indexes
Without an index, finding one student in a million means reading up to a million rows. An index is a sorted structure, usually a **B+ tree**, that finds the row in a few steps, like the index of a book.

```diagram A B+ tree index: every search takes the same few steps
size 620 180
cells 250 15 "30|60" w=56 h=34 on=0,1 id=r
cells 50 105 "10|20" w=52 h=34 id=a
cells 258 105 "30|40" w=52 h=34 id=b
cells 466 105 "60|75" w=52 h=34 id=c
line 252 50 105 103 arrow
line 306 50 306 103 arrow
line 360 50 512 103 arrow
line 156 122 254 122 dash arrow
line 364 122 462 122 dash arrow
text 310 162 "leaves are linked, so ranges such as 20 to 60 are quick" small
```

```sql
CREATE INDEX idx_students_name ON students(name);
```

Index the columns you search or join on often. Do **not** index everything: each index takes space and slows every INSERT, UPDATE and DELETE, because the index has to be updated too.

:::real SQL injection
Never glue user text into SQL. If a login builds `"... WHERE name = '" + name + "'"`, a visitor can type text that changes the query itself. Use **parameters**: `execute("... WHERE name = ?", [name])`. The database then treats the input as data only.
:::

?? Why does an index on gender help very little?
>> It has very few different values, so each one matches a large part of the table. Reading half the table through an index is slower than reading it straight through.

# Tasks
## Write the queries | Easy | 8 marks
Using students(id, name, year, programme), courses(id, title, credits) and enrolments(student_id, course_id, mark), write SQL to (a) list the names of year 1 students alphabetically, (b) find the highest mark in course 1, (c) list each student's name with their number of courses.
### Solution
```sql run
SELECT name FROM students WHERE year = 1 ORDER BY name;
SELECT MAX(mark) FROM enrolments WHERE course_id = 1;
SELECT s.name, COUNT(e.course_id) AS courses
FROM students s
LEFT JOIN enrolments e ON e.student_id = s.id
GROUP BY s.id, s.name;
```
In (c) the LEFT JOIN keeps students with no courses, and we group by id because two students could share a name.
### Marking key
- 1 | (a) correct filter
- 1 | (a) ORDER BY
- 1 | (b) MAX(mark)
- 1 | (b) correct filter
- 2 | (c) join on the right columns
- 1 | (c) GROUP BY
- 1 | (c) LEFT JOIN or a comment on students without courses

## Design a library | Medium | 14 marks
A library has members and books. A book may have several copies. A member borrows copies, and each loan has a loan date, a due date and a return date. Give the entities, relationships with cardinalities, and the tables with primary and foreign keys.
### Solution
Book and copy must be separate: the title belongs to the book, but a member borrows one physical copy.

- Book 1:N Copy
- Member 1:N Loan, and Copy 1:N Loan. (Member and Copy are M:N over time, and Loan is the linking table.)

Tables (**primary key**, *foreign key*):
- books(**isbn**, title, author, year)
- copies(**copy_id**, *isbn*, shelf)
- members(**member_id**, name, phone)
- loans(**loan_id**, *copy_id*, *member_id*, loan_date, due_date, return_date)

`return_date` is NULL while the copy is out, so current loans are found with `WHERE return_date IS NULL`.
### Marking key
- 2 | Entities Book, Copy, Member and Loan
- 2 | Separates book from copy, with a reason
- 2 | Book to Copy is 1:N
- 2 | Loan resolves the M:N between Member and Copy
- 2 | Primary keys chosen well
- 3 | Foreign keys correct
- 1 | Handles books not yet returned

## Normalise to 3NF | Hard | 14 marks
R(staff_id, staff_name, dept_id, dept_name, project_id, project_title, hours). One staff member belongs to one department and works on many projects. (a) List the functional dependencies. (b) Give the key. (c) Normalise to 3NF, explaining each step.
### Solution
(a) staff_id → staff_name, dept_id. dept_id → dept_name. project_id → project_title. (staff_id, project_id) → hours.

(b) **(staff_id, project_id)**.

(c) **1NF**: single values, satisfied.

**2NF**: staff_name, dept_id and dept_name depend on staff_id only, and project_title on project_id only. Split:
- staff(**staff_id**, staff_name, dept_id, dept_name)
- projects(**project_id**, project_title)
- works_on(**staff_id, project_id**, hours)

**3NF**: staff_id → dept_id → dept_name is transitive. Split:
- staff(**staff_id**, staff_name, *dept_id*)
- departments(**dept_id**, dept_name)

Final: staff, departments, projects, works_on.
### Marking key
- 4 | Four functional dependencies, 1 mark each
- 2 | Composite key identified
- 1 | 1NF confirmed
- 3 | Partial dependencies found and removed
- 2 | Transitive dependency found and removed
- 2 | Final tables with keys marked

## Explain ACID | Medium | 8 marks
Explain each ACID property using a mobile-money transfer of K200.
### Solution
- **Atomicity**: either the sender loses K200 *and* the receiver gains K200, or neither happens.
- **Consistency**: rules such as "no negative balance" hold before and after. The total money is unchanged.
- **Isolation**: someone else's transfer at the same moment cannot see the time when K200 has left one account but not reached the other.
- **Durability**: once you get the confirmation, a power cut cannot undo it.
### Marking key
- 1 | Atomicity defined
- 1 | Atomicity applied to the transfer
- 1 | Consistency defined
- 1 | Consistency applied
- 1 | Isolation defined
- 1 | Isolation applied
- 1 | Durability defined
- 1 | Durability applied

# Quiz
Q. A foreign key
- Must be unique
* Refers to a primary key in another table
- Is always a number
- Encrypts data
! It links rows and must match a value that exists.

Q. An M:N relationship is stored using
- Two foreign keys in one of the tables
* A separate linking table
- A longer primary key
- A NULL value
! One row for each pair.

Q. Which clause filters groups?
- WHERE
* HAVING
- ORDER BY
- SELECT
! WHERE works on rows before the grouping.

Q. A LEFT JOIN keeps
- Only matching rows
* All rows of the left table
- All rows of the right table
- No NULLs
! Missing matches appear as NULL.

Q. A non-key column depends on part of a composite key. This breaks
- 1NF
* 2NF
- 3NF only
- Nothing
! It is a partial dependency.

Q. "All or nothing" describes
* Atomicity
- Consistency
- Isolation
- Durability
! The transaction is one indivisible unit.

Q. The correct test for a missing mark is
- mark = NULL
- mark = 0
* mark IS NULL
- mark = ''
! NULL is unknown, so comparing it with = is never true.

Q. A cost of having many indexes is
- Slower SELECT
* Slower INSERT and UPDATE
- Lost data
- Weaker security
! Each index must be kept up to date.
