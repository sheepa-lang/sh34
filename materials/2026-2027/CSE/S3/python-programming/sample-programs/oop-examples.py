# DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.

class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance      # leading underscore: "internal" by convention

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance += amount

    def balance(self):
        return self._balance

    def describe(self):
        return f"{self.owner}: {self._balance}"


class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.04):
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self):
        self._balance += self._balance * self.rate

    def describe(self):                      # overriding
        return "Savings - " + super().describe()


acct = SavingsAccount("Asha", 1000)
acct.deposit(500)
acct.add_interest()
print(acct.describe())
