def before_after(func):
    def wrapper():
        print("--- before ---")
        func()
        print("--- after ---")
    return wrapper


@before_after
def greet():
    print("Hi!")


greet()