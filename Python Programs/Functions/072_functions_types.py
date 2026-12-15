import math

# A. By Origin

# built in functions
result = max(3, 4)
print(result)

#Imported module function
root = math.sqrt(81)
print(root)  # 9.0

#User-defined function: Written by you using def for custom logic.
def format_case_id(num):
    return f"TC-{num:03d}"

print(format_case_id(7))  # TC-007

#B. By Signature (Parameters & Return Values)


# No Return Type and No Parameter / Argument - NRNP

def greet():
    print("Hello")

greet()

# 2. No Return Type and with Argument/ Param
def greet_by_name(name):
    print("Hello,", name)


greet_by_name("Pramod")


# 3. No Return Type and with Default Argument ( # positional argument)
def say_hello_default_arg(name="Pramod"):
    print("Hello", name.upper())


say_hello_default_arg("Dutta")
say_hello_default_arg()


def set_timeout(seconds=10):
    print("Timeout set to:", seconds)

set_timeout()      # uses default 10
set_timeout(25)    # overrides with 25


# 4. Argument + return Type

def sum_of_two(a, b):
    return a + b


result = sum_of_two(4, 56)
print(result)


def sum_of_two_number_with_default(num1=100, num2=200):
    print("I will sum the two numbers!")
    return num1 + num2

# 5. No Parameter, With Return
def get_base_url():
    return "https://example.com"

url = get_base_url()
print(url)

# 6. Default Parameters, With Return
def retry_limit(attempts=3, multiplier=2):
    return attempts * multiplier

print(retry_limit())        # 6
print(retry_limit(5, 3))     # 15