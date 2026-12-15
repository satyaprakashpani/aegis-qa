def display_name(name, role):
    print("Hi", name, "Your Role is ", role)


display_name("Pramod", "QA") #passing positional arguments, 
#pramod will be assigned to name and QA will be assigned to role
display_name(name="Amit", role="Sr QA") #passing keyword arguments, 
display_name(role="Sr QA", name="Amit") #passing keyword arguments,