pb_global_b = 12

def my_function():
    local_a = 10
   
    pb_global_b = 20  # This modifies the global variable
    print("Local variable a:", local_a)
    print("Global variable b:", pb_global_b)


# print(local_a)
print("Global variable b:", pb_global_b)
my_function()
print("Global variable b after function call:", pb_global_b)