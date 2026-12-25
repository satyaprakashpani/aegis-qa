class Dog:
    # Attribute
    name = None
    breed = None
    height = None
    weight = None

      # Behaviour
    def bark(self):
        print("Barking")
        # print(name)
        print(self.name)

    def talk(self):
        print("Talking")

print("Outside ?---------------")
chow = Dog()