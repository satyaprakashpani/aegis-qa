"""
Swap Two Numbers without using a Third Variable
a= 1, b = 20
O/p b = 1 and a =20
"""

a = int(input("Enter the value of a: "))
b = int(input("Enter the value of b: "))

a = a + b
b = a - b
a = a - b

print("After swapping: a =", a, "b =", b)
