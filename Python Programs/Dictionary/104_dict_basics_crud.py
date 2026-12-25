my_dict = {
    "name": "Aman",
    "age": 34,
    "role": "SDET",
    "exp": 3
}

print("my_dict: ",my_dict)

print("my_dict['age']: ",my_dict["age"])
print("my_dict['role']",my_dict["role"])

print("my_dict before role updated : ",my_dict)
my_dict["role"] = "Manual Tester"
print("my_dict after role updated: ",my_dict)

del my_dict["age"]
print("my_dict after del my_dict[\"age\"]",my_dict)

for key, value in my_dict.items():
    print("Key - ",key, ": Value -", value)

print("Is age is prsesent in my_dict : ","age" in my_dict)
print("Is Role is prsesent in my_dict : ", "role" in my_dict)
