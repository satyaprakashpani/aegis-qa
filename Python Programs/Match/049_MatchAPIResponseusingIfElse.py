status = int(input("Enter the status code: ").strip())

if status in (200, 201):
    print("Request successful")
elif status == 400:
    print("Bad request")
elif status == 401:
    print("Unauthorized")
elif status == 500:
    print("Server error")
elif 100 <= status <= 199:
    print("Informational response")
elif 200 <= status <= 299:
    print("Other success status")
elif 300 <= status <= 399:
    print("Redirection status")
elif 400 <= status <= 499:
    print("Other client error")
elif 500 <= status <= 599:
    print("Other server error")
else:
    print("Out-of-range status code")