> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Functions

```c
int square(int x);          /* declaration (prototype) */

int main(void) {
    int r = square(5);      /* call */
    return 0;
}

int square(int x) {         /* definition */
    return x * x;
}
```

- **Parameters** are passed by value; the function gets a copy.
- Use pointers to let a function change the caller's variable.
- A function should do one job and have a clear name.
- **Recursion**: a function that calls itself needs a base case.
