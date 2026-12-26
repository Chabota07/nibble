---
id: dsa
title: Data Structures and Algorithms
order: 3
level: Year 2
area: Programming
summary: Choose the right way to store data and the fastest way to process it. Big-O, linked lists, stacks, queues, trees, hash tables, sorting, graphs and dynamic programming.
outcomes: Work out the Big-O cost of code; Pick a data structure and defend the choice; Trace the main sorting algorithms; Walk a tree and a graph by hand; Recognise when dynamic programming applies
prereq: programming
---
# Measuring speed with Big-O | 30
Timing a program with a stopwatch tells you about your laptop, not about the algorithm. **Big-O** describes how the number of steps **grows** when the input grows.

```diagram Steps needed as n grows. Shape matters far more than the starting point
size 620 270
axes 60 30 500 200 0 20 0 100 "n (input size)" "steps"
plot "x*x" 0 10 b
plot "x*Math.log2(x)" 1 20 c
plot "x" 0 20 a
plot "Math.log2(x)" 1 20 a dash
dot 9.4 88 "n²" dx=10 dy=0
dot 19 80.7 "n log n" dx=-70 dy=-12
dot 19 19 "n" dx=6 dy=-10
dot 19 4.2 "log n" dx=-10 dy=-12
```

### Rules for finding Big-O
1. Count steps in terms of n.
2. Keep only the fastest-growing term.
3. Drop constant multipliers.

:::example From code to Big-O
```py
total = 0                 # 1 step
for x in a:               # n times
    total = total + x     # 1 step each
for x in a:               # n times
    for y in a:           # n times each
        print(x, y)       # n × n steps
```
Total = 1 + n + n^{2}. When n = 1000 the n^{2} part is 1 000 000 and the n part is 1 000, which is 0.1%. So we keep only n^{2}: the code is **O(n^{2})**.
:::

| Big-O | Name | Steps for n = 1 000 000 | Example |
|---|---|---|---|
| O(1) | constant | 1 | read a[5] |
| O(log n) | logarithmic | about 20 | binary search |
| O(n) | linear | 1 million | find the largest |
| O(n log n) | linearithmic | about 20 million | merge sort |
| O(n^{2}) | quadratic | 1 million million | compare every pair |
| O(2^{n}) | exponential | impossible | try every subset |

:::why Where log n comes from
log_{2} n answers "how many times can I halve n before reaching 1?" Halve 1 000 000 about 20 times and you are at 1. Any algorithm that throws away half of the remaining work at each step is O(log n).
:::

### Linear search and binary search

```py run
def binary_search(a, target):
    low = 0
    high = len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1      # throw away the left half
        else:
            high = mid - 1     # throw away the right half
    return -1

print(binary_search([3, 8, 15, 21, 34, 40, 57], 34))
```
Trace for 34: low 0, high 6, mid 3 holds 21, too small. Now low 4, high 6, mid 5 holds 40, too big. Now low 4, high 4, mid 4 holds 34, found. Three looks instead of five.

:::mistakes
- Binary search on an **unsorted** list. Throwing away half is only safe when the order tells you which half is useless.
- Saying two loops one after another are O(n^{2}). They add (n + n), so it is O(n). Only **nested** loops multiply.
:::

?? What is the Big-O of a loop where i starts at 1 and doubles until it passes n?
>> i takes the values 1, 2, 4, 8 … so it needs about log_{2} n steps. **O(log n)**.

# Arrays and linked lists | 25
An **array** keeps items side by side. A **linked list** scatters them in memory, and each node holds the address of the next.

```diagram Inserting 15 into a linked list changes only two arrows
size 640 170
box h 45 45 "head" b
box a 150 45 "10" a w=60
box b 290 45 "20" a w=60
box c 430 45 "30" a w=60
plain n 550 45 "null" w=60
box x 220 130 "15" b w=60
edge h a
edge a b dash c
edge b c
edge c n
edge a x "1" b
edge x b "2" b
```

| Operation | Array | Linked list | Why |
|---|---|---|---|
| Read item i | O(1) | O(n) | an array calculates the address, a list must walk |
| Insert at front | O(n) | O(1) | an array shifts everything right |
| Insert after a known node | O(n) | O(1) | the list only changes arrows |
| Memory | compact | extra pointer per item | |

```py run
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None

    def add_front(self, value):
        node = Node(value)
        node.next = self.head    # step 1: new node points at old first
        self.head = node         # step 2: head points at new node

    def show(self):
        current = self.head
        parts = []
        while current is not None:
            parts.append(str(current.value))
            current = current.next
        return " -> ".join(parts)

lst = LinkedList()
for v in [30, 20, 10]:
    lst.add_front(v)
print(lst.show())
```

:::why Why the order of the two steps matters
If you set `self.head = node` first, you lose the only reference to the old list and all of it is gone. The general rule: **connect the new node before you break the old link**.
:::

?? You read items by position a million times and rarely insert. Array or linked list?
>> Array. Reads by position are O(1). A linked list would walk up to n nodes on each read.

# Stacks and queues | 20
Both are lists with strict rules about which end you may use.

```diagram A stack removes the newest item. A queue removes the oldest
size 620 230
text 130 20 "Stack: last in, first out" bold
box s3 130 70 "C" b w=90
box s2 130 110 "B" w=90
box s1 130 150 "A" w=90
plain pu 36 70 "push" w=56 h=26
plain po 240 70 "pop" w=60 h=26
edge s3 po b
line 60 70 82 70 arrow
text 450 20 "Queue: first in, first out" bold
cells 370 90 "A|B|C" w=52 h=44 on2=0 id=q
plain ou 315 185 "leave (front)" w=100 h=28
plain in 575 185 "join (back)" w=88 h=28
edge q0 ou b
edge in q2
```

| | Stack | Queue |
|---|---|---|
| Add | push on top | enqueue at back |
| Remove | pop from top | dequeue from front |
| Used for | undo, function calls, checking brackets | printers, CPU scheduling, breadth-first search |

:::example Checking brackets with a stack
**Problem.** Is `{ [ ( ) ] }` balanced?
**Idea.** The most recently opened bracket must be the first one closed. "Most recent first" is exactly a stack.
```py run
def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if len(stack) == 0 or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0

print(balanced("{[()]}"))
print(balanced("([)]"))
print(balanced("(("))
```
The last line of the function matters. `((` never finds a wrong match, but two brackets are still waiting.
:::

### Circular queue
An array queue that only moves forward runs out of space even when the front is empty. The fix is to wrap round: `back = (back + 1) % size`. The remainder operator turns a straight line into a circle.

?? Push 1, push 2, pop, push 3, push 4, pop, pop. What remains on the stack?
>> [1, 2] → pop 2 → [1] → [1, 3, 4] → pop 4 → pop 3 → **[1]**.

# Trees and binary search trees | 30
A **tree** is a structure with one root, where each node has children and no loops. In a **binary search tree** (BST), everything in the left subtree is smaller than the node and everything in the right subtree is larger.

```diagram BST made by inserting 50, 30, 70, 20, 40, 60, 80
size 560 230
circle a 280 35 "50" b
circle b 160 110 "30"
circle c 400 110 "70"
circle d 90 190 "20"
circle e 230 190 "40"
circle f 330 190 "60"
circle g 470 190 "80"
edge a b
edge a c
edge b d
edge b e
edge c f
edge c g
```

**Searching for 60**: 60 > 50, go right. 60 < 70, go left. Found in 3 looks. Each step drops a whole subtree, just like binary search.

### Three ways to walk a tree

| Walk | Order | Result for the tree above | Use |
|---|---|---|---|
| Pre-order | node, left, right | 50 30 20 40 70 60 80 | copy a tree |
| In-order | left, node, right | 20 30 40 50 60 70 80 | sorted output |
| Post-order | left, right, node | 20 40 30 60 80 70 50 | delete a tree, evaluate expressions |

```py run
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

def insert(root, key):
    if root is None:
        return Node(key)
    if key < root.key:
        root.left = insert(root.left, key)
    else:
        root.right = insert(root.right, key)
    return root

def in_order(root):
    if root is None:
        return []
    return in_order(root.left) + [root.key] + in_order(root.right)

root = None
for k in [50, 30, 70, 20, 40, 60, 80]:
    root = insert(root, k)
print(in_order(root))
```

:::why Why in-order gives sorted output
At any node, everything smaller is on the left and everything larger is on the right. Printing left, then the node, then right therefore prints smaller, middle, larger. The same is true inside each subtree, so the whole list is sorted.
:::

### When a BST goes bad
Insert 1, 2, 3, 4, 5 in order and every node goes right. The tree becomes a linked list and search becomes O(n). **AVL** and **red-black** trees rotate nodes to keep the height near log n, which guarantees O(log n).

### Heaps
A **max-heap** keeps the largest item at the root: every parent ≥ its children. It is stored in an array where the children of index i sit at 2i + 1 and 2i + 2. Use it for priority queues.

?? To delete 50 (two children) from the BST above, which node can take its place?
>> The smallest node of the right subtree, **60**, called the in-order successor. (The largest of the left subtree, 40, also works.) Either one keeps "left smaller, right larger" true.

# Hash tables | 20
A hash table finds an item in O(1) on average. The trick is to **calculate** where the item lives instead of searching for it.

```diagram A hash function turns the key into a slot number
size 620 220
box k1 70 50 "\"Mary\""
box k2 70 110 "\"John\""
box k3 70 170 "\"Peter\""
box h 235 110 "hash(key) % 5" a
cells 380 20 "0" w=40 h=34
cells 380 56 "1" w=40 h=34 id=s1
cells 380 92 "2" w=40 h=34
cells 380 128 "3" w=40 h=34 id=s3
cells 380 164 "4" w=40 h=34
box m 500 73 "Mary" w=70
box j 475 145 "John" w=66
box p 570 145 "Peter" w=66 b
edge k1 h
edge k2 h
edge k3 h
edge h s10
edge h s30
edge s10 m
edge s30 j
edge j p
```

When two keys land in the same slot, that is a **collision**. Two common answers:
- **Chaining**: each slot holds a small list (shown above).
- **Open addressing**: look for the next free slot. **Linear probing** tries slot + 1, slot + 2, …

:::example Linear probing by hand
Table size 7, hash = key % 7. Insert 10, 24, 5, 17.
- 10 % 7 = 3, slot 3.
- 24 % 7 = 3, taken, try 4. Slot 4.
- 5 % 7 = 5, slot 5.
- 17 % 7 = 3, taken; 4 taken; 5 taken; slot 6.

Table: slots 3 to 6 hold 10, 24, 5, 17. Notice the block growing. This is **clustering**, the weakness of linear probing.
:::

:::why Why tables must not get too full
**Load factor** = items ÷ slots. As it approaches 1, collisions become common and each lookup walks further. Most libraries double the table and re-insert everything when the load factor passes about 0.75 (chaining) or 0.5 to 0.7 (probing).
:::

?? Why can you not print the contents of a hash table in sorted order cheaply?
>> Hashing deliberately scatters keys, so nearby keys land far apart. You would have to sort them first, O(n log n). If you need order, use a balanced BST.

# Sorting algorithms | 35

### Insertion sort
Works like arranging cards in your hand. Take the next item and slide it left until it fits.

| Pass | List | Action |
|---|---|---|
| start | 5 2 4 1 | |
| 1 | 2 5 4 1 | 2 slides past 5 |
| 2 | 2 4 5 1 | 4 slides past 5 |
| 3 | 1 2 4 5 | 1 slides past all |

### Merge sort
Split in half, sort each half, then merge two sorted halves by repeatedly taking the smaller front item.

```diagram Merge sort: split until single items, then merge upward
size 620 290
cells 230 10 "38|27|43|3" w=40
cells 130 80 "38|27" w=40
cells 410 80 "43|3" w=40
cells 100 150 "38" w=40
cells 200 150 "27" w=40
cells 380 150 "43" w=40
cells 480 150 "3" w=40
cells 130 215 "27|38" w=40 on=0,1
cells 410 215 "3|43" w=40 on=0,1
text 310 236 "merge takes the smaller\nfront item each time" small
line 270 46 180 78 arrow
line 350 46 440 78 arrow
line 160 116 125 148 arrow
line 185 116 215 148 arrow
line 440 116 405 148 arrow
line 465 116 495 148 arrow
line 125 186 155 213 arrow
line 215 186 185 213 arrow
line 405 186 435 213 arrow
line 495 186 465 213 arrow
text 310 280 "final merge gives 3 27 38 43" bold
```

```py run
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    result = []
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i = i + 1
        else:
            result.append(right[j])
            j = j + 1
    return result + left[i:] + right[j:]

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
```

:::why Why merge sort is O(n log n)
Halving n reaches single items after log_{2} n levels. On every level, merging touches all n items once. So n work × log n levels = n log n.
:::

### Quick sort
Pick a **pivot**, put smaller items on its left and larger on its right, then sort each side. The pivot is then in its final place.

| Algorithm | Best | Average | Worst | Extra memory | Stable |
|---|---|---|---|---|---|
| Bubble | O(n) | O(n^{2}) | O(n^{2}) | O(1) | yes |
| Selection | O(n^{2}) | O(n^{2}) | O(n^{2}) | O(1) | no |
| Insertion | O(n) | O(n^{2}) | O(n^{2}) | O(1) | yes |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | yes |
| Quick | O(n log n) | O(n log n) | O(n^{2}) | O(log n) | no |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | no |

**Stable** means equal items keep their original order. It matters when you sort students by surname and then by mark, and want ties to stay in surname order.

:::tip See it move
Open the [sorting visualiser](#/tools/sorting) and step through each algorithm with your own numbers.
:::

?? When does quick sort hit its O(n²) worst case?
>> When the pivot is always the smallest or largest item, for example choosing the first item of an already sorted list. Each split then removes only one item. A random or middle pivot avoids this in practice.

# Graphs | 35
A **graph** is a set of vertices joined by edges. Roads, friendships and web links are all graphs.

### Storing a graph
- **Adjacency list**: for each vertex, a list of neighbours. Good when edges are few.
- **Adjacency matrix**: a grid where cell (i, j) says whether an edge exists. Fast to check, but uses n^{2} memory.

### Breadth-first and depth-first search

```diagram BFS from A visits level by level: A, then B C, then D E, then F
size 560 220
circle A 60 110 "A" b
circle B 200 50 "B" a
circle C 200 170 "C" a
circle D 340 50 "D"
circle E 340 170 "E"
circle F 480 110 "F"
edge A B none
edge A C none
edge B D none
edge C E none
edge D F none
edge E F none
edge B C none
```

```py run
graph = {"A": ["B", "C"], "B": ["A", "C", "D"], "C": ["A", "B", "E"],
         "D": ["B", "F"], "E": ["C", "F"], "F": ["D", "E"]}

def bfs(graph, start):
    visited = [start]
    queue = [start]
    while len(queue) > 0:
        node = queue.pop(0)          # oldest first
        for n in graph[node]:
            if n not in visited:
                visited.append(n)
                queue.append(n)
    return visited

def dfs(graph, node, visited):
    visited.append(node)
    for n in graph[node]:
        if n not in visited:
            dfs(graph, n, visited)
    return visited

print("BFS", bfs(graph, "A"))
print("DFS", dfs(graph, "A", []))
```

BFS uses a **queue** and finds the path with the fewest edges. DFS uses a **stack** (here, the recursion) and goes as deep as it can before backing up.

### Dijkstra's shortest path
For roads with different lengths:
1. Set the distance of the start to 0 and all others to infinity.
2. Pick the unvisited vertex with the smallest distance.
3. For each neighbour, if going through this vertex is shorter, update it.
4. Mark it visited. Repeat.

```diagram A weighted graph
size 520 190
circle A 60 95 "A" b
circle B 200 40 "B"
circle C 200 150 "C"
circle D 340 40 "D"
circle E 460 95 "E"
edge A B "4" none
edge A C "1" none
edge C B "2" none
edge B D "5" none
edge C D "8" none
edge D E "3" none
```

:::example Dijkstra from A

| Step | Visit | A | B | C | D | E |
|---|---|---|---|---|---|---|
| 0 | | 0 | ∞ | ∞ | ∞ | ∞ |
| 1 | A | 0 | 4 | 1 | ∞ | ∞ |
| 2 | C | 0 | **3** | 1 | 9 | ∞ |
| 3 | B | 0 | 3 | 1 | **8** | ∞ |
| 4 | D | 0 | 3 | 1 | 8 | 11 |

Going A, C, B costs 1 + 2 = 3, which beats the direct road of 4. The shortest path to E is A, C, B, D, E with length **11**.
:::

:::why Why Dijkstra fails with negative edges
It assumes that once the nearest vertex is chosen, no later path can be shorter. A negative edge could make a longer-looking route cheaper afterwards. Use Bellman-Ford in that case.
:::

?? You want the smallest number of bus changes between two towns. BFS or Dijkstra?
>> **BFS.** Every change counts the same, so the graph is unweighted and the first time BFS reaches the town it has used the fewest edges.

# Greedy and dynamic programming | 30
**Greedy** takes the best-looking option now and never looks back. **Dynamic programming** (DP) solves every small version once, stores the answers, and builds up.

:::example When greedy fails
Coins 1, 3, 4. Make 6 with the fewest coins.
Greedy takes 4, then 1, then 1: **3 coins**. The best answer is 3 + 3: **2 coins**.
:::

### DP in four steps
1. **State**: what does one entry mean? `best[x]` = fewest coins that make x.
2. **Rule**: how do larger answers come from smaller ones? best[x] = 1 + the smallest of best[x − c] for each coin c.
3. **Base**: best[0] = 0.
4. **Order**: fill from small x to large x.

```py run
def fewest_coins(coins, target):
    INF = 999999
    best = [0] + [INF] * target
    for x in range(1, target + 1):
        for c in coins:
            if c <= x and best[x - c] + 1 < best[x]:
                best[x] = best[x - c] + 1
    return best

print(fewest_coins([1, 3, 4], 6))
```

| x | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| best | 0 | 1 | 2 | 1 | 1 | 2 | 2 |

:::why Why storing answers changes everything
Plain recursive Fibonacci recalculates fib(2) thousands of times. It makes about 1.6^{n} calls. Storing each result once makes it n steps. DP applies when a problem has **overlapping subproblems** and an **optimal answer made of optimal smaller answers**.
:::

?? Plain recursive fib(40) takes seconds and the stored version is instant. Why?
>> The plain version makes over 300 million calls, repeating the same small values. The stored version calculates each of fib(0) to fib(40) exactly once.

# Tasks
## Find the Big-O | Easy | 6 marks
Give the Big-O of each and explain in one line.
(a) one loop from 1 to n; (b) a loop of n containing a loop of 100; (c) a loop that divides n by 3 until it reaches 0.
### Solution
- (a) **O(n)**. One step per value.
- (b) 100 × n steps. 100 is a constant, so **O(n)**, not O(n^{2}).
- (c) n is divided by 3 each time, so it takes log_{3} n steps: **O(log n)**. The base of the log is a constant factor, so we drop it.
### Marking key
- 1 | (a) O(n)
- 1 | (a) reason
- 1 | (b) O(n)
- 1 | (b) says the 100 is constant
- 1 | (c) O(log n)
- 1 | (c) links it to repeated division

## BST by hand | Medium | 10 marks
Insert 45, 25, 65, 15, 35, 55, 30 into an empty BST. (a) Draw the tree. (b) Give the three traversals. (c) State its height, counting edges.
### Solution
```diagram The finished tree
size 460 280
circle a 230 30 "45" b
circle b 120 100 "25"
circle c 340 100 "65"
circle d 50 170 "15"
circle e 190 170 "35"
circle f 280 170 "55"
circle g 140 245 "30"
edge a b
edge a c
edge b d
edge b e
edge c f
edge e g
```
30: less than 45, go left; more than 25, go right; less than 35, go left.

- Pre-order: 45 25 15 35 30 65 55
- In-order: 15 25 30 35 45 55 65
- Post-order: 15 30 35 25 55 65 45

Height: the longest path is 45, 25, 35, 30, which has **3** edges.
### Marking key
- 1 | Root is 45
- 3 | All other nodes placed correctly (lose 1 per misplaced node)
- 1 | 30 is the left child of 35
- 1 | Pre-order correct
- 1 | In-order correct
- 1 | Post-order correct
- 2 | Height 3 with the path shown

## Hashing with probing | Medium | 8 marks
A table has 11 slots and uses h(k) = k mod 11 with linear probing. Insert 22, 1, 13, 11, 24, 33. Show the final table and the load factor.
### Solution
| Key | k mod 11 | Tried | Placed in |
|---|---|---|---|
| 22 | 0 | 0 | 0 |
| 1 | 1 | 1 | 1 |
| 13 | 2 | 2 | 2 |
| 11 | 0 | 0, 1, 2, 3 | 3 |
| 24 | 2 | 2, 3, 4 | 4 |
| 33 | 0 | 0, 1, 2, 3, 4, 5 | 5 |

Load factor = 6 ÷ 11 ≈ **0.55**. All six keys sit in one block, a clear case of clustering.
### Marking key
- 1 | Remainders correct
- 1 | First three keys placed without collision
- 1 | 11 placed in slot 3
- 1 | 24 placed in slot 4
- 2 | 33 placed in slot 5 with the probes shown
- 1 | Load factor 0.55
- 1 | Table or list presented clearly

## Shortest route | Hard | 12 marks
Towns and distances: A–B 7, A–C 3, C–B 1, B–D 2, C–D 8, D–E 4, C–E 12. Use Dijkstra from A. Show the table, give the shortest path to E, and state why the algorithm would be unsafe if one road had length −5.
### Solution
| Visit | A | B | C | D | E |
|---|---|---|---|---|---|
| A | 0 | 7 | 3 | ∞ | ∞ |
| C | 0 | 4 | 3 | 11 | 15 |
| B | 0 | 4 | 3 | 6 | 15 |
| D | 0 | 4 | 3 | 6 | 10 |
| E | 0 | 4 | 3 | 6 | 10 |

Path: E came from D, D from B, B from C, C from A. So **A, C, B, D, E = 3 + 1 + 2 + 4 = 10**.

Dijkstra never reopens a visited vertex. A negative road found later could lower a distance that is already treated as final, so the answer could be wrong.
### Marking key
- 1 | Starting distances 0 and infinity
- 1 | Visits in the order A, C, B, D, E
- 1 | B updated from 7 to 4
- 1 | D updated from 11 to 6
- 1 | E updated from 15 to 10
- 2 | Table complete and tidy
- 2 | Path traced back correctly
- 1 | Length 10
- 2 | Explains that visited vertices are treated as final

# Quiz
Q. Binary search needs the data to be
- Unique
* Sorted
- Stored in a linked list
- Numeric
! The order tells you which half can be thrown away.

Q. Which structure would you use for an Undo button?
* Stack
- Queue
- Hash table
- Heap
! Undo reverses the most recent action first.

Q. In-order traversal of a BST gives
- Level order
- Reverse order of insertion
* Sorted order
- Random order
! It prints smaller, then the node, then larger, at every level.

Q. Average lookup time in a hash table is
* O(1)
- O(log n)
- O(n)
- O(n log n)
! The slot is calculated from the key, not searched for.

Q. Which sort is always O(n log n) and stable?
- Quick sort
- Heap sort
* Merge sort
- Selection sort
! Heap sort has the same speed but is not stable.

Q. BFS uses which helper structure?
- Stack
* Queue
- Tree
- Set only
! Oldest first gives level-by-level order.

Q. Inserting sorted data into a plain BST gives a search cost of
- O(1)
- O(log n)
* O(n)
- O(n²)
! The tree becomes a chain with one node per level.

Q. Dynamic programming helps most when
- The input is sorted
* The same subproblems appear again and again
- There is no recursion
- Memory is very limited
! Storing each answer once removes the repeated work.
