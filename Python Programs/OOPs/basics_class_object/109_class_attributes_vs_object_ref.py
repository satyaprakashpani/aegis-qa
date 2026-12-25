class Person:
    # Attribute
    name = None
    id = None
    age = None
    height = None
    gender = None
    phone_no = None
    address = None
    email = None

    # Behaviour
    def talk(self):
        print("Hello")

    def eat(self):
        print("Eat")

    def doCodingQueston(self):
        print("Coding question Solve")


amit_obj_ref = Person()
amit_obj_ref.talk()
amit_obj_ref.eat()
amit_obj_ref.doCodingQueston()


# Person() creates an object. amit_obj_ref refers to it.