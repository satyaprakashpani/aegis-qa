#Calculate the letter grade based on a numeric score. 
# A: 90-100, 
# B: 80-89, 
# C: 70-79, 
# D: 60-69, 
# F: below 60.

score = float(input("Enter the numeric score (0-100): "))

if score < 0 or score > 100:
    print("Invalid score. Please enter a score between 0 and 100.")
else:
    if score >= 90:
        grade = "A"
    elif score >= 80:
        grade = "B"
    elif score >= 70:
        grade = "C"
    elif score >= 60:
        grade = "D"
    else:
        grade = "F"
    print(f"The letter grade for a score of {score} is {grade}.")