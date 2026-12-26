Logic, counting and numerical methods
### Laws of logic
| Law | Form |
|---|---|
| Implication | p → q ≡ ¬p ∨ q |
| Contrapositive | p → q ≡ ¬q → ¬p |
| De Morgan | ¬(p ∧ q) ≡ ¬p ∨ ¬q ; ¬(p ∨ q) ≡ ¬p ∧ ¬q |
| Distributive | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r) |
| Absorption | p ∨ (p ∧ q) ≡ p |
| Quantifiers | ¬∀x P(x) ≡ ∃x ¬P(x) ; ¬∃x P(x) ≡ ∀x ¬P(x) |
### Counting and probability
| Name | Formula |
|---|---|
| Permutations | P(n, r) = n! / (n − r)! |
| Combinations | C(n, r) = n! / (r!(n − r)!) |
| Subsets | 2^{n} |
| Union | ¦A ∪ B¦ = ¦A¦ + ¦B¦ − ¦A ∩ B¦ |
| Bayes | P(A given B) = P(B given A) P(A) / P(B) |
### Sums
| Sum | Value |
|---|---|
| 1 + 2 + … + n | n(n + 1)/2 |
| 1^{2} + 2^{2} + … + n^{2} | n(n + 1)(2n + 1)/6 |
| 1 + r + … + r^{n} | (r^{n+1} − 1)/(r − 1), r ≠ 1 |
### Numerical methods
| Method | Formula |
|---|---|
| Bisection | m = (a + b)/2, error ≤ (b − a)/2^{n} |
| Newton | x_{n+1} = x_{n} − f(x_{n})/f′(x_{n}) |
| Secant | x_{n+1} = x_{n} − f(x_{n})(x_{n} − x_{n−1})/(f(x_{n}) − f(x_{n−1})) |
| Trapezoidal | (h/2)[f_{0} + 2(inner values) + f_{n}] |
| Simpson 1/3 | (h/3)[f_{0} + 4(odd) + 2(even inner) + f_{n}], n even |
| Euler | y_{n+1} = y_{n} + h f(x_{n}, y_{n}) |
| RK4 | y_{n+1} = y_{n} + (h/6)(k_{1} + 2k_{2} + 2k_{3} + k_{4}) |
