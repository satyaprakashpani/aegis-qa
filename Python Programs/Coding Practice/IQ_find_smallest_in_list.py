masterList = []

while True:
    entered_element = int(input("Enter a number: "))
    masterList.append(entered_element)    

    choice = input("Do you want to enter more numbers? (yes/no): ").strip().lower()
    if choice != "yes":
        break

print("Master List:", masterList)

minValue = masterList[0]  # Assume the first element is the minimum
for num in masterList:
    if num < minValue:
        minValue = num  # Update minValue if a smaller number is found
print("The smallest number in the list is:", minValue)
