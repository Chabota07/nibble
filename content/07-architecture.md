---
id: architecture
title: Computer Architecture
order: 7
level: Year 2
area: Systems
summary: How a processor runs instructions and why some designs are faster. The fetch-execute cycle, assembly, pipelining, cache, virtual memory and performance equations.
outcomes: Describe the fetch-decode-execute cycle; Read simple assembly; Find pipeline hazards and fix them; Work out cache addresses and average access time; Apply Amdahl's law
prereq: systems
---
# Inside the CPU | 25
In the **von Neumann** design, instructions and data share one memory. The CPU repeats a simple cycle billions of times a second.

```diagram Main parts of a CPU and the paths between them
size 640 280
group 20 15 420 250 "CPU"
box cu 120 75 "Control unit" b w=130
box alu 330 75 "ALU\narithmetic and logic" a w=170
box pc 90 160 "PC" w=70
box ir 180 160 "IR" w=70
box mar 90 225 "MAR" w=70
box mdr 180 225 "MDR" w=70
box reg 330 190 "Registers\nR0 to R7, flags" w=170 h=70
box ram 560 140 "Memory\ninstructions\nand data" w=120 h=130
edge cu alu "control"
edge reg alu "values" both
line 218 251 498 251 arrow
line 498 238 218 238 arrow
text 470 224 "buses" small
```

| Register | Full name | Holds |
|---|---|---|
| PC | program counter | address of the **next** instruction |
| IR | instruction register | the instruction being run |
| MAR | memory address register | the address to read or write |
| MDR | memory data register | the value going to or from memory |

### The cycle
1. **Fetch**: MAR ← PC; MDR ← memory[MAR]; IR ← MDR; PC ← PC + size of instruction.
2. **Decode**: the control unit works out what the IR asks for.
3. **Execute**: the ALU calculates, or memory is read or written, or the PC is changed by a jump.
4. **Write back**: the result goes to a register.

:::why Why the PC is increased during fetch
By the time the instruction executes, the PC already points at the next one. A normal instruction does nothing extra. A jump simply overwrites the PC. One simple rule handles both cases.
:::

### The von Neumann bottleneck
The CPU can calculate far faster than memory can deliver. Much of modern architecture (cache, pipelines, prediction) exists to hide this gap. The **Harvard** design uses separate memories for instructions and data. Most modern CPUs mix the two: separate L1 caches, one main memory.

?? After fetching a 4-byte instruction at address 1000, what does the PC hold?
>> **1004**, the address of the next instruction.

# Instruction sets and assembly | 30
An **instruction set architecture** (ISA) is the contract between hardware and software: which instructions exist and what they do.

| | RISC (ARM, RISC-V, MIPS) | CISC (x86) |
|---|---|---|
| Instructions | few, simple, fixed length | many, some complex, variable length |
| Memory access | only load and store | most instructions may use memory |
| Code size | larger | smaller |
| Pipelining | easier | harder |

### Reading assembly
```asm
; total = 0; for (i = 5; i > 0; i--) total += i;
        MOV  R0, 0        ; total = 0
        MOV  R1, 5        ; i = 5
loop:   ADD  R0, R0, R1   ; total = total + i
        SUB  R1, R1, 1    ; i = i - 1
        CMP  R1, 0        ; compare i with 0
        JG   loop         ; jump back if greater
        HALT
```

| Pass | R0 after ADD | R1 after SUB | Jump? |
|---|---|---|---|
| 1 | 5 | 4 | yes |
| 2 | 9 | 3 | yes |
| 3 | 12 | 2 | yes |
| 4 | 14 | 1 | yes |
| 5 | 15 | 0 | no |

Every `if` and every loop in a high-level language becomes a **compare** followed by a **conditional jump**.

### Addressing modes
| Mode | Example | Meaning |
|---|---|---|
| Immediate | `MOV R1, 5` | the value itself |
| Register | `MOV R1, R2` | value in a register |
| Direct | `LOAD R1, [200]` | value at address 200 |
| Indirect | `LOAD R1, [R2]` | address is in R2 (a pointer) |
| Indexed | `LOAD R1, [R2 + 8]` | base plus offset (array item, object field) |

:::example Encoding an instruction
A 32-bit instruction has a 6-bit operation code and two 5-bit register fields. How many operations and registers can exist, and how big can the immediate value be?
2^{6} = 64 operations. 2^{5} = 32 registers. Remaining bits: 32 − 6 − 10 = 16, so a signed immediate goes from −32 768 to 32 767.
:::

?? Which addressing mode suits marks[i] in a loop, and why?
>> **Indexed**. The base register holds the array's start and the offset moves with i, so the same instruction works on every pass.

# Pipelining | 30
Doing laundry, you do not wait for the first load to dry before washing the second. A pipeline overlaps instructions in the same way.

```diagram Five-stage pipeline: one instruction finishes every cycle once it is full
size 620 200
text 45 25 "Cycle" small
cells 90 10 "1|2|3|4|5|6|7|8" w=62 h=26
text 45 60 "I1"
cells 90 45 "IF|ID|EX|MEM|WB" w=62 h=30 on=0,1,2,3,4
text 45 98 "I2"
cells 152 83 "IF|ID|EX|MEM|WB" w=62 h=30
text 45 136 "I3"
cells 214 121 "IF|ID|EX|MEM|WB" w=62 h=30 on=0,1,2,3,4
text 45 174 "I4"
cells 276 159 "IF|ID|EX|MEM|WB" w=62 h=30
```
IF fetch, ID decode, EX execute, MEM memory, WB write back.

**Time for n instructions with k stages = k + (n − 1) cycles.** Without a pipeline it is n × k.

:::example Speed-up
100 instructions, 5 stages. Pipelined: 5 + 99 = 104 cycles. Not pipelined: 500. Speed-up = 500 / 104 ≈ **4.8**. As n grows it approaches 5, the number of stages.
:::

:::why Pipelining does not make one instruction faster
Each instruction still takes 5 cycles from start to finish (**latency**). What improves is how many finish per second (**throughput**).
:::

### Hazards
| Hazard | Cause | Cure |
|---|---|---|
| Structural | two instructions need the same hardware | more hardware, separate caches |
| Data | an instruction needs a result that is not ready | forwarding, or a stall |
| Control | a branch: which instruction comes next? | branch prediction |

:::example Data hazard
```asm
ADD R1, R2, R3     ; R1 is written in stage 5
SUB R4, R1, R5     ; R1 is needed in stage 3
```
**Forwarding** sends the ALU output straight back to the ALU input, so there is no delay. But if the first instruction is a LOAD, the value only arrives at the end of MEM, so **one stall cycle** is needed even with forwarding. This is the load-use hazard.
:::

### Branch prediction
The CPU guesses which way a branch goes and carries on. If wrong, it throws the work away. A 2-bit predictor changes its mind only after two wrong guesses, so a loop costs one mistake at the end instead of two.

?? A 4-stage pipeline runs 50 instructions with 6 stall cycles. How many cycles?
>> 4 + 49 + 6 = **59**.

# Cache memory | 35
Cache keeps copies of recently used memory **blocks** close to the CPU. A request found in cache is a **hit**. Otherwise it is a **miss**, and a whole block is brought in.

### Average memory access time
**AMAT = hit time + miss rate × miss penalty**

:::example
Hit time 1 ns, miss rate 5%, penalty 100 ns. AMAT = 1 + 0.05 × 100 = **6 ns**. Reducing the miss rate to 2% gives 3 ns, twice as fast from a tiny change.
:::

### Splitting an address (direct-mapped)

```diagram A 16-bit address for a cache with 64 lines of 16 bytes
size 560 100
cells 30 20 "Tag (6 bits)" w=180 h=40 on2=0
cells 210 20 "Index (6 bits)" w=180 h=40 on=0
cells 390 20 "Offset (4 bits)" w=140 h=40
text 120 82 "which block is it?" small
text 300 82 "which line to look in" small
text 460 82 "which byte" small
```
- Offset bits = log_{2}(block size) = log_{2} 16 = 4.
- Index bits = log_{2}(number of lines) = log_{2} 64 = 6.
- Tag bits = the rest = 16 − 6 − 4 = 6.

:::why Why the tag is needed
Many memory blocks share the same line, because only the index bits choose the line. The tag records which of them is there now.
:::

| Mapping | A block can go in | Good | Bad |
|---|---|---|---|
| Direct | exactly one line | simple, quick | two busy blocks may fight for one line |
| Set-associative | any line of one set | good balance | slightly slower |
| Fully associative | any line | fewest conflicts | expensive |

### The three kinds of miss
**Compulsory** (first use), **capacity** (cache too small), **conflict** (blocks compete for the same place).

### Writing
- **Write-through**: write to cache and memory together. Simple, more traffic.
- **Write-back**: write to cache only and mark the line **dirty**. Copy to memory when it is replaced. Faster.

:::real Loop order matters
C++ stores a matrix row by row. Going along rows uses each block fully. Going down columns jumps to a new block every time. Same Big-O, but the row version can be several times faster on a large matrix.
:::

?? A 32 KB direct-mapped cache has 64-byte blocks and 32-bit addresses. Find the tag, index and offset sizes.
>> Offset: log_{2} 64 = 6. Lines: 32 768 / 64 = 512, so index = 9. Tag = 32 − 9 − 6 = **17**.

# Performance and parallelism | 25
### The performance equation
**CPU time = instructions × CPI × clock period**

CPI is the average number of cycles per instruction. Clock period = 1 / clock rate.

:::example Which computer is faster?
A: 2 GHz, CPI 2. B: 3 GHz, CPI 4. Same program of one billion instructions.
A: 10^{9} × 2 / (2 × 10^{9}) = **1 s**. B: 10^{9} × 4 / (3 × 10^{9}) = 1.33 s.
A wins with a slower clock. Clock rate alone proves nothing.
:::

### Average CPI
| Type | Share | Cycles | Share × cycles |
|---|---|---|---|
| ALU | 50% | 1 | 0.5 |
| Load/store | 30% | 3 | 0.9 |
| Branch | 20% | 2 | 0.4 |
| **Average** | | | **1.8** |

### Amdahl's law
If a fraction p of the work can be sped up by a factor s:
**Speed-up = 1 / ((1 − p) + p / s)**

:::example
90% of a program can run in parallel on 10 cores. Speed-up = 1 / (0.1 + 0.09) = **5.26**, not 10. Even with infinitely many cores the limit is 1 / 0.1 = 10.
:::

:::why The lesson of Amdahl
The part you cannot improve ends up controlling everything. Work on the common case first, and expect smaller and smaller returns.
:::

### Kinds of parallelism
- **Instruction level**: pipelines, several instructions started per cycle.
- **SIMD**: one instruction on many values (graphics, GPUs).
- **Multicore**: separate programs or threads at the same time.

?? 40% of a program is made 4 times faster. Overall speed-up?
>> 1 / (0.6 + 0.4/4) = 1 / 0.7 = **1.43**.

# Tasks
## Trace assembly | Easy | 7 marks
State the final values of R0, R1 and R2, and say what the program calculates.
```asm
        MOV R0, 1
        MOV R1, 4
        MOV R2, 0
loop:   MUL R0, R0, R1
        SUB R1, R1, 1
        ADD R2, R2, 1
        CMP R1, 0
        JG  loop
```
### Solution
| Pass | R0 | R1 | R2 |
|---|---|---|---|
| start | 1 | 4 | 0 |
| 1 | 4 | 3 | 1 |
| 2 | 12 | 2 | 2 |
| 3 | 24 | 1 | 3 |
| 4 | 24 | 0 | 4 |

R0 = **24**, R1 = **0**, R2 = **4**. It calculates 4! (4 factorial), and R2 counts the passes.
### Marking key
- 3 | Trace table with correct rows
- 1 | R0 = 24
- 1 | R1 = 0
- 1 | R2 = 4
- 1 | Identifies factorial

## Pipeline timing | Medium | 10 marks
A 5-stage pipeline has a 2 ns clock. It runs 200 instructions, and 15% of them cause one stall each. (a) Total cycles. (b) Total time. (c) Speed-up over a machine with no pipeline and 5 cycles of 2 ns per instruction. (d) Why is it not 5?
### Solution
(a) Stalls = 0.15 × 200 = 30. Cycles = 5 + 199 + 30 = **234**.
(b) 234 × 2 = **468 ns**.
(c) No pipeline: 200 × 5 × 2 = 2000 ns. Speed-up = 2000 / 468 = **4.27**.
(d) The pipeline takes 4 cycles to fill, and 30 cycles are lost to stalls.
### Marking key
- 1 | 30 stalls
- 2 | Formula k + (n − 1) + stalls
- 1 | 234 cycles
- 1 | 468 ns
- 1 | 2000 ns without a pipeline
- 2 | Speed-up 4.27
- 2 | Mentions fill time and stalls

## Cache address and AMAT | Hard | 12 marks
A direct-mapped cache holds 4 KB of data in 32-byte blocks. Addresses are 20 bits. (a) Find the offset, index and tag sizes. (b) For address 0x1A2B4 find each field in decimal. (c) Hit time 2 ns, miss rate 8%, penalty 75 ns. Find the AMAT. (d) What miss rate gives an AMAT of 5 ns?
### Solution
(a) Offset = log_{2} 32 = **5**. Lines = 4096 / 32 = 128, so index = **7**. Tag = 20 − 7 − 5 = **8**.

(b) 0x1A2B4 = 0001 1010 0010 1011 0100. Tag (first 8) = 0001 1010 = **26**. Index (next 7) = 0010 101 = **21**. Offset (last 5) = 10100 = **20**.
Check: 26 × 4096 + 21 × 32 + 20 = 106496 + 672 + 20 = 107188 = 0x1A2B4. ✓

(c) 2 + 0.08 × 75 = **8 ns**.

(d) 5 = 2 + m × 75, so m = 3 / 75 = **4%**.
### Marking key
- 1 | Offset 5
- 1 | Index 7
- 1 | Tag 8
- 1 | Address written in binary
- 1 | Tag value 26
- 1 | Index value 21
- 1 | Offset value 20
- 2 | AMAT 8 ns with formula
- 3 | Rearranged correctly to 4%

## Amdahl in practice | Medium | 7 marks
A program spends 70% of its time on graphics and 30% on file reading. Option 1 makes graphics 5 times faster. Option 2 makes file reading 100 times faster. Which is better? What is the greatest speed-up possible from improving graphics alone?
### Solution
Option 1: 1 / (0.3 + 0.7/5) = 1 / 0.44 = **2.27**.
Option 2: 1 / (0.7 + 0.3/100) = 1 / 0.703 = **1.42**.
Option 1 wins, because it improves the larger share.
Limit for graphics: 1 / 0.3 = **3.33**.
### Marking key
- 2 | Option 1 = 2.27
- 2 | Option 2 = 1.42
- 1 | Chooses option 1 with a reason
- 2 | Limit 3.33

# Quiz
Q. The program counter holds
- The current result
* The address of the next instruction
- The number of programs
- The clock speed
! It is increased during fetch.

Q. Pipelining mainly improves
- Latency of one instruction
* Throughput
- Memory size
- Clock accuracy
! More instructions finish per second, but each one takes as long as before.

Q. A cache with 128 lines needs how many index bits?
- 5
- 6
* 7
- 8
! 2 to the power 7 is 128.

Q. Hit time 1 ns, miss rate 10%, penalty 50 ns. AMAT is
- 5 ns
* 6 ns
- 51 ns
- 10 ns
! 1 + 0.1 × 50 = 6.

Q. A branch in a pipeline causes a
- Structural hazard
- Data hazard
* Control hazard
- Cache miss
! The CPU does not yet know which instruction comes next.

Q. If 50% of a program cannot be made parallel, the greatest speed-up is
- 1.5
* 2
- 50
- Unlimited
! 1 / 0.5 = 2.

Q. RISC machines access memory
* Only with load and store instructions
- With every instruction
- Never
- Only during decode
! Arithmetic works on registers only.

Q. A write-back cache updates main memory
- On every write
* When a changed line is replaced
- Never
- At start-up
! The dirty bit records that the line must be saved.
