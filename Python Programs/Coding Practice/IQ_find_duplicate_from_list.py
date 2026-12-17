masterList=[1, 5, 3, 9, 5, 2, 6, 7, 5, 9, 1,7]

print("Master List:", masterList)
frequency_dict = {}
duplicates = []
for item in masterList:
    frequency_dict[item] = frequency_dict.get(item, 0) + 1

print("Frequency Dictionary:", frequency_dict)

for item, count in frequency_dict.items():
    if count > 1:
        duplicates.append(item)

print("Duplicates:", duplicates)