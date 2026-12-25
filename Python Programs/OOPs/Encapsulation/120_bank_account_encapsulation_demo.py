class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner          # public
        self._branch = "Main"       # protected (convention)
        self.__balance = balance    # private (hidden from direct access)

    def deposit(self, amount):
        print("----Diposit starts here----")
        if amount > 0:
            print("Current Balance: ",self.__balance)
            self.__balance += amount
            print("New Balance after diposit of ",amount," : ",self.__balance)
        print("----Diposit ends here----")

    def show_balance(self):
        print("----Inside show_balance()----")
        print(self.owner, "balance:", self.__balance)


acc = BankAccount("Amit", 1000)
acc.deposit(500)
acc.show_balance()          # Amit balance: 1500

print("Owner:",acc.owner)            # Amit (works)
print("Branch: ",acc._branch)          # Main (works, just a warning sign)
# print(acc.__balance)      # AttributeError - hidden from direct access

acc1 = BankAccount("Harish", 9500)
acc1.show_balance()
acc1.deposit(2100)
acc1._branch = "Talcher"
print("Branch for",acc1.owner," account : ", acc1._branch)