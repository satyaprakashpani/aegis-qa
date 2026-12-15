def greet(param):  # 1. Defines greet(param)
    print("HI", param)


greet("Prmaod")  # 2. Calls the first greet -> prints: HI Prmaod
greet("Satya")  # 2. Calls the first greet -> prints: HI Satya


def greet(name):  # 3. Redefines `greet` with parameter `name`
    print("Hi, Overwritten", name)

greet("Satya")  # 4. Calls the second greet -> prints: Hi, Overwritten Satya
greet("Prasad")  # 5. Calls the second greet -> prints: Hi, Overwritten Prasad