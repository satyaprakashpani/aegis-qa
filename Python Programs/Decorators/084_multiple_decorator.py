    
def decorator1(func):
    def wrapper():
        print("Before function call -> Decorator 1")
        func()
        print("After function call -> Decorator 1")
    return wrapper

def decorator2(func):
    def wrapper():
        print("Before function call -> Decorator 2")
        func()
        print("After function call -> Decorator 2")
    return wrapper


@decorator2
@decorator1
def say_hello():
    print("Hello!")

@decorator2
@decorator1
def say_bye():
    print("Bye!")



say_hello()
say_bye()