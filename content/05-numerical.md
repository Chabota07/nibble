---
id: numerical
title: Numerical Analysis
order: 5
level: Year 2
area: Mathematics
summary: Solve equations, integrals and differential equations that have no neat formula, and know how far the answer can be trusted. Every method is worked by hand first.
outcomes: Measure absolute and relative error; Find roots with bisection and Newton; Interpolate between data points; Integrate and solve differential equations numerically; Solve linear systems by elimination and iteration
prereq: programming
---
# Errors and floating point | 25
Computers store real numbers with limited digits. Every answer is therefore slightly wrong, and the skill is knowing **how** wrong.

- **Absolute error** = |true − approximate|
- **Relative error** = absolute error ÷ |true|

:::example Which error matters?
Measuring a road of 1000 m as 999 m, and a pencil of 10 cm as 9 cm, both give an absolute error of 1 unit. The relative errors are 0.1% and 10%. Relative error tells you about **quality**.
:::

### Where errors come from
| Kind | Cause | Example |
|---|---|---|
| Round-off | limited digits | 1/3 stored as 0.3333333 |
| Truncation | stopping an endless process early | using 5 terms of a series |
| Data | measurement | a thermometer reading |

```py run
print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2 - 0.3)     # should be 0
big = 1e16
print((big + 1) - big)     # the 1 has vanished
```

:::why Why 0.1 is not exact
In binary, 0.1 is 0.000110011001100… repeating for ever, just as 1/3 repeats in decimal. A double keeps about 16 significant decimal digits and throws away the rest.
:::

### Loss of significance
Subtracting two nearly equal numbers destroys accuracy. With 5 digits, 1.2346 − 1.2345 = 0.0001: we started with 5 good digits and now have 1.

:::example Rescuing the calculation
√(x + 1) − √x for x = 10 000 is a subtraction of near-equal numbers. Multiply top and bottom by √(x + 1) + √x to get 1 / (√(x + 1) + √x). No subtraction, no loss. With 6 digits, the first form gives 100.005 − 100.000 = 0.005. The second gives 1 / 200.005 = 0.00499988, which is correct.
:::

?? True value 3.14159, approximation 3.14. Find both errors.
>> Absolute: 0.00159. Relative: 0.00159 / 3.14159 ≈ 0.000506, about 0.05%.

# Finding roots | 35
A **root** of f is a value where f(x) = 0. We will solve x^{3} − x − 2 = 0, whose root is 1.52138.

### Bisection
If f is continuous and f(a), f(b) have opposite signs, there is a root between them. Cut the interval in half and keep the half where the sign changes.

```diagram f(1) is negative and f(2) is positive, so the curve must cross zero in between
size 520 250
axes 40 20 430 200 0.6 2.2 -3 5 "x" "f(x)"
plot "x*x*x-x-2" 0.6 2.05 a
dot 1 -2 "a = 1" dy=14
dot 2 4 "b = 2" dx=-52 dy=0
dot 1.5 -0.125 "midpoint 1.5" dx=8 dy=26
dot 1.5214 0 "root" dx=-38 dy=-14
```

| Step | a | b | m | f(m) | Keep |
|---|---|---|---|---|---|
| 1 | 1 | 2 | 1.5 | −0.125 | [1.5, 2] |
| 2 | 1.5 | 2 | 1.75 | 1.6094 | [1.5, 1.75] |
| 3 | 1.5 | 1.75 | 1.625 | 0.6660 | [1.5, 1.625] |
| 4 | 1.5 | 1.625 | 1.5625 | 0.2522 | [1.5, 1.5625] |

The error halves at each step: after n steps it is at most (b − a) / 2^{n}. To reach 0.001 from a width of 1 you need 2^{n} ≥ 1000, so n = 10.

### Newton-Raphson
Draw the tangent at your guess and slide down it to the axis.

x_{n+1} = x_{n} − f(x_{n}) / f′(x_{n})

:::why Where the formula comes from
The tangent at x_{n} has slope f′(x_{n}). It reaches zero after moving left by height ÷ slope = f(x_{n}) / f′(x_{n}). That is the whole formula.
:::

:::example Newton on x^{3} − x − 2, starting at 1.5
f′(x) = 3x^{2} − 1.
- x_{0} = 1.5: f = −0.125, f′ = 5.75, x_{1} = 1.5 + 0.0217391 = 1.5217391
- x_{1} = 1.5217391: f = 0.0021369, f′ = 5.9470699, x_{2} = 1.5213798

The root is 1.5213797. Two steps gave 7 correct figures. Bisection needs over 20.
:::

| | Bisection | Newton | Secant |
|---|---|---|---|
| Needs | a sign change | f′ and a good guess | two guesses |
| Speed | error halves | correct digits roughly double | in between |
| Can fail? | no | yes, if f′ is near 0 or the guess is poor | yes |

The **secant** method replaces f′ with the slope between the last two points, useful when the derivative is hard to find.

```py run
def newton(f, df, x, tol):
    for i in range(50):
        step = f(x) / df(x)
        x = x - step
        if abs(step) < tol:
            return x, i + 1
    return None, 50

root, steps = newton(lambda x: x**3 - x - 2, lambda x: 3*x**2 - 1, 1.5, 1e-10)
print(round(root, 8), "after", steps, "steps")
```

:::tip
Try your own equation in the [root finder](#/tools/roots) and compare the methods.
:::

?? Why does Newton fail on x² + 1 = 0 with real numbers?
>> There is no real root, so the tangents bounce for ever. Bisection would have warned you at the start, because no sign change exists.

# Interpolation | 25
You have a few data points and need a value in between. **Interpolation** builds a polynomial that passes through every point.

### Lagrange form
P(x) = y_{0}L_{0}(x) + y_{1}L_{1}(x) + …, where each L_{i} equals 1 at its own point and 0 at all the others.

:::why Why this must work
At x = x_{1}, every L is zero except L_{1}, which is 1. So P(x_{1}) = y_{1}. The same is true at each point, so the curve passes through all of them by construction.
:::

:::example Points (1, 1), (2, 4), (4, 16). Estimate y at x = 3
L_{0} = (3 − 2)(3 − 4) / ((1 − 2)(1 − 4)) = −1 / 3
L_{1} = (3 − 1)(3 − 4) / ((2 − 1)(2 − 4)) = −2 / −2 = 1
L_{2} = (3 − 1)(3 − 2) / ((4 − 1)(4 − 2)) = 2 / 6 = 1/3

P(3) = 1(−1/3) + 4(1) + 16(1/3) = 4 + 5 = **9**. The data came from y = x^{2}, and 3^{2} = 9. ✓. Also notice L_{0} + L_{1} + L_{2} = 1, a quick check.
:::

### Newton's divided differences
Better when new points may arrive, because you add one term instead of starting again.

| x | f | first | second |
|---|---|---|---|
| 1 | **1** | | |
| 2 | 4 | (4 − 1)/(2 − 1) = **3** | |
| 4 | 16 | (16 − 4)/(4 − 2) = 6 | (6 − 3)/(4 − 1) = **1** |

P(x) = 1 + 3(x − 1) + 1(x − 1)(x − 2). At x = 3: 1 + 6 + 2 = **9**. Same polynomial, different route.

:::mistakes
- Using a high-degree polynomial through many equally spaced points. It swings wildly near the ends (**Runge's phenomenon**). Use low-degree pieces, called **splines**.
- Estimating far outside the data. That is extrapolation and it is unreliable.
:::

?? How many points fix a unique polynomial of degree 3?
>> **4.** In general n + 1 points with different x values fix one polynomial of degree at most n.

# Numerical integration | 30
The integral of f from a to b is the area under the curve. Many functions, such as e^{−x²}, have no formula for this area, so we add up simple shapes.

```diagram Trapezoidal rule: straight tops replace the curve
size 520 230
axes 40 20 440 180 0 4.3 0 5 "x" "f(x)"
plot "1+2.6*Math.sin(x/1.4)+0.2*x" 0 4 a
line 40 164 142 95 b
line 142 95 245 57 b
line 245 57 347 64 b
line 347 64 449 109 b
line 142 95 142 200 dash
line 245 57 245 200 dash
line 347 64 347 200 dash
line 449 109 449 200 dash
text 92 215 "h" small
```

Split [a, b] into n strips of width h = (b − a)/n.

- **Trapezoidal**: (h/2) [f_{0} + 2(f_{1} + … + f_{n−1}) + f_{n}]
- **Simpson's 1/3**: (h/3) [f_{0} + 4(odd terms) + 2(even inner terms) + f_{n}], and n must be **even**

:::why Why the inside values are doubled
Each inner height is the right side of one trapezium and the left side of the next, so it is used twice. The two ends are used once.
:::

:::example Integrate 1/(1 + x) from 0 to 1 with n = 4
The true answer is ln 2 = 0.693147. h = 0.25.

| x | 0 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|
| f | 1 | 0.8 | 0.666667 | 0.571429 | 0.5 |

Trapezoidal: 0.125 [1 + 2(0.8 + 0.666667 + 0.571429) + 0.5] = 0.125 × 5.576190 = **0.697024**. Error 0.0039.

Simpson: (0.25/3) [1 + 4(0.8 + 0.571429) + 2(0.666667) + 0.5] = 0.083333 × 8.319048 = **0.693254**. Error 0.0001.
:::

Simpson uses the same five values but fits parabolas, so its error shrinks like h^{4} instead of h^{2}. Halving h makes the trapezoidal error 4 times smaller and Simpson's 16 times smaller.

```py run
def trapezoid(f, a, b, n):
    h = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        total = total + 2 * f(a + i * h)
    return total * h / 2

def simpson(f, a, b, n):
    h = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        if i % 2 == 1:
            total = total + 4 * f(a + i * h)
        else:
            total = total + 2 * f(a + i * h)
    return total * h / 3

f = lambda x: 1 / (1 + x)
print(round(trapezoid(f, 0, 1, 4), 6))
print(round(simpson(f, 0, 1, 4), 6))
```

?? Why can Simpson's rule not use n = 5?
>> Each parabola covers **two** strips, so the strips must come in pairs.

# Differential equations | 30
Given y′ = f(x, y) and a starting value, find y further along. The idea: the equation tells you the slope wherever you stand, so take a small step in that direction.

### Euler's method
y_{n+1} = y_{n} + h f(x_{n}, y_{n}) : new value = old value + step × slope.

:::example y′ = x + y, y(0) = 1, h = 0.1. Find y(0.2)
Step 1: slope = 0 + 1 = 1. y(0.1) = 1 + 0.1 × 1 = 1.1
Step 2: slope = 0.1 + 1.1 = 1.2. y(0.2) = 1.1 + 0.1 × 1.2 = **1.22**
The exact solution is 2e^{x} − x − 1, which gives 1.242806. Error 0.023.
:::

### Runge-Kutta 4 (RK4)
Euler trusts the slope at the start of the step only. RK4 samples four slopes and averages them, giving double weight to the middle.

- k_{1} = f(x, y)
- k_{2} = f(x + h/2, y + h k_{1}/2)
- k_{3} = f(x + h/2, y + h k_{2}/2)
- k_{4} = f(x + h, y + h k_{3})
- y_{new} = y + (h/6)(k_{1} + 2k_{2} + 2k_{3} + k_{4})

```py run
def euler(f, x, y, h, n):
    for i in range(n):
        y = y + h * f(x, y)
        x = x + h
    return y

def rk4(f, x, y, h, n):
    for i in range(n):
        k1 = f(x, y)
        k2 = f(x + h/2, y + h*k1/2)
        k3 = f(x + h/2, y + h*k2/2)
        k4 = f(x + h, y + h*k3)
        y = y + h * (k1 + 2*k2 + 2*k3 + k4) / 6
        x = x + h
    return y

f = lambda x, y: x + y
print("Euler", round(euler(f, 0, 1, 0.1, 2), 6))
print("RK4  ", round(rk4(f, 0, 1, 0.1, 2), 6))
print("Exact 1.242806")
```

| Method | Slopes per step | Total error | Halve h and the error becomes |
|---|---|---|---|
| Euler | 1 | about h | 2 times smaller |
| Heun | 2 | about h^{2} | 4 times smaller |
| RK4 | 4 | about h^{4} | 16 times smaller |

?? Euler with h = 0.1 has error 0.02. Roughly what error do you expect with h = 0.05?
>> About **0.01**. Euler's total error is proportional to h.

# Linear systems | 30
Many real problems end as Ax = b. **Gaussian elimination** turns the matrix into a triangle, then solves from the bottom up.

:::example Solve
2x + y − z = 8; −3x − y + 2z = −11; −2x + y + 2z = −3

Write the numbers only:

| | x | y | z | b |
|---|---|---|---|---|
| R1 | 2 | 1 | −1 | 8 |
| R2 | −3 | −1 | 2 | −11 |
| R3 | −2 | 1 | 2 | −3 |

R2 + (3/2)R1: 0, 0.5, 0.5, 1.
R3 + R1: 0, 2, 1, 5.
R3 − 4R2: 0, 0, −1, 1.

Back substitution: −z = 1, so z = −1. Then 0.5y + 0.5(−1) = 1, so y = 3. Then 2x + 3 + 1 = 8, so x = 2. **x = 2, y = 3, z = −1.**
:::

:::why Why pivoting is needed
We divide by the pivot. If it is 0 we cannot. If it is tiny, the multiplier is huge and magnifies round-off error. **Partial pivoting** swaps rows to put the largest available number in the pivot position.
:::

### Iterative methods
For huge systems with many zeros, guess and improve. Solve each equation for its own variable.

:::example Gauss-Seidel on 4x + y = 9, x + 3y = 5
x = (9 − y)/4, y = (5 − x)/3. Start at y = 0.
- Pass 1: x = 2.25, y = (5 − 2.25)/3 = 0.916667
- Pass 2: x = 2.020833, y = 0.993056
- Pass 3: x = 2.001736, y = 0.999421

It approaches the exact answer x = 2, y = 1.
:::

**Jacobi** uses only values from the previous pass. **Gauss-Seidel** uses each new value at once, so it usually needs fewer passes. Both are guaranteed to converge when the matrix is **strictly diagonally dominant**: each diagonal number is larger in size than the sum of the sizes of the others in its row.

?? Is the system 1x + 5y = 6, 4x + y = 5 safe for Gauss-Seidel as written?
>> No. In row 1, 1 < 5. **Swap the rows** to get 4x + y = 5, x + 5y = 6, which is diagonally dominant.

# Tasks
## Bisection by hand | Easy | 8 marks
Show that f(x) = x^{2} − 3 has a root in [1, 2]. Carry out three steps of bisection and state the largest possible error.
### Solution
f(1) = −2 and f(2) = 1. The signs differ and f is continuous, so a root lies between.

| Step | a | b | m | f(m) | New interval |
|---|---|---|---|---|---|
| 1 | 1 | 2 | 1.5 | −0.75 | [1.5, 2] |
| 2 | 1.5 | 2 | 1.75 | 0.0625 | [1.5, 1.75] |
| 3 | 1.5 | 1.75 | 1.625 | −0.359375 | [1.625, 1.75] |

After 3 steps the interval has width 1/2^{3} = **0.125**. The true root 1.7320508 is inside.
### Marking key
- 1 | Evaluates f at both ends
- 1 | States opposite signs and continuity
- 3 | Three midpoints with correct f(m), 1 mark each
- 2 | Correct half chosen each time
- 1 | Error bound 0.125

## Newton for a square root | Medium | 8 marks
Use Newton's method on f(x) = x^{2} − 10 with x_{0} = 3. Do two steps to 6 decimal places, and show that the formula simplifies to the average of x and 10/x.
### Solution
x − (x^{2} − 10)/(2x) = (2x^{2} − x^{2} + 10)/(2x) = (x^{2} + 10)/(2x) = **½(x + 10/x)**.

x_{1} = ½(3 + 3.333333) = **3.166667**. x_{2} = ½(3.166667 + 3.157895) = **3.162281**.

True value √10 = 3.162278, so after two steps the error is about 0.000003.
### Marking key
- 1 | Correct derivative 2x
- 1 | Newton formula stated
- 2 | Algebra leads to ½(x + 10/x)
- 2 | x₁ = 3.166667
- 2 | x₂ = 3.162281

## Simpson and trapezoidal | Medium | 10 marks
Estimate the integral of x^{3} from 0 to 2 with n = 4 using both rules. Compare them with the exact value and comment.
### Solution
h = 0.5. Values: f(0) = 0, f(0.5) = 0.125, f(1) = 1, f(1.5) = 3.375, f(2) = 8.

Trapezoidal: 0.25 [0 + 2(0.125 + 1 + 3.375) + 8] = 0.25 × 17 = **4.25**.

Simpson: (0.5/3)[0 + 4(0.125 + 3.375) + 2(1) + 8] = (0.5/3)(24) = **4**.

Exact: 2^{4}/4 = 4. Simpson has no error at all. Its error depends on the fourth derivative, and the fourth derivative of x^{3} is zero.
### Marking key
- 1 | h = 0.5
- 2 | All five function values
- 2 | Trapezoidal formula used correctly
- 1 | 4.25
- 2 | Simpson formula used correctly
- 1 | 4
- 1 | Comment that Simpson is exact for cubics

## Euler and RK4 | Hard | 12 marks
For y′ = 2x − y, y(0) = 1, use h = 0.2. (a) Find y(0.4) by Euler. (b) Find y(0.2) by RK4 to 5 decimal places. (c) The exact solution is 3e^{−x} + 2x − 2. Find the RK4 error at 0.2.
### Solution
(a) Step 1: slope = 0 − 1 = −1, y(0.2) = 1 − 0.2 = 0.8. Step 2: slope = 0.4 − 0.8 = −0.4, y(0.4) = 0.8 − 0.08 = **0.72**.

(b) k_{1} = −1
k_{2} = 2(0.1) − (1 − 0.1) = 0.2 − 0.9 = −0.7
k_{3} = 0.2 − (1 − 0.07) = 0.2 − 0.93 = −0.73
k_{4} = 0.4 − (1 − 0.146) = 0.4 − 0.854 = −0.454

y = 1 + (0.2/6)(−1 − 1.4 − 1.46 − 0.454) = 1 − (0.2/6)(4.314) = 1 − 0.1438 = **0.85620**

(c) Exact: 3e^{−0.2} + 0.4 − 2 = 2.456192 − 1.6 = 0.856192. Error ≈ **0.000008**.
### Marking key
- 2 | (a) y(0.2) = 0.8
- 2 | (a) y(0.4) = 0.72
- 1 | k₁ correct
- 1 | k₂ correct
- 1 | k₃ correct
- 1 | k₄ correct
- 2 | Weighted average gives 0.85620
- 2 | (c) exact value and error

# Quiz
Q. Bisection needs f(a) and f(b) to
- Be equal
* Have opposite signs
- Both be positive
- Be integers
! A continuous function that changes sign must cross zero.

Q. Relative error is
- The absolute error × the true value
* The absolute error ÷ the size of the true value
- The true value − the approximation
- Always below 1%
! It compares the error with the size of the quantity.

Q. Newton's method can fail when
- The function is smooth
* The derivative is close to zero
- The root is negative
- The guess is close to the root
! The tangent is almost flat and sends the next guess far away.

Q. Simpson's 1/3 rule needs the number of strips to be
* Even
- Odd
- Prime
- At least 10
! Each parabola covers two strips.

Q. If h is halved, the error of RK4 falls by about
- 2 times
- 4 times
- 8 times
* 16 times
! The total error is proportional to h to the fourth power.

Q. Subtracting two nearly equal numbers causes
- Overflow
* Loss of significant digits
- Truncation of the series
- No problem
! The matching leading digits cancel and only the unreliable ones remain.

Q. Partial pivoting is used to
- Make the matrix smaller
* Avoid dividing by zero or tiny numbers
- Find eigenvalues
- Avoid back substitution
! A large pivot keeps the multipliers small.

Q. Which method uses each new value immediately?
- Jacobi
* Gauss-Seidel
- Bisection
- Lagrange
! Jacobi waits until the next pass.
