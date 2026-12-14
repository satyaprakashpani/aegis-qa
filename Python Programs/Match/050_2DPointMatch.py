point = (42,20)

match point:
    case (0, 0):
        print("Origin")
    case (0, y):
        print(f"Y-axis: {y}")
    case (x, 0):
        print(f"X-axis: {x}")
    case (x, y):
        print(f"Point: ({x}, {y})")
    case _:
        print("Not a 2D point")