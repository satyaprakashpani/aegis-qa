numbers = [10, 20, 30, 20, 40]
print("Elements in the List: ",numbers)
print("Index of 20 in the list: ",numbers.index(20))
print("No of occurance of 20 in the List: ",numbers.count(20))

numbers.sort()
print("List after sorting, numbers.sort(): ",numbers)

numbers.sort(reverse=True)
print("List after Reverse, numbers.sort(reverse=True): ",numbers)
print("---------------------------------------------------------")

# max() / min() / sum() Works for numerical lists.
print("Maximum among the list- max(numbers): ",max(numbers))  # 40
print("Minimum among the list- min(numbers): ",min(numbers))  # 10
print("Sum of elements in the list- sum(numbers): ",sum(numbers))  # 120

print("apple" in numbers)
print(20 in numbers)

del numbers[0]
print(numbers)