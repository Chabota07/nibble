/* Everything on the site that is not a course: challenges, word list, links, projects.
   You can edit this file directly. No build step is needed. */

/* ---------- sample database for the SQL lab ---------- */
window.SAMPLE_SQL = `
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, year INTEGER, programme TEXT);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL, credits INTEGER);
CREATE TABLE enrolments (student_id INTEGER REFERENCES students(id), course_id INTEGER REFERENCES courses(id), mark INTEGER, PRIMARY KEY (student_id, course_id));
INSERT INTO students VALUES (1,'Mary Banda',1,'Computer Science'),(2,'Brian Phiri',2,'Mathematics'),(3,'Ruth Mwale',1,'Computer Science'),(4,'Joseph Tembo',3,'Computer Science'),(5,'Alice Zulu',2,'Physics'),(6,'Peter Sakala',1,'Mathematics');
INSERT INTO courses VALUES (1,'Programming',15),(2,'Databases',15),(3,'Discrete Structures',10),(4,'Numerical Analysis',10);
INSERT INTO enrolments VALUES (1,1,78),(1,3,64),(2,3,82),(2,4,71),(3,1,55),(3,3,47),(4,1,91),(4,2,88),(4,4,69),(5,4,52);
`;

/* ---------- coding challenges ---------- */
window.CHALLENGES = [
  { id: 'sum-to-n', lang: 'py', level: 'Easy', title: 'Sum to n', course: 'programming', text: 'Write <code>sum_to(n)</code> that returns 1 + 2 + … + n. For n = 0 return 0.', start: 'def sum_to(n):\n    # your code here\n    return 0\n', tests: [['sum_to(5)', '15'], ['sum_to(1)', '1'], ['sum_to(0)', '0'], ['sum_to(100)', '5050']], hint: 'Start a total at 0 and loop with range(1, n + 1). Or use the formula n(n + 1)/2 with whole-number division.', sol: 'def sum_to(n):\n    total = 0\n    for i in range(1, n + 1):\n        total = total + i\n    return total\n' },
  { id: 'fizzbuzz', lang: 'py', level: 'Easy', title: 'FizzBuzz', course: 'programming', text: 'Write <code>fizzbuzz(n)</code>. Return "Fizz" if n divides by 3, "Buzz" if it divides by 5, "FizzBuzz" if both, and otherwise the number as text.', start: 'def fizzbuzz(n):\n    return ""\n', tests: [['fizzbuzz(9)', '"Fizz"'], ['fizzbuzz(20)', '"Buzz"'], ['fizzbuzz(30)', '"FizzBuzz"'], ['fizzbuzz(7)', '"7"']], hint: 'Which test must come first? If you check 3 first, 30 never reaches the test for both.', sol: 'def fizzbuzz(n):\n    if n % 15 == 0:\n        return "FizzBuzz"\n    if n % 3 == 0:\n        return "Fizz"\n    if n % 5 == 0:\n        return "Buzz"\n    return str(n)\n' },
  { id: 'palindrome', lang: 'py', level: 'Easy', title: 'Palindrome', course: 'programming', text: 'Write <code>is_palindrome(text)</code> that is True when the text reads the same backwards. Ignore spaces and capital letters.', start: 'def is_palindrome(text):\n    return False\n', tests: [['is_palindrome("Level")', 'True'], ['is_palindrome("nurses run")', 'True'], ['is_palindrome("lusaka")', 'False'], ['is_palindrome("")', 'True']], hint: 'Clean the text first with lower() and replace(" ", ""). Then compare it with its reverse.', sol: 'def is_palindrome(text):\n    clean = text.lower().replace(" ", "")\n    return clean == clean[::-1]\n' },
  { id: 'second-largest', lang: 'py', level: 'Easy', title: 'Second largest', course: 'programming', text: 'Write <code>second_largest(a)</code> that returns the second largest <em>different</em> value, or None if there is none.', start: 'def second_largest(a):\n    return None\n', tests: [['second_largest([4, 9, 2, 7])', '7'], ['second_largest([5, 5, 3])', '3'], ['second_largest([8, 8])', 'None'], ['second_largest([-1, -5])', '-5']], hint: 'set(a) removes repeats. Then sort, and check the length before you index.', sol: 'def second_largest(a):\n    values = sorted(set(a))\n    if len(values) < 2:\n        return None\n    return values[-2]\n' },
  { id: 'to-binary', lang: 'py', level: 'Medium', title: 'Decimal to binary', course: 'systems', text: 'Write <code>to_binary(n)</code> that returns the binary form of n as text. Do not use bin().', start: 'def to_binary(n):\n    return ""\n', tests: [['to_binary(45)', '"101101"'], ['to_binary(1)', '"1"'], ['to_binary(0)', '"0"'], ['to_binary(255)', '"11111111"']], hint: 'Collect n % 2, then set n = n // 2. Each new digit goes in front. Remember zero.', sol: 'def to_binary(n):\n    if n == 0:\n        return "0"\n    digits = ""\n    while n > 0:\n        digits = str(n % 2) + digits\n        n = n // 2\n    return digits\n' },
  { id: 'gcd', lang: 'py', level: 'Easy', title: 'Greatest common divisor', course: 'discrete', text: "Write <code>gcd(a, b)</code> using Euclid's algorithm.", start: 'def gcd(a, b):\n    return 1\n', tests: [['gcd(252, 105)', '21'], ['gcd(17, 5)', '1'], ['gcd(10, 0)', '10'], ['gcd(48, 18)', '6']], hint: 'While b is not 0, replace (a, b) with (b, a % b).', sol: 'def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a\n' },
  { id: 'binary-search', lang: 'py', level: 'Medium', title: 'Binary search', course: 'dsa', text: 'Write <code>search(a, x)</code> that returns the index of x in the sorted list a, or -1 if it is missing.', start: 'def search(a, x):\n    low = 0\n    high = len(a) - 1\n    # your code here\n    return -1\n', tests: [['search([1, 4, 6, 9, 12], 9)', '3'], ['search([1, 4, 6, 9, 12], 5)', '-1'], ['search([], 3)', '-1'], ['search([7], 7)', '0'], ['search([1, 4, 6, 9, 12], 1)', '0']], hint: 'Loop while low <= high. If the middle is too small, set low = mid + 1. If too large, set high = mid - 1.', sol: 'def search(a, x):\n    low = 0\n    high = len(a) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if a[mid] == x:\n            return mid\n        if a[mid] < x:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n' },
  { id: 'brackets', lang: 'py', level: 'Medium', title: 'Balanced brackets', course: 'dsa', text: 'Write <code>balanced(text)</code> that checks (), [] and {} are properly matched. Other characters are ignored.', start: 'def balanced(text):\n    stack = []\n    return True\n', tests: [['balanced("{[()]}")', 'True'], ['balanced("([)]")', 'False'], ['balanced("((")', 'False'], ['balanced("a[i] = (b)")', 'True'], ['balanced(")")', 'False']], hint: 'Push opening brackets. On a closing one, the top of the stack must be its partner. At the end the stack must be empty.', sol: 'def balanced(text):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in text:\n        if ch in "([{":\n            stack.append(ch)\n        elif ch in pairs:\n            if len(stack) == 0 or stack.pop() != pairs[ch]:\n                return False\n    return len(stack) == 0\n' },
  { id: 'insertion-sort', lang: 'py', level: 'Medium', title: 'Insertion sort', course: 'dsa', text: 'Write <code>insertion_sort(a)</code> that returns the list in increasing order without using sort() or sorted().', start: 'def insertion_sort(a):\n    return a\n', tests: [['insertion_sort([5, 2, 4, 1])', '[1, 2, 4, 5]'], ['insertion_sort([])', '[]'], ['insertion_sort([3, 3, 1])', '[1, 3, 3]'], ['insertion_sort([-2, 8, -5])', '[-5, -2, 8]']], hint: 'For each i from 1, save a[i], move larger items one place right, then drop the saved item into the gap.', sol: 'def insertion_sort(a):\n    for i in range(1, len(a)):\n        item = a[i]\n        j = i - 1\n        while j >= 0 and a[j] > item:\n            a[j + 1] = a[j]\n            j = j - 1\n        a[j + 1] = item\n    return a\n' },
  { id: 'newton-sqrt', lang: 'py', level: 'Medium', title: "Square root by Newton's method", course: 'numerical', text: 'Write <code>my_sqrt(n)</code> for n &gt; 0 using Newton\'s method, without ** 0.5 or math.sqrt. It must be correct to 6 decimal places.', start: 'def my_sqrt(n):\n    x = n\n    return x\n', tests: [['round(my_sqrt(10), 6)', '3.162278'], ['round(my_sqrt(2), 6)', '1.414214'], ['round(my_sqrt(0.25), 6)', '0.5'], ['round(my_sqrt(144), 6)', '12.0']], hint: 'Repeat x = (x + n / x) / 2 about 50 times.', sol: 'def my_sqrt(n):\n    x = n\n    for i in range(50):\n        x = (x + n / x) / 2\n    return x\n' },
  { id: 'bfs-distance', lang: 'py', level: 'Hard', title: 'Fewest steps in a graph', course: 'dsa', text: 'Write <code>steps(graph, start, goal)</code> that returns the fewest edges from start to goal, or -1. The graph is a dictionary of neighbour lists.', start: 'G = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": ["E"], "E": [], "F": []}\n\ndef steps(graph, start, goal):\n    return -1\n', tests: [['steps(G, "A", "E")', '3'], ['steps(G, "A", "A")', '0'], ['steps(G, "A", "F")', '-1'], ['steps(G, "B", "D")', '1']], hint: 'Use BFS and keep a dictionary dist. When you first see a neighbour, dist[neighbour] = dist[node] + 1.', sol: 'G = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": ["E"], "E": [], "F": []}\n\ndef steps(graph, start, goal):\n    dist = {start: 0}\n    queue = [start]\n    while len(queue) > 0:\n        node = queue.pop(0)\n        if node == goal:\n            return dist[node]\n        for n in graph[node]:\n            if n not in dist:\n                dist[n] = dist[node] + 1\n                queue.append(n)\n    return -1\n' },
  { id: 'coins', lang: 'py', level: 'Hard', title: 'Fewest coins', course: 'dsa', text: 'Write <code>fewest(coins, target)</code> that returns the fewest coins that make the target, or -1 if it cannot be done.', start: 'def fewest(coins, target):\n    return -1\n', tests: [['fewest([1, 3, 4], 6)', '2'], ['fewest([5, 10], 3)', '-1'], ['fewest([2, 5], 11)', '4'], ['fewest([1, 2], 0)', '0']], hint: 'Let best[x] be the answer for x. best[0] = 0, and best[x] = 1 + the smallest best[x - c].', sol: 'def fewest(coins, target):\n    big = target + 1\n    best = [0] + [big] * target\n    for x in range(1, target + 1):\n        for c in coins:\n            if c <= x and best[x - c] + 1 < best[x]:\n                best[x] = best[x - c] + 1\n    if best[target] == big:\n        return -1\n    return best[target]\n' },
  { id: 'stack-class', lang: 'py', level: 'Medium', title: 'Build a Stack class', course: 'oop', text: 'Write a class <code>Stack</code> with <code>push(x)</code>, <code>pop()</code>, <code>peek()</code> and <code>size()</code>. pop and peek return None when the stack is empty.', start: 'class Stack:\n    def __init__(self):\n        pass\n\n\ndef demo():\n    s = Stack()\n    s.push(1)\n    s.push(2)\n    top = s.peek()\n    first = s.pop()\n    return [top, first, s.size(), s.pop(), s.pop()]\n', tests: [['demo()', '[2, 2, 1, 1, None]'], ['Stack().size()', '0'], ['Stack().peek()', 'None']], hint: 'Keep a list in self.items. Check len(self.items) == 0 before you take anything.', sol: 'class Stack:\n    def __init__(self):\n        self.items = []\n    def push(self, x):\n        self.items.append(x)\n    def pop(self):\n        if len(self.items) == 0:\n            return None\n        return self.items.pop()\n    def peek(self):\n        if len(self.items) == 0:\n            return None\n        return self.items[-1]\n    def size(self):\n        return len(self.items)\n\n\ndef demo():\n    s = Stack()\n    s.push(1)\n    s.push(2)\n    top = s.peek()\n    first = s.pop()\n    return [top, first, s.size(), s.pop(), s.pop()]\n' },
  { id: 'caesar', lang: 'py', level: 'Medium', title: 'Caesar cipher', course: 'security', text: 'Write <code>caesar(text, k)</code> for capital letters. Shift each letter by k and wrap round after Z. Leave other characters alone.', start: 'def caesar(text, k):\n    return text\n', tests: [['caesar("HELLO", 3)', '"KHOOR"'], ['caesar("XYZ", 3)', '"ABC"'], ['caesar("KHOOR", -3)', '"HELLO"'], ['caesar("GO NOW", 1)', '"HP OPX"']], hint: 'Position = ord(ch) - 65. New position = (position + k) % 26. Then chr(new + 65).', sol: 'def caesar(text, k):\n    out = ""\n    for ch in text:\n        if "A" <= ch <= "Z":\n            out = out + chr((ord(ch) - 65 + k) % 26 + 65)\n        else:\n            out = out + ch\n    return out\n' },
  { id: 'sql-first', lang: 'sql', level: 'Easy', title: 'First-year students', course: 'databases', text: 'List the <code>name</code> of every student in year 1, in alphabetical order.', start: 'SELECT name\nFROM students\n', hint: 'Add WHERE year = 1, then ORDER BY name.', ordered: true, sol: 'SELECT name FROM students WHERE year = 1 ORDER BY name;' },
  { id: 'sql-high', lang: 'sql', level: 'Easy', title: 'Distinctions', course: 'databases', text: 'Show <code>student_id</code>, <code>course_id</code> and <code>mark</code> for marks of 75 or more, highest first.', start: 'SELECT student_id, course_id, mark\nFROM enrolments\n', hint: 'WHERE mark >= 75 and ORDER BY mark DESC.', ordered: true, sol: 'SELECT student_id, course_id, mark FROM enrolments WHERE mark >= 75 ORDER BY mark DESC;' },
  { id: 'sql-join', lang: 'sql', level: 'Medium', title: 'Names and course titles', course: 'databases', text: "Show each student's <code>name</code>, the course <code>title</code> and the <code>mark</code>, for Computer Science students only.", start: 'SELECT s.name, c.title, e.mark\nFROM students s\n', hint: 'Join enrolments on student_id, then courses on course_id, then filter by programme.', sol: "SELECT s.name, c.title, e.mark FROM students s JOIN enrolments e ON e.student_id = s.id JOIN courses c ON c.id = e.course_id WHERE s.programme = 'Computer Science';" },
  { id: 'sql-avg', lang: 'sql', level: 'Medium', title: 'Average per course', course: 'databases', text: 'For each course that has marks, show its <code>title</code> and the average mark rounded to 1 decimal place.', start: 'SELECT c.title, ROUND(AVG(e.mark), 1)\nFROM courses c\n', hint: 'Join enrolments and GROUP BY c.title.', sol: 'SELECT c.title, ROUND(AVG(e.mark), 1) FROM courses c JOIN enrolments e ON e.course_id = c.id GROUP BY c.title;' },
  { id: 'sql-none', lang: 'sql', level: 'Medium', title: 'Not enrolled', course: 'databases', text: 'Find the <code>name</code> of students who are not enrolled in any course.', start: 'SELECT s.name\nFROM students s\n', hint: 'LEFT JOIN enrolments, then keep rows where the enrolment is NULL.', sol: 'SELECT s.name FROM students s LEFT JOIN enrolments e ON e.student_id = s.id WHERE e.student_id IS NULL;' },
  { id: 'sql-top', lang: 'sql', level: 'Hard', title: 'Best in each course', course: 'databases', text: 'For each course show the <code>title</code>, the <code>name</code> of the student with the highest mark, and the <code>mark</code>.', start: 'SELECT c.title, s.name, e.mark\nFROM enrolments e\n', hint: 'Keep an enrolment only when its mark equals (SELECT MAX(mark) FROM enrolments WHERE course_id = e.course_id).', sol: 'SELECT c.title, s.name, e.mark FROM enrolments e JOIN students s ON s.id = e.student_id JOIN courses c ON c.id = e.course_id WHERE e.mark = (SELECT MAX(mark) FROM enrolments x WHERE x.course_id = e.course_id);' }
];

/* ---------- word list: [term, meaning, course id] ---------- */
window.GLOSSARY = [
  ['Abstraction', 'Showing only what matters and hiding the details behind it.', 'oop'],
  ['ACID', 'Atomicity, consistency, isolation, durability: the four promises of a database transaction.', 'databases'],
  ['Algorithm', 'A finite list of clear steps that solves a problem.', 'dsa'],
  ['ALU', 'Arithmetic logic unit: the part of the CPU that calculates and compares.', 'architecture'],
  ['API', 'A set of rules that lets one program use another.', 'web'],
  ['Array', 'Items stored side by side and reached by index in constant time.', 'dsa'],
  ['Assembly language', 'A readable form of machine code, one line per instruction.', 'architecture'],
  ['Backpropagation', 'Working backwards through a neural network to find how much each weight caused the error.', 'ai'],
  ['Base case', 'The input of a recursive function that is answered directly, without another call.', 'programming'],
  ['Big-O', 'A description of how the number of steps grows as the input grows.', 'dsa'],
  ['Binary search', 'Finding an item in sorted data by discarding half of it at each step.', 'dsa'],
  ['Cache', 'Small, fast memory that keeps recently used data close to the CPU.', 'architecture'],
  ['Class', 'A plan that describes the data and behaviour of its objects.', 'oop'],
  ['Cohesion', 'How closely the parts of one module belong together. High is good.', 'software-engineering'],
  ['Compiler', 'A program that translates source code to machine code before it runs.', 'systems'],
  ['Context switch', 'Saving the state of one process and loading that of another.', 'os'],
  ['Contrapositive', 'For "if p then q", the statement "if not q then not p". Always has the same truth value.', 'discrete'],
  ['Coupling', 'How much modules depend on each other. Low is good.', 'software-engineering'],
  ['Critical section', 'Code that uses shared data and must be run by one thread at a time.', 'os'],
  ['Deadlock', 'A group of processes each waiting for something another one holds.', 'os'],
  ['DFA', 'Deterministic finite automaton: exactly one move for each state and symbol.', 'theory'],
  ['DNS', 'The system that turns names such as example.com into IP addresses.', 'networks'],
  ['Dynamic programming', 'Solving each small version of a problem once and storing the answer.', 'dsa'],
  ['Encapsulation', 'Keeping data together with the code that protects it.', 'oop'],
  ['Encryption', 'Changing data so only someone with the key can read it.', 'security'],
  ['Entropy', 'A measure of how mixed a group is. Zero means all the same.', 'ai'],
  ['Equivalence relation', 'A relation that is reflexive, symmetric and transitive.', 'discrete'],
  ['Foreign key', 'A column that refers to the primary key of another table.', 'databases'],
  ['Functional dependency', 'A → B: knowing A fixes the value of B.', 'databases'],
  ['Gradient descent', 'Improving a model by small steps in the downhill direction of the error.', 'ai'],
  ['Halting problem', 'Deciding whether any given program stops. No program can do it for all cases.', 'theory'],
  ['Hash function', 'Turns data into a short fixed-size value, used for lookup or checking.', 'security'],
  ['Heuristic', 'An estimate or rule of thumb that guides a search.', 'ai'],
  ['HTTP', 'The request and reply rules used by the web.', 'networks'],
  ['Index (database)', 'A sorted structure that finds rows without reading the whole table.', 'databases'],
  ['Induction', 'Proof by a base case and a step from k to k + 1.', 'discrete'],
  ['Inheritance', 'Creating a class from an existing class.', 'oop'],
  ['Interpolation', 'Estimating values between known data points.', 'numerical'],
  ['Invariant', 'A fact that stays true throughout a loop or for the whole life of an object.', 'oop'],
  ['Kernel', 'The core of the operating system, running with full access to the hardware.', 'os'],
  ['Linker', 'Joins compiled files and libraries into one program.', 'systems'],
  ['Locality', 'The habit of programs to reuse recent data and data near it.', 'architecture'],
  ['Mutex', 'A lock that lets one thread at a time into a critical section.', 'os'],
  ['NAT', 'Replaces private addresses with a public one as traffic leaves a network.', 'networks'],
  ['Nibble', 'Four bits, or one hexadecimal digit.', 'systems'],
  ['Normalisation', 'Splitting tables so that each fact is stored once.', 'databases'],
  ['NP-complete', 'The hardest problems whose answers can be checked quickly. No fast solution is known.', 'theory'],
  ['Object', 'One instance made from a class.', 'oop'],
  ['Overfitting', 'Learning the noise in the training data, so new data is handled badly.', 'ai'],
  ['Overflow', 'A result too large for the bits available.', 'systems'],
  ['Page fault', 'A program uses a page that is not in memory, so the OS must load it.', 'os'],
  ['Pipeline', 'Overlapping the stages of several instructions to finish more per second.', 'architecture'],
  ['Polymorphism', 'The same call behaves correctly for different kinds of object.', 'oop'],
  ['Primary key', 'The column or columns that identify each row.', 'databases'],
  ['Process', 'A running program with its own memory.', 'os'],
  ['Proposition', 'A sentence that is either true or false.', 'discrete'],
  ['Race condition', 'A result that depends on the timing of threads.', 'os'],
  ['Recursion', 'A function that calls itself on a smaller problem.', 'programming'],
  ['Refactoring', 'Improving the structure of code without changing what it does.', 'software-engineering'],
  ['Regular expression', 'A pattern that describes a regular language.', 'theory'],
  ['Round-off error', 'Error from storing a number with limited digits.', 'numerical'],
  ['Router', 'A device that forwards packets between networks using IP addresses.', 'networks'],
  ['Salt', 'A random value added to a password before hashing.', 'security'],
  ['Scope', 'The part of a program where a name can be used.', 'programming'],
  ['Semaphore', 'A counter that controls how many threads may use a resource.', 'os'],
  ['Stack', 'A last in, first out list.', 'dsa'],
  ['Subnet', 'A part of a network defined by a prefix.', 'networks'],
  ['Thread', 'A path of execution inside a process that shares its memory.', 'os'],
  ['Thrashing', 'Spending more time swapping pages than working.', 'os'],
  ['Transaction', 'A group of database changes that happen completely or not at all.', 'databases'],
  ['Truncation error', 'Error from stopping an endless process early.', 'numerical'],
  ["Two's complement", 'The usual way of storing negative whole numbers in binary.', 'systems'],
  ['Turing machine', 'A simple model of a computer with an endless tape.', 'theory'],
  ['Unit test', 'A small automatic check of one piece of code.', 'software-engineering'],
  ['Variable', 'A name for a value in memory.', 'programming'],
  ['Virtual memory', 'Giving each process its own address space, mapped to real memory by pages.', 'os']
];

/* ---------- outside links ---------- */
window.RESOURCES = [
  { group: 'Practise coding', items: [
    ['HackerRank', 'https://www.hackerrank.com', 'Graded exercises by topic and language. A gentle start.'],
    ['Exercism', 'https://exercism.org', 'Exercises in many languages with feedback on your style.'],
    ['Codewars', 'https://www.codewars.com', 'Short puzzles with levels, and other people\'s solutions to compare.'],
    ['LeetCode', 'https://leetcode.com', 'Interview-style problems. Best after the algorithms course.'],
    ['Codeforces', 'https://codeforces.com', 'Timed contests for competitive programmers.'],
    ['Project Euler', 'https://projecteuler.net', 'Mathematical problems solved with code.']] },
  { group: 'Learn by doing', items: [
    ['freeCodeCamp', 'https://www.freecodecamp.org', 'Free web development lessons and projects in the browser.'],
    ['SQLZoo', 'https://sqlzoo.net', 'Interactive SQL lessons from simple to hard.'],
    ['VisuAlgo', 'https://visualgo.net/en', 'Animations of data structures and algorithms.'],
    ['Nand to Tetris', 'https://www.nand2tetris.org', 'Build a computer from logic gates up to a game.'],
    ['Kaggle Learn', 'https://www.kaggle.com/learn', 'Short machine learning courses with real data.'],
    ['OverTheWire', 'https://overthewire.org/wargames/', 'Legal security games. Start with Bandit.'],
    ['picoCTF', 'https://picoctf.org', 'A security competition made for students.'],
    ['Cisco Networking Academy', 'https://www.netacad.com', 'Networking courses and the Packet Tracer simulator.']] },
  { group: 'Books to read online', items: [
    ['Think Python', 'https://greenteapress.com/wp/think-python-3rd-edition/', 'Programming from the beginning. Free to read online.'],
    ['Open Data Structures', 'https://opendatastructures.org', 'Data structures with full analysis. Free.'],
    ['Discrete Mathematics: An Open Introduction', 'https://discrete.openmathbooks.org/dmoi3.html', 'Logic, counting and graphs with exercises. Free.'],
    ['Dive into Systems', 'https://diveintosystems.org', 'C, assembly, memory and parallelism. Free to read online.'],
    ['Operating Systems: Three Easy Pieces', 'https://pages.cs.wisc.edu/~remzi/OSTEP/', 'A clear and friendly operating systems book. Free.'],
    ['Computer Networks: A Systems Approach', 'https://book.systemsapproach.org', 'A full university networks textbook.'],
    ['Pro Git', 'https://git-scm.com/book', 'Everything about Git.']] },
  { group: 'Courses and reference', items: [
    ['MIT OpenCourseWare', 'https://ocw.mit.edu', 'Lecture notes, assignments and exams from MIT.'],
    ['CS50', 'https://cs50.harvard.edu/x/', "Harvard's introduction to computer science."],
    ['MDN Web Docs', 'https://developer.mozilla.org', 'The reference for HTML, CSS and JavaScript.'],
    ['Python documentation', 'https://docs.python.org/3/', 'The official tutorial and library reference.'],
    ['cppreference', 'https://en.cppreference.com', 'The reference for C++.'],
    ['Compiler Explorer', 'https://godbolt.org', 'Run C++ online and see the assembly it becomes.']] }
];

/* ---------- roadmap, projects, careers ---------- */
window.ROADMAP = [
  { title: 'Foundations', ids: ['programming', 'systems', 'discrete'], text: 'Write code every day, even for 20 minutes. Everything later depends on these three.' },
  { title: 'Core skills', ids: ['oop', 'dsa', 'architecture', 'databases', 'numerical', 'web'], text: 'Learn to choose structures, model data and measure cost. Start a small project of your own here.' },
  { title: 'How things really work', ids: ['os', 'networks', 'software-engineering', 'theory'], text: 'Move from writing programs to understanding the systems under them and the teams around them.' },
  { title: 'Specialise', ids: ['ai', 'security'], text: 'Go deeper in what you enjoy, and use it in your final project.' }
];
window.PROJECTS = [
  { title: 'Marks calculator', level: 'Easy', uses: 'programming', steps: ['Read names and marks until the user types "stop"', 'Show the average, highest and lowest', 'Save to a file and load it again', 'Reject marks outside 0 to 100'] },
  { title: 'Number guessing game', level: 'Easy', uses: 'programming', steps: ['Pick a random number from 1 to 100', 'Say higher or lower after each guess', 'Count guesses', 'Then swap roles: let the computer guess yours with binary search'] },
  { title: 'Library system', level: 'Medium', uses: 'databases', steps: ['Draw the ER diagram', 'Create the tables in SQLite', 'Write functions to borrow and return', 'Report overdue books with one query'] },
  { title: 'Budget tracker web page', level: 'Medium', uses: 'web', steps: ['Form to add income and spending', 'Show a running balance', 'Keep the data in localStorage', 'Add a simple bar chart drawn with divs'] },
  { title: 'Route finder for your town', level: 'Medium', uses: 'dsa', steps: ['List ten places and the distances between them', 'Store them as a weighted graph', "Write Dijkstra's algorithm", 'Print the route, not only the distance'] },
  { title: 'Simple shell', level: 'Hard', uses: 'os', steps: ['Read a command line and split it', 'Start the program and wait for it', 'Add cd and exit', 'Add output to a file with >'] },
  { title: 'Chat over a network', level: 'Hard', uses: 'networks', steps: ['One server, one client over TCP', 'Several clients, one thread each', 'Protect the client list with a lock', 'Handle people who disconnect suddenly'] },
  { title: 'Spam detector', level: 'Hard', uses: 'ai', steps: ['Collect labelled messages', 'Count words in each class', "Use Bayes' rule to score a message", 'Report precision and recall on messages it has not seen'] }
];
window.CAREERS = [
  ['Software developer', 'Builds and maintains programs', ['programming', 'oop', 'dsa', 'software-engineering']],
  ['Web developer', 'Builds sites and web applications', ['web', 'databases', 'software-engineering']],
  ['Database administrator', 'Keeps data correct, fast and safe', ['databases', 'os', 'security']],
  ['Network engineer', 'Designs and runs networks', ['networks', 'os', 'security']],
  ['Security analyst', 'Finds weaknesses and responds to attacks', ['security', 'networks', 'os']],
  ['Data scientist', 'Finds answers in data and builds models', ['ai', 'numerical', 'databases', 'discrete']],
  ['Embedded or systems engineer', 'Writes code close to the hardware', ['architecture', 'systems', 'os']],
  ['Game or graphics developer', 'Builds real-time interactive programs', ['oop', 'dsa', 'numerical', 'architecture']]
];
