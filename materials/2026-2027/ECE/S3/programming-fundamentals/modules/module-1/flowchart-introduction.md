> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Flowchart Introduction

| Symbol | Meaning |
|---|---|
| Oval | Start / End |
| Parallelogram | Input / Output |
| Rectangle | Process (calculation) |
| Diamond | Decision (yes/no) |
| Arrow | Flow direction |

## Example: is a number even or odd?
```
[Start]
   |
[Read n]
   |
<n % 2 == 0 ?> --Yes--> [Print "Even"] --\
   |                                        |
   No                                       |
   |                                        |
[Print "Odd"] ------------------------------+
                                            |
                                         [End]
```

Rules: one start, at least one end, every decision has two labelled exits.
