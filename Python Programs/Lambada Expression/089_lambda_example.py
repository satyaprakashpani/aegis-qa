multiply = lambda a, b: a * b
total = lambda a, b, c: a + b + c
print("Multiple using lambda: ",multiply(3, 4))
print("Sum of 3 nos using lambda: ",total(3, 4, 15))


triple_short = lambda number: number * 3

print(triple_short("3"))

#
s = "3"
i = int(s)
print(type(i))

triple = lambda s: s*3
print("triple",triple("a"))