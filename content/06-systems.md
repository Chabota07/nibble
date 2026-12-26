---
id: systems
title: Computer Systems
order: 6
level: Year 1
area: Systems
summary: What happens beneath your code. Number systems, how data is stored in bits, logic gates and circuits, and the journey from source code to a running program.
outcomes: Convert between binary, decimal and hexadecimal; Store negatives and decimals in bits; Simplify and draw logic circuits; Explain compiling, linking and loading; Name the main hardware parts and their jobs
prereq:
---
# Number systems | 30
We count in tens because we have ten fingers. A computer counts in twos because a wire has two reliable states: low and high voltage.

:::why Why only two voltages?
You could imagine ten voltage levels for ten digits. But electrical noise shifts voltages slightly, and close levels would be confused. Two levels sit far apart, so small noise does no harm. Reliability beats compactness.
:::

### Place value
In decimal 352 = 3×100 + 5×10 + 2×1. Binary uses powers of 2 instead.

```diagram Reading 10110110 by place value
size 560 100
cells 60 20 "1|0|1|1|0|1|1|0" w=54 h=40 on=0,2,3,5,6 labels="128|64|32|16|8|4|2|1"
text 276 92 "128 + 32 + 16 + 4 + 2 = 182" small
```

### Decimal to binary
Divide by 2 repeatedly and read the remainders from **bottom to top**.

:::example 45 to binary

| Divide | Result | Remainder |
|---|---|---|
| 45 ÷ 2 | 22 | 1 |
| 22 ÷ 2 | 11 | 0 |
| 11 ÷ 2 | 5 | 1 |
| 5 ÷ 2 | 2 | 1 |
| 2 ÷ 2 | 1 | 0 |
| 1 ÷ 2 | 0 | 1 |

Reading upward: **101101**. Check: 32 + 8 + 4 + 1 = 45. ✓
:::

:::why Why read upward?
The first remainder tells you whether the number is odd, which is the 1s place. So the first remainder is the rightmost bit.
:::

### Hexadecimal
Base 16 uses 0 to 9 then A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Since 16 = 2^{4}, **one hex digit is exactly four bits** (a nibble).

:::example 10110110 to hex
Split into fours from the right: 1011 0110. 1011 = 11 = B. 0110 = 6. Answer **B6**. Check: 11 × 16 + 6 = 182. ✓
:::

Hex is simply a short way for humans to write binary. You see it in memory addresses, colours (#0B6E4F) and MAC addresses.

:::tip
Practise with the [number converter](#/tools/numbers). It shows the working.
:::

?? Convert hex 2F to decimal and binary.
>> 2 × 16 + 15 = **47**. Binary: 2 = 0010, F = 1111, so **0010 1111**.

# Storing data in bits | 35
### Negative numbers: two's complement
To store −n: write n in binary, flip every bit, add 1.

:::example −37 in 8 bits
37 = 0010 0101. Flip: 1101 1010. Add 1: **1101 1011**.
Check using place values, where the leftmost bit counts as −128: −128 + 64 + 16 + 8 + 2 + 1 = −37. ✓
:::

:::why Why not just use a sign bit?
With a plain sign bit there would be two zeros (+0 and −0), and the processor would need separate circuits for adding and subtracting. In two's complement there is one zero, and a − b is just a + (−b) on the **same adder**.
:::

With n bits the range is −2^{n−1} to 2^{n−1} − 1. For 8 bits: −128 to 127.

**Overflow** happens when the answer does not fit: 0111 1111 (127) + 1 = 1000 0000 (−128). A quick test: adding two numbers of the same sign gave a result of the other sign.

### Decimals: IEEE 754
A 32-bit float is scientific notation in binary.

```diagram A 32-bit float: value = (−1)^sign × 1.fraction × 2^(exponent − 127)
size 600 100
cells 20 25 "sign" w=60 h=40 on2=0
cells 80 25 "exponent" w=140 h=40 on=0
cells 220 25 "fraction" w=360 h=40
text 50 85 "1 bit" small
text 150 85 "8 bits" small
text 400 85 "23 bits" small
```

:::example Store 6.5
1. Binary: 6 = 110, 0.5 = .1, so 110.1.
2. Move the point after the first 1: 1.101 × 2^{2}.
3. Sign 0. Exponent 2 + 127 = 129 = 1000 0001. Fraction 101 followed by zeros.
4. Result: 0 10000001 10100000000000000000000 = **0x40D00000**.
:::

### Text
**ASCII** uses 7 bits: A = 65, a = 97, 0 = 48. **Unicode** covers every script, and **UTF-8** stores each character in 1 to 4 bytes. Plain English text looks the same in both.

### Pictures and sound
- Image size = width × height × bits per pixel. A 1920 × 1080 picture at 24 bits is 1920 × 1080 × 3 bytes ≈ 6.2 MB before compression.
- Sound size = samples per second × bits per sample × channels × seconds.

?? What is the 8-bit pattern 1000 0001 as an unsigned number and as two's complement?
>> Unsigned: 128 + 1 = **129**. Two's complement: −128 + 1 = **−127**. The bits are identical. The type decides the meaning.

# Logic gates and circuits | 35
A gate is a tiny circuit that takes bits in and gives one bit out.

| A | B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

NAND is **universal**: every other gate can be built from it. NOT A = A NAND A.

### Boolean algebra
| Rule | Form |
|---|---|
| Identity | A·1 = A, A + 0 = A |
| Null | A·0 = 0, A + 1 = 1 |
| Complement | A·A′ = 0, A + A′ = 1 |
| Absorption | A + AB = A |
| De Morgan | (AB)′ = A′ + B′ |

:::example Simplify F = AB + AB′ + A′B
AB + AB′ = A(B + B′) = A. So F = A + A′B. Then A + A′B = (A + A′)(A + B) = **A + B**.
Seven gate operations became one. Fewer gates means a cheaper, cooler and faster chip.
:::

### Karnaugh maps
Write the truth table on a grid where neighbours differ by **one** variable. Circle groups of 1, 2, 4 or 8 ones. In each group, keep only the variables that do not change.

:::example F(A,B,C) is 1 for rows 1, 3, 5, 7

| A \ BC | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 0 | 0 | **1** | **1** | 0 |
| 1 | 0 | **1** | **1** | 0 |

The four ones form one group. A changes, B changes, C stays 1. So **F = C**.
:::

Notice the column order 00, 01, 11, 10. This Gray code order makes neighbouring columns differ by only one bit.

### The adder

```diagram Half adder: XOR gives the sum bit, AND gives the carry
size 540 190
plain a 50 60 "A" w=44
plain b 50 130 "B" w=44
box x 260 60 "XOR" a w=90
box n 260 130 "AND" b w=90
plain s 460 60 "Sum" w=70
plain c 460 130 "Carry" w=70
edge a x
edge b x
edge a n
edge b n
edge x s
edge n c
```

A **full adder** also accepts a carry in: Sum = A ⊕ B ⊕ C_{in} and C_{out} = AB + C_{in}(A ⊕ B). Chain 32 of them and you can add 32-bit numbers.

### Circuits with memory
A **combinational** circuit depends only on its present inputs. A **sequential** circuit also remembers. The **D flip-flop** copies its input to its output on each clock tick and holds it until the next. Eight flip-flops make an 8-bit register.

?? Which single gate tells you whether two bits are different?
>> **XOR**. It gives 1 only when the inputs differ. Followed by NOT (XNOR) it tests equality.

# From source code to running program | 25

```diagram The build pipeline for a C++ program
size 640 210
box a 70 50 "main.cpp" b
box b 220 50 "Preprocessor\nexpands #include"
box c 400 50 "Compiler\nC++ to assembly" a
box d 560 50 "Assembler\nto machine code" w=130
box e 560 160 "main.o\nobject file" b
box f 400 160 "Linker\njoins libraries" a
box g 220 160 "program.exe" b
box h 70 160 "Loader\nputs it in RAM"
edge a b
edge b c
edge c d
edge d e
edge e f
edge f g
edge g h
```

- **Preprocessor**: pastes in header files and replaces macros.
- **Compiler**: checks types and syntax, improves the code, writes assembly.
- **Assembler**: turns assembly into machine code.
- **Linker**: connects calls such as `sqrt` to the library that holds them. "Undefined reference" is a **linker** error, so the code compiled but the function's body was never found.
- **Loader**: part of the operating system. It copies the program into memory and jumps to its first instruction.

### Compiler and interpreter

| | Compiled (C++) | Interpreted (Python) |
|---|---|---|
| Translation | all before running | while running |
| Speed | fast | slower |
| Errors | many found before running | found when that line runs |
| Moves between machines | rebuild for each | needs only the interpreter |

Java and C# sit between: they compile to **bytecode**, which a virtual machine runs and compiles further while it runs (JIT).

### Memory layout of a process

```diagram Where a program's data lives
size 460 250
box s 230 35 "Stack: local variables, return addresses" w=360
plain gap 230 90 "free space" w=360 h=44
box h 230 140 "Heap: memory from new / malloc" a w=360
box d 230 182 "Global data" w=360
box t 230 224 "Code (read only)" b w=360
line 60 55 60 80 arrow
line 400 120 400 98 arrow
```
The stack grows down and the heap grows up. A function's local variables vanish when it returns, because its stack frame is reused.

?? You get "undefined reference to calculate()". Which stage failed, and what should you check?
>> The **linker**. You declared the function but its definition was not found. Check that the file containing its body is being compiled and included in the build.

# Hardware tour | 20

| Part | Job | Everyday comparison |
|---|---|---|
| CPU | carries out instructions | the cook |
| Registers | a few values in use right now | the cook's hands |
| Cache | small, very fast memory | the worktop |
| RAM | running programs and their data; lost at power off | the kitchen shelf |
| SSD / HDD | permanent storage | the storeroom |
| GPU | thousands of simple calculations at once | a hundred helpers cutting onions |
| Motherboard | connects everything | the kitchen itself |

### The memory hierarchy
Fast memory is expensive, so a computer uses a little of it and a lot of slow memory. The figures below are typical orders of magnitude.

| Level | Typical size | Typical time |
|---|---|---|
| Register | under 1 KB | under 1 ns |
| L1 cache | tens of KB | about 1 ns |
| L3 cache | several MB | tens of ns |
| RAM | several GB | about 100 ns |
| SSD | hundreds of GB | about 100 000 ns |
| Hard disk | TBs | about 10 000 000 ns |

:::why Why this works at all: locality
Programs reuse recent data (**temporal** locality) and use nearby data (**spatial** locality). So keeping recently used blocks in a small fast memory catches most requests.
:::

### Units
A bit is one 0 or 1. A byte is 8 bits. 1 KB = 1000 bytes and 1 KiB = 1024 bytes. Network speed is in **bits** per second and file size is in **bytes**, so a 100 MB file on a 20 Mbps line takes 100 × 8 / 20 = 40 seconds at best.

?? Why does adding RAM often speed up an old laptop more than a slightly faster CPU?
>> When RAM is full, the system moves pages to the disk, which is about a thousand times slower or worse. More RAM removes those trips. A CPU that is 10% faster cannot make up for them.

# Tasks
## Base conversions | Easy | 8 marks
Showing your working, convert (a) 156 to binary, (b) 1101 0101 to decimal, (c) 156 to hexadecimal, (d) hex 3A7 to decimal.
### Solution
(a) 156 = 128 + 16 + 8 + 4, so **1001 1100**.
(b) 128 + 64 + 16 + 4 + 1 = **213**.
(c) 1001 = 9 and 1100 = C, so **9C**.
(d) 3 × 256 + 10 × 16 + 7 = 768 + 160 + 7 = **935**.
### Marking key
- 1 | (a) working by division or place values
- 1 | (a) 1001 1100
- 1 | (b) working
- 1 | (b) 213
- 1 | (c) groups of four bits
- 1 | (c) 9C
- 1 | (d) powers of 16 used
- 1 | (d) 935

## Two's complement arithmetic | Medium | 8 marks
Using 8 bits, (a) write −58, (b) calculate 25 − 58 by addition, (c) show what happens to 100 + 50 and explain.
### Solution
(a) 58 = 0011 1010. Flip: 1100 0101. Add 1: **1100 0110**.

(b) 25 = 0001 1001. Add 1100 0110 to get 1101 1111. The leftmost bit is 1, so it is negative. Flip and add 1: 0010 0001 = 33. So the answer is **−33**. ✓

(c) 0110 0100 + 0011 0010 = 1001 0110, which reads as −106. The true answer, 150, is above the 8-bit limit of 127. Two positives gave a negative: **overflow**.
### Marking key
- 1 | (a) 58 in binary
- 1 | (a) 1100 0110
- 1 | (b) 25 in binary
- 1 | (b) binary addition correct
- 1 | (b) read back as −33
- 1 | (c) sum 1001 0110
- 1 | (c) names overflow
- 1 | (c) refers to the limit of 127

## Design a voting circuit | Hard | 12 marks
Three judges A, B, C each vote 1 or 0. The output F is 1 when at least two vote 1. (a) Truth table. (b) Karnaugh map. (c) Simplest expression. (d) How many gates are needed?
### Solution
| A | B | C | F |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |

| A \ BC | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 0 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 1 | 1 |

Three overlapping pairs: column 11 gives BC, row 1 columns 01 and 11 gives AC, row 1 columns 11 and 10 gives AB. The cell 111 is used three times, and that is allowed.

**F = AB + AC + BC**. This needs three 2-input AND gates and one 3-input OR gate: **4 gates** (or 5 with 2-input gates only).
### Marking key
- 3 | Truth table correct (lose 1 per wrong row)
- 1 | Map columns in the order 00, 01, 11, 10
- 2 | Ones placed correctly
- 2 | Three groups of two identified
- 2 | F = AB + AC + BC
- 2 | Gate count with reasoning

## Store a float | Hard | 8 marks
Give the IEEE 754 single-precision pattern for −13.25, in binary and hexadecimal.
### Solution
13 = 1101 and 0.25 = .01, so 1101.01 = 1.10101 × 2^{3}.
Sign = 1. Exponent = 3 + 127 = 130 = 1000 0010. Fraction = 10101 then 18 zeros.
Pattern: 1 10000010 10101000000000000000000.
Groups of four: 1100 0001 0101 0100 0000 0000 0000 0000 = **0xC1540000**.
### Marking key
- 1 | Sign bit 1
- 1 | 1101.01
- 1 | Normalised to 1.10101 × 2³
- 2 | Exponent 130 with bias shown
- 1 | Fraction drops the leading 1
- 1 | Full pattern of 32 bits
- 1 | Hexadecimal correct

# Quiz
Q. Binary 1011 is decimal
- 9
- 10
* 11
- 13
! 8 + 2 + 1 = 11.

Q. One hexadecimal digit stands for how many bits?
- 2
* 4
- 8
- 16
! 16 = 2 to the power 4.

Q. The range of 8-bit two's complement is
- 0 to 255
- −127 to 127
* −128 to 127
- −128 to 128
! There is one zero, so one extra value is left on the negative side.

Q. Which gate gives 1 only when its two inputs differ?
- AND
- OR
* XOR
- NAND
! Exclusive or.

Q. (AB)′ equals
* A′ + B′
- A′B′
- A + B
- AB′
! De Morgan's law.

Q. An "undefined reference" message comes from the
- Preprocessor
- Compiler
* Linker
- Loader
! The code compiled, but the function's body was not found when joining the parts.

Q. Which is fastest?
- RAM
* Register
- SSD
- L3 cache
! Registers are inside the CPU core.

Q. How long does an 80 MB file take on an 8 Mbps link, at best?
- 8 s
- 10 s
* 80 s
- 640 s
! 80 × 8 = 640 megabits, and 640 / 8 = 80 seconds.
