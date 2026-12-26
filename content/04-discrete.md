---
id: discrete
title: Discrete Structures
order: 4
level: Year 1
area: Mathematics
summary: The mathematics behind computing. Logic, proof, sets, relations, functions, counting, graphs and modular arithmetic, each worked step by step.
outcomes: Build truth tables and simplify logic; Write a clear proof by induction; Work with sets, relations and functions; Count without listing; Use modular arithmetic
prereq:
---
# Propositional logic | 30
A **proposition** is a sentence that is either true or false. "7 is odd" is a proposition. "Open the door" is not.

| p | q | not p | p and q | p or q | p → q | p ↔ q |
|---|---|---|---|---|---|---|
| T | T | F | T | T | T | T |
| T | F | F | F | T | F | F |
| F | T | T | F | T | T | F |
| F | F | T | F | F | T | T |

Symbols: ¬ not, ∧ and, ∨ or, → implies, ↔ if and only if.

:::why Why "false implies anything" is true
Think of p → q as a promise: "If you pass, I will buy you lunch." The promise is broken only when you pass and get no lunch (T, F). If you did not pass, I have not broken any promise, whatever I do. A promise that is not broken counts as true.
:::

### Related forms of p → q
| Name | Form | Same as p → q? |
|---|---|---|
| Contrapositive | ¬q → ¬p | yes, always |
| Converse | q → p | no |
| Inverse | ¬p → ¬q | no |

"If it is a dog, it is an animal" is true. The converse, "If it is an animal, it is a dog", is false. Mixing these up is the most common error in reasoning.

### Laws you will use constantly
| Law | Statement |
|---|---|
| De Morgan | ¬(p ∧ q) ≡ ¬p ∨ ¬q |
| De Morgan | ¬(p ∨ q) ≡ ¬p ∧ ¬q |
| Implication | p → q ≡ ¬p ∨ q |
| Distributive | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r) |
| Absorption | p ∨ (p ∧ q) ≡ p |

:::example Simplify ¬(p ∧ ¬q) ∨ q
1. De Morgan: ¬(p ∧ ¬q) becomes ¬p ∨ q (two nots cancel on q).
2. Now we have (¬p ∨ q) ∨ q.
3. q ∨ q ≡ q, so the result is **¬p ∨ q**, which is p → q.
:::

This is practical. `if not (age >= 18 and has_id)` is the same as `if age < 18 or not has_id`.

### Quantifiers
- ∀x P(x): P is true for **every** x.
- ∃x P(x): P is true for **at least one** x.

To deny a quantifier, flip it: ¬∀x P(x) ≡ ∃x ¬P(x). To disprove "all students passed" you need just one who failed.

:::tip
Check any formula with the [truth table maker](#/tools/truth).
:::

?? Write the contrapositive of "If n is divisible by 6 then n is even".
>> "If n is **not even** then n is **not divisible by 6**." It has the same truth value as the original.

# Methods of proof | 35
A proof is an argument with no gaps. Testing a million cases is not a proof, because case number one million and one might fail.

### Direct proof
Start from what is given and move forward.

:::example The sum of two even numbers is even
Let the numbers be a = 2m and b = 2n for integers m and n. Then a + b = 2m + 2n = 2(m + n). This is 2 times an integer, so it is even. ∎
:::

Use **different letters** m and n. If you wrote 2m for both, you would only prove it for equal numbers.

### Proof by contrapositive
:::example If n^{2} is even then n is even
Prove instead: if n is odd then n^{2} is odd. Let n = 2k + 1. Then n^{2} = 4k^{2} + 4k + 1 = 2(2k^{2} + 2k) + 1, which is odd. ∎
We switched because it is easy to square an expression for n and hard to take the root of one for n^{2}.
:::

### Proof by contradiction
Assume the opposite, then show that it leads to nonsense.

:::example √2 is irrational
Assume √2 = a/b in lowest terms. Then a^{2} = 2b^{2}, so a^{2} is even, so a is even. Write a = 2c. Then 4c^{2} = 2b^{2}, so b^{2} = 2c^{2}, so b is even too. But a and b were in lowest terms and cannot both be even. Contradiction, so the assumption was false. ∎
:::

### Mathematical induction
To prove P(n) for all n ≥ 1:
1. **Base case**: show P(1).
2. **Inductive hypothesis**: assume P(k) for some k.
3. **Inductive step**: use P(k) to prove P(k + 1).

```diagram Induction as falling dominoes
size 600 130
cells 40 30 "1|2|3|…|k|k+1|…" w=72 h=50 on2=0 on=4,5
text 76 105 "base case:\npush the first" small
text 400 105 "step: if one falls,\nthe next one falls" small
line 370 20 430 20 arrow b
```

:::example Prove 1 + 2 + … + n = n(n + 1)/2
**Base**, n = 1: the left side is 1 and the right side is 1 × 2 / 2 = 1. True.

**Hypothesis**: assume 1 + 2 + … + k = k(k + 1)/2.

**Step**: we want 1 + … + k + (k + 1) = (k + 1)(k + 2)/2.
The left side = k(k + 1)/2 + (k + 1), using the hypothesis.
= (k + 1)(k/2 + 1), taking out (k + 1).
= (k + 1)(k + 2)/2. This is what we wanted. ∎
:::

:::mistakes
- Forgetting the base case. Dominoes that are never pushed do not fall.
- Never using the hypothesis. If you did not use it, something is wrong.
- Starting the step by writing the thing you want to prove as if it were known.
:::

?? What must you show in the step to prove 2ⁿ > n for all n ≥ 1?
>> Assume 2^{k} > k. Then 2^{k+1} = 2 × 2^{k} > 2k = k + k ≥ k + 1, since k ≥ 1. So 2^{k+1} > k + 1.

# Sets, relations and functions | 30
A **set** is a collection with no order and no repeats: {1, 2, 3} = {3, 1, 2, 2}.

| Operation | Symbol | Meaning | With A = {1,2,3}, B = {3,4} |
|---|---|---|---|
| Union | A ∪ B | in either | {1, 2, 3, 4} |
| Intersection | A ∩ B | in both | {3} |
| Difference | A − B | in A but not B | {1, 2} |
| Product | A × B | all pairs (a, b) | 3 × 2 = 6 pairs |
| Power set | P(A) | all subsets of A | 2^{3} = 8 sets |

:::why Why a set of n items has 2ⁿ subsets
To build a subset, go through the items and answer yes or no for each. That is 2 choices, n times: 2 × 2 × … × 2 = 2^{n}. This is also why n bits can store 2^{n} different values.
:::

### Inclusion-exclusion
|A ∪ B| = |A| + |B| − |A ∩ B|. Items in both sets were counted twice, so subtract them once.

:::example
In a class, 30 take Python, 25 take Java and 10 take both. How many take at least one? 30 + 25 − 10 = **45**.
:::

### Relations
A relation on A is any set of pairs from A × A. The key properties:
- **Reflexive**: every x is related to itself.
- **Symmetric**: if x R y then y R x.
- **Antisymmetric**: if x R y and y R x then x = y.
- **Transitive**: if x R y and y R z then x R z.

| Relation | Reflexive | Symmetric | Antisymmetric | Transitive |
|---|---|---|---|---|
| = | yes | yes | yes | yes |
| ≤ | yes | no | yes | yes |
| < | no | no | yes | yes |
| "same remainder mod 3" | yes | yes | no | yes |

Reflexive + symmetric + transitive = **equivalence relation**. It splits the set into separate groups. Reflexive + antisymmetric + transitive = **partial order**.

### Functions
A function gives **exactly one** output for every input.

```diagram Three kinds of function
size 620 190
text 100 8 "Injective (one-to-one)" small
circle a1 50 60 "1"
circle a2 50 120 "2"
circle b1 150 45 "a"
circle b2 150 100 "b"
circle b3 150 155 "c"
edge a1 b1
edge a2 b2
text 310 8 "Surjective (onto)" small
circle c1 260 45 "1"
circle c2 260 100 "2"
circle c3 260 155 "3"
circle d1 360 70 "a"
circle d2 360 130 "b"
edge c1 d1
edge c2 d1
edge c3 d2
text 520 8 "Bijective (both)" small
circle e1 470 70 "1"
circle e2 470 130 "2"
circle f1 570 70 "a"
circle f2 570 130 "b"
edge e1 f2
edge e2 f1
```
Only a **bijection** has an inverse. Encryption must be a bijection, or you could never decrypt.

?? Is f(x) = x² from the integers to the integers injective? Surjective?
>> Neither. f(2) = f(−2) = 4, so it is not injective. Nothing maps to 3, so it is not surjective.

# Counting and probability | 30
- **Product rule**: do one thing **and** then another, so multiply.
- **Sum rule**: do one thing **or** another, so add.

| | Order matters | Order does not matter |
|---|---|---|
| Name | Permutation | Combination |
| Formula | P(n, r) = n! / (n − r)! | C(n, r) = n! / (r! (n − r)!) |
| Example | first, second, third prize | a committee of three |

:::why Why we divide by r!
Choose 3 people in order from 10: 10 × 9 × 8 = 720. But the committee {Ana, Ben, Cho} was counted once for every way to order it, and 3 people can be ordered in 3! = 6 ways. So 720 / 6 = 120.
:::

:::example Passwords
How many 4-character passwords use lowercase letters and digits, with at least one digit?
"At least one" is a signal to count the **opposite**.
All: 36^{4} = 1 679 616. No digits: 26^{4} = 456 976. Answer: 1 679 616 − 456 976 = **1 222 640**.
:::

### Pigeonhole principle
Put n + 1 items in n boxes and some box has at least two. So among 13 people, two share a birth month. It also proves that any hash function with more keys than slots **must** have collisions.

### Probability
P(event) = favourable outcomes ÷ all outcomes, when all are equally likely.
- P(not A) = 1 − P(A)
- Conditional: P(A given B) = P(A ∩ B) / P(B)
- Bayes: P(A given B) = P(B given A) × P(A) / P(B)

:::example Bayes and a spam filter
20% of mail is spam. The word "winner" appears in 50% of spam and 5% of normal mail. A message contains "winner". Is it spam?
P(winner) = 0.5 × 0.2 + 0.05 × 0.8 = 0.10 + 0.04 = 0.14.
P(spam given winner) = 0.10 / 0.14 ≈ **0.71**.
:::

?? In how many ways can 5 books be arranged on a shelf? And if 2 of them must stay together?
>> 5! = **120**. With 2 glued together, arrange 4 objects in 4! = 24 ways, and the pair can be in 2 orders: **48**.

# Graph theory | 25
- **Degree**: the number of edges at a vertex.
- **Path**: a walk with no repeated vertex.
- **Cycle**: a path that returns to its start.
- **Connected**: a path exists between any two vertices.
- **Tree**: connected with no cycles. A tree with n vertices always has n − 1 edges.

### Handshake theorem
The sum of all degrees = 2 × the number of edges.

:::why
Every edge has two ends and adds 1 to the degree at each end, so it adds 2 in total. As a result, the number of odd-degree vertices is always even.
:::

### Euler and Hamilton
| | Visits once | Test |
|---|---|---|
| Euler circuit | every **edge** | connected and every degree is even |
| Euler path | every **edge** | connected with exactly 0 or 2 odd vertices |
| Hamilton cycle | every **vertex** | no quick test is known |

```diagram Degrees 2, 3, 3, 2 : two odd vertices, so an Euler path exists from B to C
size 420 190
circle A 60 95 "A"
circle B 210 40 "B" b
circle C 210 150 "C" b
circle D 360 95 "D"
edge A B none
edge A C none
edge B C none
edge B D none
edge C D none
```
One Euler path: B, A, C, B, D, C. Five edges, each used once.

### Minimum spanning tree (Kruskal)
Join all vertices as cheaply as possible: sort the edges by weight, add the cheapest edge that does not make a cycle, and stop after n − 1 edges.

:::example
Edges: AB 1, BC 2, AC 3, CD 4, BD 5. Take AB (1), BC (2). Skip AC because it closes the cycle A, B, C. Take CD (4). We have 3 edges for 4 vertices, so stop. Total **7**.
:::

?? Can a graph have five vertices with degrees 3, 3, 2, 2, 1?
>> The sum is 11, which is odd. The sum must be twice the edges, so this is **impossible**.

# Modular arithmetic | 25
a ≡ b (mod n) means a and b leave the same remainder when divided by n. A clock works mod 12: 9 + 5 ≡ 2.

You may add, subtract and multiply, and reduce at any point. That lets you work with huge powers.

:::example Find 7^{100} mod 5
7 ≡ 2 (mod 5). Powers of 2 mod 5: 2, 4, 3, 1, then it repeats every 4. Since 100 is divisible by 4, 2^{100} ≡ **1**.
:::

### Euclid's algorithm for the GCD
gcd(a, b) = gcd(b, a mod b), until the remainder is 0.

| a | b | a mod b |
|---|---|---|
| 252 | 105 | 42 |
| 105 | 42 | 21 |
| 42 | 21 | 0 |

gcd(252, 105) = **21**.

:::why Why it works
If d divides both a and b, it also divides a − qb, which is the remainder. So the pair (b, remainder) has exactly the same common divisors as (a, b), but the numbers are smaller.
:::

```py run
def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a

print(gcd(252, 105))
print(pow(7, 100, 5))
```

:::real
RSA encryption, bank card check digits, hash tables and random number generators are all built on modular arithmetic.
:::

?? What is −7 mod 5?
>> **3**, because −7 = 5 × (−2) + 3 and remainders are between 0 and 4. Python agrees. C++ gives −2, so take care.

# Tasks
## Truth table proof | Easy | 7 marks
Use a truth table to show that p → q is equivalent to ¬q → ¬p.
### Solution
| p | q | ¬q | ¬p | p → q | ¬q → ¬p |
|---|---|---|---|---|---|
| T | T | F | F | T | T |
| T | F | T | F | F | F |
| F | T | F | T | T | T |
| F | F | T | T | T | T |

The last two columns match in **every** row, so the statements are equivalent.
### Marking key
- 1 | All four combinations of p and q
- 1 | Columns ¬p and ¬q correct
- 2 | Column p → q correct
- 2 | Column ¬q → ¬p correct
- 1 | Conclusion refers to matching columns

## Induction on odd numbers | Medium | 8 marks
Prove that 1 + 3 + 5 + … + (2n − 1) = n^{2} for all n ≥ 1.
### Solution
**Base** (n = 1): the left side is 1, the right side is 1^{2} = 1. True.

**Hypothesis**: assume 1 + 3 + … + (2k − 1) = k^{2}.

**Step**: the next odd number is 2(k + 1) − 1 = 2k + 1. So the sum to k + 1 terms is k^{2} + (2k + 1) = (k + 1)^{2}. This is the formula with n = k + 1.

By induction the statement holds for all n ≥ 1. ∎
### Marking key
- 1 | Base case checked on both sides
- 1 | Hypothesis stated for k
- 1 | Next term identified as 2k + 1
- 2 | Hypothesis used in the sum
- 2 | Algebra reaches (k + 1)²
- 1 | Conclusion written

## Relations | Medium | 9 marks
On the integers, x R y when x − y is divisible by 4. (a) Prove R is an equivalence relation. (b) List the equivalence classes.
### Solution
(a) **Reflexive**: x − x = 0 = 4 × 0. **Symmetric**: if x − y = 4k then y − x = 4(−k). **Transitive**: if x − y = 4k and y − z = 4m then x − z = (x − y) + (y − z) = 4(k + m).

(b) There are four classes, one per remainder: {…, −4, 0, 4, 8, …}, {…, −3, 1, 5, 9, …}, {…, −2, 2, 6, 10, …}, {…, −1, 3, 7, 11, …}.
### Marking key
- 1 | Names the three properties
- 1 | Reflexive proved
- 2 | Symmetric proved
- 2 | Transitive proved by adding
- 1 | States that there are four classes
- 2 | Classes listed correctly

## Counting committees | Medium | 8 marks
A club has 6 women and 5 men. A committee of 4 is chosen. (a) How many committees are possible? (b) How many have exactly 2 women? (c) How many have at least one man?
### Solution
(a) C(11, 4) = (11 × 10 × 9 × 8) / 24 = 7920 / 24 = **330**.

(b) Choose 2 women **and** 2 men: C(6, 2) × C(5, 2) = 15 × 10 = **150**.

(c) At least one man = all − no men = 330 − C(6, 4) = 330 − 15 = **315**.
### Marking key
- 1 | Uses combinations, not permutations
- 1 | (a) 330
- 2 | (b) both combinations correct
- 1 | (b) multiplies to get 150
- 2 | (c) subtracts the all-women case
- 1 | (c) 315

# Quiz
Q. p → q is false only when
* p is true and q is false
- p is false and q is true
- Both are false
- Both are true
! The promise is broken only when the condition holds and the result does not.

Q. ¬(p ∨ q) is the same as
- ¬p ∨ ¬q
* ¬p ∧ ¬q
- p ∧ q
- ¬p → q
! De Morgan: the or becomes and.

Q. How many subsets does a set of 5 items have?
- 10
- 25
* 32
- 120
! 2 to the power 5.

Q. A relation that is reflexive, symmetric and transitive is
- A function
- A partial order
* An equivalence relation
- A bijection
! It divides the set into separate classes.

Q. A tree with 20 vertices has how many edges?
- 20
* 19
- 21
- 40
! Always one fewer than the number of vertices.

Q. gcd(48, 18) is
- 3
* 6
- 9
- 12
! 48 mod 18 = 12, 18 mod 12 = 6, 12 mod 6 = 0, so 6.

Q. The number of ways to choose 2 from 6 without order is
- 30
- 12
* 15
- 36
! 6 × 5 / 2 = 15.

Q. Which step uses the assumption in a proof by induction?
- The base case
* The inductive step
- The conclusion
- None
! The step shows that P(k) leads to P(k + 1).
