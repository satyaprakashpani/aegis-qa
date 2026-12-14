status = int(input("Enter the status code: ").strip())

match status:
    case 200 | 201:
        print("Request successful")
    case 202 | 204:
        print("Accepted / No content")
    case 301 | 302 | 304:
        print("Redirection")
    case 400:
        print("Bad request")
    case 401:
        print("Unauthorized")
    case 403:
        print("Forbidden")
    case 404:
        print("Not found")
    case 408 | 409 | 422 | 429:
        print("Other client error")
    case 500:
        print("Server error")
    case 502 | 503 | 504:
        print("Gateway / Service unavailable")
    case code if code < 100 or code > 599:
        print("Invalid HTTP status code")
    case _:
        print("Other valid status")