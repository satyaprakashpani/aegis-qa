"""
Write a program that prints a multiplication table for a given number using printf formatting.

Example 1
Input
3
Output
3 x 1 = 3
3 x 2 = 6
3 x 3 = 9
3 x 4 = 12
3 x 5 = 15
3 x 6 = 18
3 x 7 = 21
3 x 8 = 24
3 x 9 = 27
3 x 10 = 30
Prints formatted multiplication table
Example 2
Input
5
Output
5 x 1 = 5
5 x 2 = 10
5 x 3 = 15
5 x 4 = 20
5 x 5 = 25
5 x 6 = 30
5 x 7 = 35
5 x 8 = 40
5 x 9 = 45
5 x 10 = 50
"""
number = int(input("Enter a number to print its multiplication table: "))
for i in range(1, 11):
    print(f"{number} x {i} = {number * i}")
