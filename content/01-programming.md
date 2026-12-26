---
id: programming
title: Computer Programming
order: 1
level: Year 1
area: Programming
summary: Learn to turn a problem into working code, from variables and loops to functions, recursion and files. Examples are in Python, with C++ beside them where the difference matters.
outcomes: Trace a program by hand and predict its output; Choose the right loop or decision for a problem; Break a problem into functions; Write a correct recursive function; Find and fix the three kinds of error
prereq:
---
# Variables, types and expressions | 25
A program is a list of instructions that changes **state**. State just means "what the computer currently remembers". A **variable** is a name for one piece of that memory.

```diagram What "age = 19" does: the name points at a value stored in memory
size 560 130
box n 80 65 "age" b
box v 270 65 "19" a w=70
edge n v "refers to"
group 200 15 340 100 "Memory"
box o 440 65 "\"Mutinta\"" w=110
```

### The four basic types

| Type | Holds | Python example | C++ example |
|---|---|---|---|
| Integer | whole numbers | `count = 7` | `int count = 7;` |
| Float | numbers with a decimal part | `price = 12.5` | `double price = 12.5;` |
| String | text | `name = "Bupe"` | `string name = "Bupe";` |
| Boolean | true or false | `passed = True` | `bool passed = true;` |

:::why Why types exist
Memory only holds bits. The bits `01000001` could mean the number 65 or the letter A. The type tells the computer which meaning to use, and which operations are allowed. That is why `"5" + "5"` gives `"55"` (joining text) while `5 + 5` gives `10` (adding numbers).
:::

C++ fixes the type when you declare the variable. Python works the type out from the value while the program runs. C++ therefore catches many mistakes before the program starts, and Python lets you write code faster.

### Assignment is not equality
In maths, `x = x + 1` is impossible. In code, `=` means "work out the right side, then store it in the name on the left". The right side always happens **first**.

```py run
x = 5
x = x + 1      # right side: 5 + 1 = 6, then store 6 in x
print(x)

print(17 / 5)   # normal division
print(17 // 5)  # whole-number division: how many 5s fit?
print(17 % 5)   # remainder: what is left over?
```

:::example Splitting seconds into minutes and seconds
**Problem.** Turn 200 seconds into minutes and seconds.
**Think.** How many full groups of 60 fit in 200? That is whole-number division: 200 // 60 = 3. What is left over? 200 % 60 = 20, because 200 − 3 × 60 = 20.
**Answer.** 3 minutes 20 seconds. The pair `//` and `%` appears whenever you split something into groups: change for a shopper, digits of a number, rows and columns.
:::

:::mistakes
- Reading input and forgetting it is text. `input()` always gives a string, so write `int(input())` when you need a number.
- In C++, `17 / 5` gives `3`, not `3.4`, because both numbers are integers. Write `17.0 / 5` to keep the decimal part.
- Using a variable before giving it a value.
:::

?? What is printed by: a = 3, b = a, a = 10, print(b)?
>> **3.** `b = a` copies the value that `a` had at that moment. Changing `a` later does not touch `b`.

# Making decisions | 20
Programs become useful when they can choose. An `if` statement runs a block only when a condition is true.

```diagram Flowchart for grading a mark. Only the first true branch runs
size 640 250
round s 70 45 "Start"
diamond c1 210 45 "mark >= 75?"
diamond c2 210 135 "mark >= 50?"
box d 420 45 "Distinction" a
box p 420 135 "Pass" a
box f 210 218 "Fail" b
round e 570 135 "End"
edge s c1
edge c1 d "yes"
edge c1 c2 "no"
edge c2 p "yes"
edge c2 f "no"
edge d e
edge p e
edge f e
```

```py run
mark = 68
if mark >= 75:
    print("Distinction")
elif mark >= 50:
    print("Pass")
else:
    print("Fail")
```

:::why Why the order of tests matters
Python checks from the top and stops at the first true test. When we reach `elif mark >= 50`, we already know the mark is below 75, so there is no need to write `mark >= 50 and mark < 75`. If you swapped the two tests, a mark of 90 would print "Pass", because 90 >= 50 is true and the search stops there.
:::

### Combining conditions
- `A and B` is true only when both are true.
- `A or B` is true when at least one is true.
- `not A` flips the answer.

Python and C++ both **short-circuit**: in `A and B`, if A is false, B is never looked at. This lets you write a safe test such as `n != 0 and total / n > 50`, which never divides by zero.

:::mistakes
- `if x = 5` uses assignment. Comparison is `==`. C++ will accept the wrong one silently, which makes it a famous bug.
- `if x == 1 or 2` is always true. It means `(x == 1) or (2)`, and 2 counts as true. Write `x == 1 or x == 2`.
- Testing decimals with `==`. `0.1 + 0.2 == 0.3` is False because of rounding. Test `abs(a - b) < 0.000001`.
:::

?? A year is a leap year if it divides by 4, except centuries, unless they divide by 400. Write the condition.
>> `(year % 4 == 0 and year % 100 != 0) or year % 400 == 0`
>> Check it: 2024 passes the first part. 1900 fails both parts. 2000 passes the second part.

# Loops | 30
A loop repeats a block. The choice is simple:
- Use **for** when you know how many times, or you are walking through a collection.
- Use **while** when you repeat until something happens.

```py run
# for: we know the count
for i in range(1, 4):
    print("Lap", i)

# while: we do not know how many halvings are needed
n = 40
steps = 0
while n > 1:
    n = n // 2
    steps = steps + 1
print("Halved", steps, "times")
```

### Trace tables
A trace table is the most valuable exam skill in programming. You pretend to be the computer and write down every variable after every pass.

:::example Tracing the halving loop
Start with n = 40, steps = 0.

| Test n > 1 | n becomes | steps becomes |
|---|---|---|
| 40 > 1, true | 20 | 1 |
| 20 > 1, true | 10 | 2 |
| 10 > 1, true | 5 | 3 |
| 5 > 1, true | 2 | 4 |
| 2 > 1, true | 1 | 5 |
| 1 > 1, false | loop ends | 5 |

The program prints `Halved 5 times`. Notice 5 // 2 = 2, not 2.5.
:::

### The three parts of every correct loop
1. **Set up**: give variables a starting value (`total = 0`).
2. **Condition**: when should it continue?
3. **Progress**: something must change so the condition eventually becomes false.

If part 3 is missing you get an infinite loop.

### Nested loops
A loop inside a loop. The inner loop runs completely for each single step of the outer loop, so 3 rows × 4 columns gives 12 runs.

```py run
for row in range(1, 4):
    line = ""
    for col in range(1, 5):
        line = line + str(row * col) + "\t"
    print(line)
```

:::mistakes
- **Off by one.** `range(1, 5)` gives 1, 2, 3, 4. The end is not included.
- Setting `total = 0` inside the loop, which wipes your progress on every pass.
- Changing a list while looping over it, which skips items.
:::

?? How many times does the inner statement run in: for i in range(n): for j in range(i): ... with n = 4?
>> j runs 0 times when i = 0, then 1, 2 and 3 times. Total 0 + 1 + 2 + 3 = **6**. In general it is n(n − 1)/2.

# Functions and scope | 25
A **function** is a named block of code that takes inputs (parameters), does one job, and gives back an output (the return value).

```diagram A function is a machine: values go in, one result comes out
size 600 110
plain i 70 55 "length = 5\nwidth = 3" w=110 h=50
box f 300 55 "area(length, width)\nreturn length * width" a
plain o 530 55 "15" w=50
edge i f "arguments"
edge f o "return"
```

```py run
def area(length, width):
    return length * width

def fence_cost(length, width, price_per_metre):
    perimeter = 2 * (length + width)
    return perimeter * price_per_metre

print(area(5, 3))
print(fence_cost(5, 3, 40))
```

:::why Why we bother with functions
- **Reuse.** Fix a bug once and every caller gets the fix.
- **Naming.** `fence_cost(5, 3, 40)` explains itself. A page of arithmetic does not.
- **Testing.** You can check one small piece alone.
- **Thinking.** You solve a big problem by pretending the small functions already exist, then writing them.
:::

### Return is not print
`print` shows something to a human. `return` hands a value back to the code that called the function. A function that only prints cannot be used inside a bigger calculation.

### Scope
Variables made inside a function are **local**. They are created when the function is called and destroyed when it returns. Two functions can both use a variable named `total` without disturbing each other.

### Passing values and passing references

```py run
def add_bonus(mark):
    mark = mark + 5          # changes the local name only

def add_name(names):
    names.append("Thandiwe") # changes the shared list

m = 60
group = ["Kondwani"]
add_bonus(m)
add_name(group)
print(m)
print(group)
```

The number did not change but the list did. Both names in the list case refer to the *same list*, so a change made through one is visible through the other. In C++ you choose: `int mark` copies, `int& mark` shares.

:::mistakes
- Forgetting `return`. In Python the function then gives back `None`.
- Writing code after `return`. It never runs.
- Using global variables to pass information, which makes bugs hard to locate.
:::

?? What does this print? def f(x): x = x * 2 ... then a = 4, f(a), print(a)
>> **4.** `x` is local. Doubling it does not change `a`, and nothing was returned or stored.

# Lists, strings and dictionaries | 30
One variable per value is hopeless for 200 students. Collections hold many values under one name.

```diagram A list stores items side by side. Counting starts at 0
size 560 110
cells 120 30 "62|48|91|75|55" w=64 h=40 labels="0|1|2|3|4" on=2
text 60 50 "marks" bold
text 330 104 "marks[2] is 91" small
```

:::why Why counting starts at zero
The index is a **distance from the start**, not a position. If the list begins at memory address 1000 and each item takes 4 bytes, item *i* is at 1000 + 4 × *i*. The first item is at distance zero.
:::

```py run
marks = [62, 48, 91, 75, 55]
print(marks[0], marks[-1], len(marks))
print(marks[1:3])          # slice: index 1 up to, not including, 3

total = 0
highest = marks[0]
for m in marks:
    total = total + m
    if m > highest:
        highest = m
print("Average", total / len(marks))
print("Highest", highest)
```

Start `highest` at the first item, not at 0. If every value were negative, 0 would be a wrong answer.

### Strings
Strings behave like lists of characters, but they cannot be changed in place. `word.upper()` builds a new string.

### Dictionaries
A dictionary looks things up by **key** instead of position, like finding a contact by name.

```py run
word = "banana"
count = {}
for ch in word:
    if ch in count:
        count[ch] = count[ch] + 1
    else:
        count[ch] = 1
print(count["a"], count["b"], count["n"])
```

| Use a | When |
|---|---|
| List | order matters, or you walk through everything |
| Dictionary | you look items up by a name or ID |
| Set | you only care whether something is present, no duplicates |
| Tuple | a fixed group such as (x, y) that should not change |

?? Why does marks[5] crash for a list of 5 items?
>> Valid indexes are 0 to 4. The last index is always `len(marks) - 1`. Python reports an IndexError. C++ may silently read whatever is in the next piece of memory, which is far more dangerous.

# Recursion | 30
A function is **recursive** when it calls itself. Every correct recursion has two parts:
1. A **base case**: an input so small that the answer is known immediately.
2. A **recursive case**: solve the problem using the answer to a *smaller* version of it.

The factorial n! = n × (n − 1) × … × 1 can be described as "n times the factorial of n − 1". That sentence is already the program.

```py run
def factorial(n):
    if n == 0:              # base case
        return 1
    return n * factorial(n - 1)

print(factorial(4))
```

```diagram Calls pile up on the stack, then answers return in reverse order
size 640 270
box a 160 35 "factorial(4)"
box b 160 90 "factorial(3)"
box c 160 145 "factorial(2)"
box d 160 200 "factorial(1)"
box e 160 250 "factorial(0)" b
edge a b
edge b c
edge c d
edge d e
plain r0 450 250 "returns 1" b w=150 h=32
plain r1 450 200 "1 × 1 = 1" w=150
plain r2 450 145 "2 × 1 = 2" w=150
plain r3 450 90 "3 × 2 = 6" w=150
plain r4 450 35 "4 × 6 = 24" w=150
edge e r0 dash
edge r0 r1
edge r1 r2
edge r2 r3
edge r3 r4
```

:::why Why recursion does not go on forever
Each call gets its own copy of `n` on the **call stack**. The value drops by 1 each time, so it must reach 0. If you forget the base case, the calls never stop and memory for the stack runs out. That error is called a **stack overflow**.
:::

### Leap of faith
Do not try to follow every call in your head. Assume `factorial(n - 1)` is right, then ask only: "given that answer, how do I finish?" If the base case is right and each step is right, the whole thing is right. This is mathematical induction wearing different clothes.

:::example Sum of digits
**Problem.** Add the digits of 427.
**Smaller version?** Removing the last digit gives 42. If I knew the digit sum of 42, I would add 7.
**Base case?** A one-digit number is its own digit sum.
So `digits(n) = digits(n // 10) + n % 10`. Check: digits(427) = digits(42) + 7 = (digits(4) + 2) + 7 = 4 + 2 + 7 = 13.
:::

| | Loop | Recursion |
|---|---|---|
| Memory | constant | one stack frame per call |
| Best for | counting, simple repetition | trees, nested structures, divide and conquer |

?? What goes wrong with factorial(-1)?
>> The calls go −1, −2, −3 … and never meet 0, so the stack overflows. A careful function checks `if n < 0` and raises an error.

# Errors, testing and debugging | 20

| Kind | When it shows | Example |
|---|---|---|
| Syntax error | before running | missing bracket or colon |
| Runtime error | while running | dividing by zero, bad index |
| Logic error | never announced | adding instead of multiplying |

Logic errors are the hardest, because the program looks healthy and gives wrong answers. Only testing finds them.

### Choosing good tests
Test the **normal** case, the **edges** and the **nonsense**. For a function that averages a list, try `[4, 6]`, `[5]`, `[]`, and a list with negatives.

```py run
def average(numbers):
    if len(numbers) == 0:
        return 0
    return sum(numbers) / len(numbers)

assert average([4, 6]) == 5
assert average([5]) == 5
assert average([]) == 0
assert average([-2, 2]) == 0
print("All tests passed")
```

### A debugging routine that works
1. **Reproduce it.** Find the smallest input that fails.
2. **Read the message.** The last line names the error. The line number shows where.
3. **Guess, then check.** "I think `total` is 0 here." Print it.
4. **Halve the search.** If the value is right in the middle, the bug is in the second half.
5. **Change one thing at a time**, then run your tests again.

### Handling errors you expect

```py run
def read_age(text):
    try:
        return int(text)
    except ValueError:
        return None

print(read_age("21"))
print(read_age("twenty"))
```

:::tip Use the VS Code debugger
Click to the left of a line number to place a breakpoint, then press F5. The program pauses there and you can see every variable. This beats printing for anything complicated.
:::

?? The program prints 110 for the average of 50 and 60. What kind of error is it, and what is the likely cause?
>> A **logic error**. The code printed the sum, so the division by the count is missing.

# Tasks
## Even or odd counter | Easy | 6 marks
Write a function `count_even(numbers)` that returns how many numbers in a list are even. Show the result for `[3, 8, 12, 7, 10]`.
### Solution
A number is even when dividing by 2 leaves no remainder, so we test `n % 2 == 0`. We need a counter that starts at 0 **before** the loop.
```py run
def count_even(numbers):
    count = 0
    for n in numbers:
        if n % 2 == 0:
            count = count + 1
    return count

print(count_even([3, 8, 12, 7, 10]))
```
The even values are 8, 12 and 10, so the answer is **3**.
### Marking key
- 1 | Function defined with the right name and a parameter
- 1 | Counter set to 0 before the loop
- 1 | Loop visits every item
- 1 | Correct test using remainder
- 1 | Returns the count (not only prints it)
- 1 | Correct output of 3

## Trace the loop | Easy | 5 marks
Complete a trace table and state the output.
```py
a = 1
b = 1
while b < 20:
    c = a + b
    a = b
    b = c
print(b)
```
### Solution
| Pass | c | a | b | b < 20 next? |
|---|---|---|---|---|
| start | | 1 | 1 | yes |
| 1 | 2 | 1 | 2 | yes |
| 2 | 3 | 2 | 3 | yes |
| 3 | 5 | 3 | 5 | yes |
| 4 | 8 | 5 | 8 | yes |
| 5 | 13 | 8 | 13 | yes |
| 6 | 21 | 13 | 21 | no |

Output: **21**. These are the Fibonacci numbers. The loop stops at the first one that is not below 20.
### Marking key
- 1 | Starting values shown
- 2 | All rows correct for c and b (1 mark if one slip)
- 1 | Column a correctly takes the old value of b
- 1 | Output 21

## Password checker | Medium | 10 marks
A password is strong if it has at least 8 characters, at least one digit and at least one capital letter. Write `is_strong(password)` that returns True or False. Test it on `"Lusaka2026"`, `"lusaka2026"` and `"Lu1"`.
### Solution
Three separate facts must hold, so keep one flag for each of the character checks and combine them at the end.
```py run
def is_strong(password):
    has_digit = False
    has_capital = False
    for ch in password:
        if ch.isdigit():
            has_digit = True
        if ch.isupper():
            has_capital = True
    return len(password) >= 8 and has_digit and has_capital

print(is_strong("Lusaka2026"))
print(is_strong("lusaka2026"))
print(is_strong("Lu1"))
```
Results: True, then False (no capital), then False (too short). Never write `else: has_digit = False` inside the loop. That would let the last character overwrite what you already found.
### Marking key
- 1 | Correct function header
- 1 | Flags start as False
- 2 | Loop examines each character
- 1 | Digit test correct
- 1 | Capital test correct
- 1 | Length test uses >= 8
- 1 | Conditions joined with and
- 2 | Three correct test results shown

## Recursive power | Medium | 8 marks
(a) Write a recursive function `power(base, n)` for n ≥ 0 without using `**`. (b) Show the calls made for `power(2, 3)`. (c) Name the base case and explain what happens without it.
### Solution
(a) base^{n} = base × base^{n−1}, and base^{0} = 1.
```py run
def power(base, n):
    if n == 0:
        return 1
    return base * power(base, n - 1)

print(power(2, 3))
```
(b) power(2,3) = 2 × power(2,2) = 2 × 2 × power(2,1) = 2 × 2 × 2 × power(2,0) = 2 × 2 × 2 × 1 = **8**.

(c) The base case is `n == 0`. Without it, n becomes −1, −2 and so on, calls never stop, and the program fails with a stack overflow.
### Marking key
- 1 | Function header correct
- 2 | Base case returns 1 when n is 0
- 2 | Recursive step multiplies base by power(base, n − 1)
- 2 | Expansion of calls shown, ending in 8
- 1 | Explains endless calls or stack overflow

## Shop receipt | Hard | 15 marks
A shop stores its prices in a dictionary: `{"bread": 25, "milk": 30, "sugar": 45}`. Write a program with functions that (a) works out the cost of an order such as `{"bread": 2, "sugar": 1}`, (b) gives 10% off when the total is 100 or more, (c) ignores items that the shop does not sell and reports them. Show the result for `{"bread": 2, "sugar": 2, "tea": 1}`.
### Solution
Split the job: one function for the subtotal and unknown items, one for the discount. Small functions are easier to test.
```py run
PRICES = {"bread": 25, "milk": 30, "sugar": 45}

def subtotal(order, prices):
    total = 0
    unknown = []
    for item in order:
        if item in prices:
            total = total + prices[item] * order[item]
        else:
            unknown.append(item)
    return total, unknown

def apply_discount(total):
    if total >= 100:
        return total * 0.9
    return total

order = {"bread": 2, "sugar": 2, "tea": 1}
total, unknown = subtotal(order, PRICES)
print("Subtotal", total)
print("To pay", apply_discount(total))
print("Not sold here:", unknown)
```
2 × 25 + 2 × 45 = 140. It is at least 100, so the customer pays 140 × 0.9 = **126**. Tea is reported.
### Marking key
- 2 | Prices held in a dictionary and passed or named clearly
- 3 | Loop multiplies price by quantity and adds up
- 2 | Checks that the item exists before looking up its price
- 2 | Unknown items collected and reported
- 2 | Discount condition uses >= 100
- 1 | Discount calculated correctly
- 2 | Work divided into sensible functions that return values
- 1 | Final answer 126

# Quiz
Q. What does 17 % 5 give?
- 3
* 2
- 3.4
- 5
! 5 goes into 17 three times, which uses 15. The remainder is 2.

Q. Which loop is best when you repeat until the user types "stop"?
- for
* while
- Either, they are identical
- Neither
! You do not know the number of repeats in advance, so a condition-controlled loop fits.

Q. What values does range(2, 6) produce?
- 2, 3, 4, 5, 6
* 2, 3, 4, 5
- 3, 4, 5
- 3, 4, 5, 6
! The start is included and the end is not.

Q. What happens when a recursive function has no base case?
- It returns 0
- It runs once
* The stack overflows
- The compiler refuses it
! Each call uses stack memory. Without a stopping point the memory runs out.

Q. A program runs without complaint but prints the wrong total. This is a
- Syntax error
- Runtime error
* Logic error
- Linker error
! The code is legal and does not crash. The reasoning behind it is wrong.

Q. In Python, what does a function return if it has no return statement?
- 0
- An empty string
* None
- An error
! Python supplies None automatically.

Q. The list s has 10 items. Which index is the last?
- 10
* 9
- 11
- 1
! Indexes run from 0 to len − 1.

Q. Why is `n != 0 and total / n > 5` safe when n is 0?
- Division by zero gives 0
* The second part is never evaluated
- Python catches the error
- It is not safe
! Short-circuit evaluation stops as soon as the first part of an and is false.
