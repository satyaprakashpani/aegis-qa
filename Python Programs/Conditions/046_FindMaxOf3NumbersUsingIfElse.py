num1 = int(input("Enter the num1\n"))  # 5 , # 10
num2 = int(input("Enter the num2\n"))  # 3 , # 12
num3 = int(input("Enter the num3\n"))  # 2 , # 11


result = max(num1,num2,num3)
print("Maximum between", num1, "and", num2, "and", num3, "is", result, "using max() function")

if num1== num2 and num1==num3:
    print("All numbers are equal")
elif num1>= num2 and num1>=num3:
    print("Maximum between", num1, "and", num2, "and", num3, "is", num1, "using if else")
elif num2>=num1 and num2>=num3:
    print("Maximum between", num1, "and", num2, "and", num3, "is", num2, "using if else")
else:
    print("Maximum between", num1, "and", num2, "and", num3, "is", num3, "using if else")