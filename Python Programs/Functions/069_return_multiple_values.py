def main_operation(a, b):
    return a + b, a - b, a * b, a/b


sum_r, sub_r, mul_r, div_r = main_operation(40,5)
print(f"Sum of 40 and 5:", sum_r)
print(f"Subtraction of 40 and 5:", sub_r)
print(f"Multiplication of 40 and 5:", mul_r)
print(f"Division of 40 and 5:", div_r)