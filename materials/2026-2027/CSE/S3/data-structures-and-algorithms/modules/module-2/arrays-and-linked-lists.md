> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Arrays and Linked Lists

## Arrays
Contiguous memory, constant-time access by index. Inserting or deleting in the middle shifts elements, so it costs O(n).

## Singly linked list
Each node holds `data` and a `next` pointer.
```c
struct Node { int data; struct Node *next; };
```

| Operation | Array | Linked list |
|---|---|---|
| Access by index | O(1) | O(n) |
| Insert at front | O(n) | O(1) |
| Insert after known node | O(n) | O(1) |
| Memory | Fixed block | Extra pointer per node |

## Common mistakes
- Forgetting to update `head` when inserting at the front.
- Losing the rest of the list by overwriting `next` too early.
- Not freeing nodes after deletion.
