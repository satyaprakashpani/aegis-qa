class Baby:
    name : None

    def __init__(self, nameGiven):
        print("---Inside init()---")
        print("Name given: ",nameGiven)
        self.name = nameGiven
    def printName(self):
        print("---Inside printName()---")
        print("Name of baby : ",self.name)

baby1 = Baby("Kim")
baby1.printName()
print("-----------------------------------------")
baby2 = Baby("Raj")
baby2.printName()