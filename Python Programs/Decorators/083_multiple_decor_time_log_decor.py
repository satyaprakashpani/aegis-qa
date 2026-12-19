
import time
def printLog(func):
    def wrapper():
        print("----Inside wrapper-----")
        print("...Before Button Click...")
        func()
        print("...After Button Click...")
    return wrapper

def timeLog(func):
    def wrapper():
        startTime = time.time()
        func()
        endTime = time.time()
        print(f"Time taken t execute {func.__name__}",endTime-startTime)
    return wrapper


@printLog
@timeLog
def clickButton():
    print("Button click operation is in progress-> With Decorator ")
    time.sleep(2)


def clickLink():
    print("Link clicked-> no decorator")


clickButton()
clickLink()