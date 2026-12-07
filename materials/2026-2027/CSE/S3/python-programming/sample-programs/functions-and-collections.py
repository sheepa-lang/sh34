# DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.

def average(numbers):
    """Return the mean of a non-empty list."""
    return sum(numbers) / len(numbers)

scores = [78, 91, 66, 85]          # list (mutable, ordered)
point = (3, 4)                     # tuple (immutable)
unique_tags = {"db", "sql", "db"}  # set (no duplicates)
student = {"name": "Asha", "year": 2}  # dict (key -> value)

scores.append(70)
print("Average:", round(average(scores), 2))
print("Tuple x, y:", point[0], point[1])
print("Unique tags:", sorted(unique_tags))
student["branch"] = "CSE"
for key, value in student.items():
    print(key, "->", value)

squares = [x * x for x in range(1, 6)]   # list comprehension
print("Squares:", squares)
