Big-O and data structures
### Cost of common operations (average)
| Structure | Access | Search | Insert | Delete | Remember |
|---|---|---|---|---|---|
| Array | O(1) | O(n) | O(n) | O(n) | shifting is the cost |
| Sorted array | O(1) | O(log n) | O(n) | O(n) | binary search |
| Linked list | O(n) | O(n) | O(1) | O(1) | insert and delete at a known node |
| Stack, queue | – | – | O(1) | O(1) | one end, or both ends |
| Hash table | – | O(1) | O(1) | O(1) | worst case O(n) |
| Balanced BST | – | O(log n) | O(log n) | O(log n) | keeps sorted order |
| Binary heap | – | O(n) | O(log n) | O(log n) | smallest or largest in O(1) |
### Sorting
| Algorithm | Best | Average | Worst | Memory | Stable |
|---|---|---|---|---|---|
| Bubble | n | n^{2} | n^{2} | 1 | yes |
| Selection | n^{2} | n^{2} | n^{2} | 1 | no |
| Insertion | n | n^{2} | n^{2} | 1 | yes |
| Merge | n log n | n log n | n log n | n | yes |
| Quick | n log n | n log n | n^{2} | log n | no |
| Heap | n log n | n log n | n log n | 1 | no |
### Graphs (V vertices, E edges)
| Algorithm | Cost | Use |
|---|---|---|
| BFS | O(V + E) | fewest edges |
| DFS | O(V + E) | cycles, ordering, components |
| Dijkstra (heap) | O((V + E) log V) | shortest path, no negative edges |
| Bellman-Ford | O(VE) | shortest path with negative edges |
| Kruskal | O(E log E) | minimum spanning tree |
### Growth order
1 < log n < √n < n < n log n < n^{2} < n^{3} < 2^{n} < n!
