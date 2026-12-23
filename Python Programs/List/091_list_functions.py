# my_list = [1, 2, 3]

# my_list[0] = "Pramod"
# my_list[1] = "Dutta"
# my_list[1] = "Dutta"
# print(my_list)
# print(len(my_list))

# for element in my_list:
#     print(element)


my_list = [1, 2, 3]
# Indexing
print("element at the index 0 - ", my_list[0])
print("element at the index 1 - ", my_list[1])
print("element at the index 2 - ", my_list[2])

# append() - # Append object to the end of the list.
my_list.append(12)
print("Updated my_list after my_list.append(12) : ",my_list)

my_list.append(15)
print("Updated my_list after my_list.append(15) : ",my_list)
print("-----------------------------------------------------------")

# extend() - Append a new list
print("Current my_list: ", my_list)
my_list.extend([70, 80, 100, 90])
print("Updated my_list after my_list.extend([70, 80, 100, 90]): ", my_list)
print("Length of my_list after extend() :",len(my_list))
print("-----------------------------------------------------------")



# insert()
my_list.insert(1,"Dutta")
print("After my_list.insert(1,\"Dutta\"): ",my_list)
print("Length of my_list after insert : ",len(my_list))
print("-----------------------------------------------------------")

my_list.insert(0, 61)
print("After my_list.insert(0,61): ",my_list)
print("Length of my_list after insert(0,61) : ",len(my_list))
print("-----------------------------------------------------------")

my_list[1] = "Amit"
print(my_list)
print("-----------------------------------------------------------")


my_list.remove("Amit")
print(my_list)
print("-----------------------------------------------------------")

my_copy_list = my_list.copy()
print(my_list)
print(my_copy_list)
print("-----------------------------------------------------------")

my_copy_list.remove("Dutta")
print("-----------------------------------------------------------")

#
print(my_list)
print(my_copy_list)
print("-----------------------------Ends------------------------------")