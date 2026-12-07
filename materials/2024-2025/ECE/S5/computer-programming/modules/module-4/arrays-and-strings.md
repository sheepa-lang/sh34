> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Arrays and Strings

```c
int marks[5] = {70, 82, 65, 90, 77};   /* indexes 0..4 */
int grid[2][3] = {{1,2,3},{4,5,6}};
char name[] = "Asha";                  /* ends with '\0' */
```

- C does **not** check array bounds; going past the end is undefined behaviour.
- A string is a `char` array terminated by `'\0'`.
- Useful functions from `<string.h>`: `strlen`, `strcpy`, `strcmp`, `strcat`.
- Arrays are passed to functions as pointers, so also pass the length.
