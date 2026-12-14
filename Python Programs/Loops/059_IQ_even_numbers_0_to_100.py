count = 0
for i in range(101):
    if i % 2 == 0:
        print(i)
        count += 1
    else:
        pass

print(f"Total even numbers from 0 to 100: {count}")