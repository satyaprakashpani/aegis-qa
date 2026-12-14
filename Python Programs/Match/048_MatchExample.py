day = int(input("Enter the day of the week (1-7): "))

match day:
    case 1: 
        print("Monday")
    case 2: 
        print("Tuesday")
    case 3: 
        print("Wednesday")
    case 4: 
        print("Thursday")
    case 5: 
        print("Friday")
    case 6: 
        print("Saturday")
    case 7: 
        print("Sunday")
    case _:
        print("Invalid day of the week. Please enter a number between 1 and 7.")
