---
id: theory
title: Theory of Computation and Compilers
order: 12
level: Year 3
area: Mathematics
summary: What can be computed, what cannot, and what takes too long. Automata, regular expressions, grammars, Turing machines, P and NP, and how a compiler uses these ideas.
outcomes: Design finite automata; Convert an NFA to a DFA; Write context-free grammars; Explain why the halting problem cannot be solved; Describe the stages of a compiler
prereq: discrete, programming
---
# Finite automata | 35
An **alphabet** Σ is a set of symbols. A **string** is a finite sequence of them, and ε is the empty string. A **language** is a set of strings.

A **deterministic finite automaton** (DFA) reads a string one symbol at a time and changes state. If it ends in an **accepting** state, the string is accepted. Accepting states are shaded orange in these diagrams.

```diagram DFA accepting binary strings with an even number of 1s
size 460 170
plain st 50 90 "start" w=56 h=28
circle e 170 90 "Even" b
circle o 350 90 "Odd"
edge st e
edge e o "1" curve=-16
edge o e "1" curve=-16
edge e e "0"
edge o o "0"
```

:::example Run 1011
Even –1→ Odd –0→ Odd –1→ Even –1→ Odd. It ends in Odd, so it is **rejected**. Correct: 1011 has three 1s.
:::

:::why How to design a DFA
Ask: "What is the least I must remember about what I have read so far?" Each different answer becomes a state. Here you only need "even or odd". The machine cannot count, but it can remember one of a fixed number of facts. That is exactly the limit of a **finite** automaton.
:::

A DFA in code is only a table:
```py run
table = {("Even", "0"): "Even", ("Even", "1"): "Odd",
         ("Odd", "0"): "Odd", ("Odd", "1"): "Even"}

def accepts(text):
    state = "Even"
    for ch in text:
        state = table[(state, ch)]
    return state == "Even"

for t in ["", "11", "1011", "0110"]:
    print(repr(t), accepts(t))
```

### Nondeterministic automata (NFA)
An NFA may have several choices for a symbol, or none, and may move without reading (ε-moves). It accepts if **some** choice leads to acceptance.

```diagram NFA for strings ending in 01
size 480 150
circle a 100 90 "A"
circle b 250 90 "B"
circle c 400 90 "C" b
plain s 30 90 "" w=8 h=8
edge s a
edge a a "0, 1"
edge a b "0"
edge b c "1"
```

### NFA to DFA (subset construction)
Each DFA state is the **set** of places where the NFA could be.

| State | on 0 | on 1 |
|---|---|---|
| {A} start | {A, B} | {A} |
| {A, B} | {A, B} | {A, C} |
| {A, C} accept | {A, B} | {A} |

So NFAs are easier to draw but **no more powerful**. With n NFA states, the DFA may need up to 2^{n}.

?? What must a DFA remember to accept binary numbers divisible by 3?
>> The remainder so far: 0, 1 or 2, so **three states**. Reading bit b changes the remainder r to (2r + b) mod 3.

# Regular expressions and their limits | 30
A regular expression describes a language with three operations:

| Form | Meaning | Example |
|---|---|---|
| ab | a then b | ab |
| a¦b | a or b | a, b |
| a* | zero or more | ε, a, aa, … |

Shortcuts: a+ (one or more), a? (optional), [0-9] (any digit).

:::example Build expressions
- Strings over {a, b} that end in ab: `(a|b)*ab`
- Binary strings with an even number of 1s: `0*(10*10*)*`
- A Zambian-style mobile number of ten digits starting 09 or 07: `0[79][0-9]{8}`
:::

```py run
import re
pattern = r"^0[79][0-9]{8}$"
for number in ["0971234567", "0211234567", "097123"]:
    print(number, re.match(pattern, number) is not None)
```

**Kleene's theorem**: regular expressions, NFAs and DFAs all describe exactly the same languages, called **regular**.

### Some languages are not regular
L = {a^{n}b^{n}} : some a's followed by the *same number* of b's. A finite machine cannot do it, because n can be larger than any fixed number of states.

:::why The pumping lemma in plain words
A machine with p states that reads p symbols must visit some state **twice**, since p + 1 visits do not fit in p states (pigeonhole). The part between those visits is a loop. You can go round it again and still be accepted. So in a regular language, any long enough string has a section that can be repeated.
:::

:::example Prove a^{n}b^{n} is not regular
Suppose it is, with pumping length p. Take s = a^{p}b^{p}. Split s = xyz with |xy| ≤ p and y not empty. The first p symbols are all a, so y contains only a's. Then xyyz has more a's than b's and is not in L. This contradicts the lemma, so L is not regular. ∎
:::

The practical lesson: you cannot check nested brackets or HTML properly with a regular expression.

?? Is {aⁿbⁿ : n ≤ 1000} regular?
>> **Yes.** It is finite, and every finite language is regular. The machine would be large, but it exists.

# Context-free grammars | 30
A grammar is a set of rewriting rules. Start at S and replace until only symbols of the alphabet are left.

a^{n}b^{n}: `S → a S b | ε`

Derivation of aabb: S ⇒ aSb ⇒ aaSbb ⇒ aabb. Each step adds one a **and** one b, so the numbers must agree. The rule does the counting that a DFA could not.

### Grammars for arithmetic
```text
E → E + T | T
T → T * F | F
F → ( E ) | number
```

```diagram Parse tree for 2 + 3 * 4. Multiplication is deeper, so it is done first
size 460 290
circle e 220 28 "E" w=36
circle e1 110 85 "E" w=36
circle p 220 85 "+" b w=36
circle t 330 85 "T" w=36
circle t1 110 145 "T" w=36
circle t2 250 145 "T" w=36
circle m 330 145 "*" b w=36
circle f2 410 145 "F" w=36
circle f1 110 205 "F" w=36
circle f3 250 205 "F" w=36
circle n4 410 205 "4" a w=36
circle n2 110 262 "2" a w=36
circle n3 250 262 "3" a w=36
edge e e1 none
edge e p none
edge e t none
edge e1 t1 none
edge t t2 none
edge t m none
edge t f2 none
edge t1 f1 none
edge t2 f3 none
edge f2 n4 none
edge f1 n2 none
edge f3 n3 none
```

:::why Why three levels of rules?
The simpler grammar `E → E + E | E * E | number` gives **two** trees for 2 + 3 * 4: one worth 14 and one worth 20. Such a grammar is **ambiguous**. Giving each operator its own level builds the priority of multiplication into the grammar.
:::

### Pushdown automata
A finite automaton plus a **stack** can recognise exactly the context-free languages. For a^{n}b^{n}: push each a, pop one for each b, accept if the stack is empty at the end.

But a^{n}b^{n}c^{n} defeats it. After matching the b's, the stack is empty and the count is lost.

?? Write a grammar for palindromes over {a, b}.
>> `S → a S a | b S b | a | b | ε`. Each step adds the same letter to both ends.

# Turing machines and the uncomputable | 30
A **Turing machine** has a finite control and an endless tape that it can read, write and move along. It looks primitive, yet the **Church-Turing thesis** says that anything computable by any method can be computed by one. Your laptop is no more powerful, only faster.

```diagram Turing machine
size 520 150
cells 50 85 "…|1|0|1|1|_|…" w=60 h=40 on2=3
box h 260 30 "Control: state q1" a w=170
line 260 50 260 82 arrow b
text 400 62 "read, write, move left or right" small
```

### The Chomsky hierarchy
| Type | Language | Machine | Example |
|---|---|---|---|
| 3 | Regular | finite automaton | (ab)* |
| 2 | Context-free | pushdown automaton | a^{n}b^{n} |
| 1 | Context-sensitive | linear bounded automaton | a^{n}b^{n}c^{n} |
| 0 | Recursively enumerable | Turing machine | programs that halt |

### The halting problem
Can one program decide, for **every** program and input, whether it will stop or run for ever? Alan Turing proved in 1936 that the answer is no.

:::example The proof
Suppose `halts(program, input)` always gives the right answer. Write:
```py
def trouble(program):
    if halts(program, program):
        while True:      # run for ever
            pass
    else:
        return           # stop
```
Now ask what `trouble(trouble)` does.
- If it halts, then `halts` said yes, so it runs for ever. Contradiction.
- If it runs for ever, then `halts` said no, so it stops. Contradiction.

Both are impossible, so `halts` cannot exist. ∎
:::

:::real
This is why your code editor can warn about *some* infinite loops but never all of them, and why no virus scanner can be perfect.
:::

?? Does the halting problem mean we can never prove that a particular program stops?
>> No. We prove it for many programs, such as a loop that counts down to 0. It means no **single** method works for **all** programs.

# P, NP and hard problems | 25
- **P**: problems that can be **solved** in polynomial time (n, n^{2}, n^{3}). Sorting, shortest path.
- **NP**: problems whose proposed answer can be **checked** in polynomial time. Sudoku: hard to solve, easy to check.
- **NP-complete**: the hardest problems in NP. Every NP problem can be turned into them.

```diagram The picture most researchers believe, if P is not equal to NP
size 480 220
group 20 15 440 195 "NP: answers are quick to check"
box p 130 120 "P\nquick to solve\nsorting, shortest path" a w=190 h=80
box n 350 120 "NP-complete\nsatisfiability,\ntravelling salesperson" b w=190 h=80
```

:::why Why one quick solution would solve them all
Every NP problem can be **reduced** to an NP-complete one in polynomial time. If someone solves one NP-complete problem quickly, everything in NP becomes quick and P = NP. Nobody has managed it, and nobody has proved it impossible. There is a one-million-dollar prize for the answer.
:::

### What to do when your problem is NP-complete
1. Accept a good answer instead of the best (**approximation**).
2. Use rules of thumb (**heuristics**).
3. Solve small cases exactly.
4. Use a special feature of your data.

Knowing that a problem is NP-complete saves you from spending months hunting for a fast exact method.

?? The travelling salesperson with 20 cities has 19!/2 routes. Why not try them all?
>> 19!/2 ≈ 6 × 10^{16}. At a billion routes per second that takes almost two **years**, and 25 cities would take millions of years.

# How a compiler works | 30

```diagram Stages of a compiler
size 640 190
box a 85 45 "Lexer\nfinds tokens" a w=130
box b 250 45 "Parser\nbuilds tree" a w=120
box c 420 45 "Semantic check\ntypes, names" a w=140
box d 420 145 "Intermediate\ncode" w=140
box e 250 145 "Optimiser" w=120
box f 85 145 "Code generator\nmachine code" b w=140
edge a b
edge b c
edge c d
edge d e
edge e f
```

:::example Follow `area = width * 2 + 1;`
**Lexer** (uses regular expressions): `ID(area) = ID(width) * NUM(2) + NUM(1) ;`

**Parser** (uses a grammar): a tree with = at the top, + below it, and * below that.

**Semantic check**: is `width` declared? Is it a number?

**Three-address code**:
```text
t1 = width * 2
t2 = t1 + 1
area = t2
```
**Optimiser**: multiply by 2 becomes a shift left; `t2` is unnecessary.

**Machine code**: LOAD R1, width; SHL R1, 1; ADD R1, 1; STORE area, R1.
:::

A small lexer:
```py run
import re
def tokens(text):
    spec = r"\s*(?:([0-9]+)|([A-Za-z_]+)|(.))"
    out = []
    for num, name, other in re.findall(spec, text):
        if num:
            out.append("NUM(" + num + ")")
        elif name:
            out.append("ID(" + name + ")")
        else:
            out.append(other)
    return out

print(" ".join(tokens("area = width * 2 + 1")))
```

### Common optimisations
| Name | Before | After |
|---|---|---|
| Constant folding | `x = 3 * 4` | `x = 12` |
| Dead code removal | code after `return` | removed |
| Strength reduction | `x * 8` | `x << 3` |
| Loop-invariant motion | same calculation every pass | moved before the loop |

?? Which stage reports (a) 9abc as a bad name, (b) a missing bracket, (c) adding text to a number?
>> (a) Usually the **lexer** or parser, (b) the **parser**, (c) the **semantic check**.

# Tasks
## Design a DFA | Easy | 8 marks
Design a DFA over {a, b} that accepts strings containing the substring `ab`. Give the states with their meaning and the transition table, then test `bbaab` and `bba`.
### Solution
```diagram DFA for strings containing ab
size 520 150
plain st 40 90 "start" w=56 h=28
circle p 150 90 "q0"
circle q 300 90 "q1"
circle r 450 90 "q2" b
edge st p
edge p p "b"
edge p q "a"
edge q q "a"
edge q r "b"
edge r r "a, b"
```
q0: no useful a yet. q1: the last symbol was a. q2: ab has been found (accepting, and never left).

| State | a | b |
|---|---|---|
| q0 | q1 | q0 |
| q1 | q1 | q2 |
| q2 | q2 | q2 |

bbaab: q0, q0, q0, q1, q1, q2: **accepted**. bba: q0, q0, q0, q1: **rejected**.
### Marking key
- 1 | Start state marked
- 1 | Accepting state marked
- 3 | Transitions complete and correct
- 1 | Meaning of states given
- 1 | bbaab accepted with trace
- 1 | bba rejected with trace

## NFA to DFA | Medium | 9 marks
An NFA has states 1 (start), 2, 3 (accepting). Moves: 1 on a to {1, 2}, 1 on b to {1}, 2 on b to {3}. Convert it to a DFA and describe the language.
### Solution
| DFA state | on a | on b | Accepting? |
|---|---|---|---|
| {1} | {1, 2} | {1} | no |
| {1, 2} | {1, 2} | {1, 3} | no |
| {1, 3} | {1, 2} | {1} | yes |

From {1, 2} on b: 1 goes to 1 and 2 goes to 3, giving {1, 3}. From {1, 3} on a: 1 goes to {1, 2} and 3 goes nowhere.

The language is all strings over {a, b} that **end in ab**.
### Marking key
- 1 | Starts from {1}
- 2 | Row {1} correct
- 2 | Row {1, 2} correct
- 2 | Row {1, 3} correct
- 1 | Accepting state identified
- 1 | Language described

## Grammar and ambiguity | Medium | 9 marks
(a) Write a grammar for {a^{n}b^{2n} : n ≥ 1}. (b) Derive aabbbb. (c) Show that `S → S S | a` is ambiguous.
### Solution
(a) `S → a S b b | a b b`
(b) S ⇒ aSbb ⇒ a·abb·bb = aabbbb. ✓
(c) Take aaa. It has two different parse trees: the first groups as (a a) a, where the **left** S becomes SS, and the second as a (a a), where the **right** S becomes SS. Two trees for one string means the grammar is ambiguous.
### Marking key
- 2 | Rule adds one a and two b's
- 1 | Base rule gives n ≥ 1, not 0
- 2 | Correct derivation
- 1 | Chooses a suitable string such as aaa
- 2 | Shows two different trees
- 1 | States the definition of ambiguity

## Not regular | Hard | 8 marks
Use the pumping lemma to prove that L = {0^{n}1^{m} : n > m} is not regular.
### Solution
Suppose L is regular with pumping length p. Choose s = 0^{p+1}1^{p}, which is in L since p + 1 > p, and |s| ≥ p.

Write s = xyz with |xy| ≤ p and |y| ≥ 1. The first p symbols are all 0, so y = 0^{k} with k ≥ 1.

Pumping **up** adds zeros and stays in L, so it does not help. Pump **down** (remove y): xz = 0^{p+1−k}1^{p}. As k ≥ 1, the number of zeros is at most p, which is not more than p. So xz is not in L. Contradiction, so L is not regular. ∎
### Marking key
- 1 | Assumes L is regular with length p
- 2 | Good choice of string, shown to be in L
- 1 | States the conditions on x, y, z
- 1 | Concludes y contains only 0s
- 2 | Pumps down and shows the result is outside L
- 1 | Concludes with the contradiction

# Quiz
Q. A DFA can remember
- The whole input
* Only which of a fixed number of states it is in
- A stack of symbols
- Nothing
! The state is its only memory.

Q. NFAs compared with DFAs recognise
- More languages
- Fewer languages
* The same languages
- Only finite languages
! Subset construction turns any NFA into a DFA.

Q. aⁿbⁿ is
- Regular
* Context-free but not regular
- Not computable
- Finite
! A stack can count, but a finite automaton cannot.

Q. The regular expression (a|b)*b describes strings that
- Start with b
* End with b
- Contain only b
- Have equal a and b
! Anything at all, followed by one b.

Q. The halting problem is
- NP-complete
- Solvable but slow
* Undecidable
- In P
! No program can answer it for all inputs.

Q. A problem is in NP if
- It cannot be solved
* A proposed answer can be checked quickly
- It takes exponential time
- It has no answer
! NP is about checking, not about being impossible.

Q. The part of a compiler that groups characters into tokens is the
* Lexer
- Parser
- Optimiser
- Linker
! It uses regular expressions.

Q. A grammar is ambiguous when
- It has many rules
* One string has two different parse trees
- It produces no strings
- It uses ε
! The meaning of the string is then unclear.
