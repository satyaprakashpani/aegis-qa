def ui_execution_decorator(func):
    def wrapper():
        print(f"Before the {func.__name__} function is called.")
        func()
        print(f"After the  {func.__name__} function is called.")
    return wrapper



@ui_execution_decorator
def ui_execution():
    print("UI execution in progress.")


ui_execution()