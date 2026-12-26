SQL
| Need | Write |
|---|---|
| All rows | `SELECT * FROM students;` |
| Filter | `SELECT name FROM students WHERE year = 2;` |
| Pattern | `WHERE name LIKE 'M%'` |
| Range | `WHERE mark BETWEEN 50 AND 74` |
| One of several | `WHERE year IN (1, 3)` |
| Missing value | `WHERE mark IS NULL` |
| Sort | `ORDER BY mark DESC, name` |
| First few | `LIMIT 5` |
| No repeats | `SELECT DISTINCT programme FROM students;` |
| Join | `FROM a JOIN b ON b.a_id = a.id` |
| Keep unmatched | `FROM a LEFT JOIN b ON b.a_id = a.id` |
| Group | `SELECT year, COUNT(*) FROM students GROUP BY year;` |
| Filter groups | `HAVING COUNT(*) > 1` |
| Insert | `INSERT INTO courses (title, credits) VALUES ('Logic', 10);` |
| Update | `UPDATE students SET year = 3 WHERE id = 4;` |
| Delete | `DELETE FROM students WHERE id = 4;` |
| Create | `CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT NOT NULL);` |
| Transaction | `BEGIN TRANSACTION; … COMMIT;` |
### Order of execution
FROM and JOIN, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.
### Normal forms
| Form | Rule |
|---|---|
| 1NF | one value per cell |
| 2NF | 1NF, and every fact depends on the whole key |
| 3NF | 2NF, and no fact depends on another non-key fact |
| BCNF | every determinant is a candidate key |
