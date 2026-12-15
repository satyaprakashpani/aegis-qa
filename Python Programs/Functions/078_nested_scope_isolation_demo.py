def outer_function():
    var1 = 30 # local

    def inner_function():
        var2 = 90
        var1 = 50 # local to inner_function
        print("Inner function var2:", var2)
        print("Inside Inner function var1:", var1)

    def inner_function2():
        var1 = 100
        print("Inside Inner function2 var1:", var1)
        # print("Inside Inner function2 var2:", var2) IndentationError: unexpected indent


    print("Outer function var1:", var1)
    inner_function()
    inner_function2()

outer_function()

