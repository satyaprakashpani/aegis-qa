"""
Swap Two Numbers using a Third Variable
a= 1, b = 20
O/p b = 1 and a =20
"""

a = int(input("Enter the value of a: "))
b = int(input("Enter the value of b: "))

c = a
a = b
b = c   

print("After swapping: a =", a, "b =", b)