"""
Write a program that takes three sides of a triangle and classifies it as Equilateral, Isosceles, or Scalene.

Input1

10 10 15

Output1

Isosceles



Input2

5 5 5

Output2

Equilateral



Input - 10,15,20

Scalene
"""

a= int(input("Enter first side of triangle: "))
b= int(input("Enter second side of triangle: "))   
c= int(input("Enter third side of triangle: "))

if a==b and b==c:
    print("Equilateral")    
elif a==b or b==c or a==c:
    print("Isosceles")
else:
    print("Scalene")    
    
