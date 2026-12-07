# DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.

marks = 72
if marks >= 90:
    grade = "A"
elif marks >= 60:
    grade = "B"
else:
    grade = "C"
print("Grade:", grade)

# for loop with range
for i in range(1, 6):
    if i == 4:
        continue          # skip 4
    print("i =", i)

# while loop with break
n = 1
while True:
    n *= 2
    if n > 50:
        break
print("First power of two above 50:", n)
