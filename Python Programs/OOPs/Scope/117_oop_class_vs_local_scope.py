a=99

class Person:
    b = 11  # Class variable, shared until an instance sets its own b

    def print_info(self):
        l = 10 # Local variable
        print("class level b: ",self.b)
        print(a)
        print(l)

    def talk(self):
        print(self.b)
        # print(l)

p1 = Person()
p1.print_info()
p1.talk()