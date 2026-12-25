student1 = {
    "name": "Satya",
    "age": 19,
    "address": {
        "home_address": "Odisha",
        "office_address": "Bangalore"
    }
}

student2 = {
    "name": "Rajiv",
    "age": 23,
    "address": {
        "home_address": "Rajasthan",
        "office_address": "Hydrabad"
    }
}

student_list = [student1,student2]
print("All Student details: ",student_list)
print("First Student Details: ",student_list[0])
print("First student name: ",student_list[0]["name"])

print("Second student home address: ",student_list[1]["address"]["home_address"])
print("First student office address: ",student_list[0]["address"]["office_address"])
student_list[0]["address"]["office_address"]="Pune"
print("First student office address after relocating : ",student_list[0]["address"]
      ["office_address"])

