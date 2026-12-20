user_input = int(input("Enter a number: "))

if user_input % 2 == 0:
    print("Even")
else:
    print("Odd")


# Alternate way of doing this via lambda
print((lambda num: "Even" if num % 2 == 0 else "Odd")(
    int(input("Enter a number: "))
))  