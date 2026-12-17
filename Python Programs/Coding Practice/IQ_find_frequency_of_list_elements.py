"""
This program takes a list of elements as input from the user and calculates the frequency of 
each element in the list. The user can enter numbers one by one, and when they are done, 
they can type 'done' to finish the input process. The program then outputs the frequency of 
each unique element in the list."""
input_list = []
while True:
        user_input = input("Enter a number (or type 'done' to finish): ")
        if user_input.lower() == 'done':
            break
        
        input_list.append(user_input)

print("Input List:", input_list)
    

frequency_dict = {}
for element in input_list:
    if element in frequency_dict:
        frequency_dict[element] += 1
    else:
        frequency_dict[element] = 1

for element, frequency in frequency_dict.items():
    print(f"Element: {element}, Frequency: {frequency}")    