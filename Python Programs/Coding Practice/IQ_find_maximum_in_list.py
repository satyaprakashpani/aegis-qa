masterList = []

while True:
    entered_element = int(input("Enter a valid positive number: "))
    if entered_element > 0:
        masterList.append(entered_element)
    else:
        print("Please enter a valid positive number.")

    choice = input("Do you want to enter more numbers? (yes/no): ").strip().lower()
    if choice != "yes":
        break

if masterList:
    print("Master List:", masterList)
    maximum = masterList[0]
    for num in masterList:
        if num > maximum:
            maximum = num
    print("Maximum number in the list is:", maximum)
else:
    print("No numbers were entered.")