> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Variables and Data Types

A variable is a name bound to a value. Python infers the type.

```python
age = 20          # int
price = 99.5      # float
name = "Asha"     # str
passed = True     # bool
```

| Type | Example | Mutable? |
|---|---|---|
| int | `42` | No |
| float | `3.14` | No |
| str | `"hi"` | No |
| bool | `True` | No |
| list | `[1, 2]` | Yes |

## Conversion
`int("5")`, `str(5)`, `float("2.5")`. Use `type(x)` to inspect a value.

## Common mistake
`input()` always returns a string, so convert it before doing arithmetic.
