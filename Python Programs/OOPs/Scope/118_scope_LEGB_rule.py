x = "G -> module global"


def outer():
    x = "E -> enclosing function"

    def inner():
        x = "L -> local to inner"
        print("1. Local:    ", x)

    inner()
    print("2. Enclosing:", x)


outer()
print("3. Global:   ", x)
print("4. Built-in: ", len([1, 2, 3, 7,9]))  # 'len' is not defined above, so Python finds it in B