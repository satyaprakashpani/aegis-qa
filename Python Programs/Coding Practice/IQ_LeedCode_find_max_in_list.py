import sys
tokens = sys.stdin.read().split()
n = int(tokens[0])
arr = [int(x) for x in tokens[1:1 + n]]

# Write your solution here
print("Maximum number in the list is:", max(arr))

if arr:
    maximum = arr[0]
    for num in arr[1:]:
        if num > maximum:
            maximum = num
    print(maximum)
else:
    print(0)