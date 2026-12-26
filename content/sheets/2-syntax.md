Python, C++ and Java side by side
| Task | Python | C++ | Java |
|---|---|---|---|
| Variable | `x = 5` | `int x = 5;` | `int x = 5;` |
| Print | `print(x)` | `cout << x << endl;` | `System.out.println(x);` |
| Read a number | `x = int(input())` | `cin >> x;` | `x = sc.nextInt();` |
| If | `if x > 0:` | `if (x > 0) { }` | `if (x > 0) { }` |
| Else if | `elif x == 0:` | `else if (x == 0) { }` | `else if (x == 0) { }` |
| Count loop | `for i in range(n):` | `for (int i=0; i<n; i++)` | `for (int i=0; i<n; i++)` |
| Condition loop | `while x > 0:` | `while (x > 0) { }` | `while (x > 0) { }` |
| Function | `def f(a):` | `int f(int a) { }` | `static int f(int a) { }` |
| List | `a = [1, 2]` | `vector<int> a = {1, 2};` | `List<Integer> a = new ArrayList<>();` |
| Add to list | `a.append(3)` | `a.push_back(3);` | `a.add(3);` |
| Length | `len(a)` | `a.size()` | `a.size()` |
| Dictionary | `d = {}` | `map<string,int> d;` | `Map<String,Integer> d = new HashMap<>();` |
| And, or, not | `and  or  not` | `&&  ¦¦  !` | `&&  ¦¦  !` |
| Whole division | `7 // 2` | `7 / 2` | `7 / 2` |
| Comment | `# note` | `// note` | `// note` |
| Nothing | `None` | `nullptr` | `null` |
### Python extras worth knowing
| Code | Result |
|---|---|
| `a[1:4]` | items 1, 2, 3 |
| `a[-1]` | last item |
| `a[::-1]` | reversed copy |
| `[x*x for x in a if x > 0]` | squares of the positive items |
| `sorted(a, reverse=True)` | new list, largest first |
| `"a,b".split(",")` | `['a', 'b']` |
| `f"{x:.2f}"` | x with 2 decimals |
