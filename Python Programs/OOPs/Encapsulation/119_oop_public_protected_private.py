class Home:
    def __init__(self):
        self.public_iv = "father"
        self._protected_iv = "brother"
        self.__private_iv = "son"
        print(self.public_iv, self._protected_iv,self.__private_iv)

    def mom(self):
        print(self.__private_iv)

    def __wife(self):
        print(self.__private_iv)

    def _big_brothe(self):
            print(self.__private_iv)

object_ref = Home()
object_ref.mom()
#object_ref.__wife()   #AttributeError: 'Home' object has no attribute '__wife'
object_ref._big_brothe()
print(object_ref.public_iv)
#print(object_ref.__private_iv)#AttributeError: 'Home' object has no attribute '__private_iv'. Did you mean: '_Home__private_iv'?
print(object_ref._protected_iv)