results = [
    {"test": "login_valid", "status": "PASS", "duration": 1.2},
    {"test": "checkout_card", "status": "FAIL", "duration": 4.5},
    {"test": "search_filter", "status": "FAIL", "duration": 1.8},
    {"test": "logout", "status": "PASS", "duration": 0.4},
]


# Sort FAIL before PASS, then longest duration first
prioritized = sorted(
    results,
    key=lambda r: (0 if r["status"] == "FAIL" else 1, -r["duration"]),
)

for r in prioritized:
    print(r["test"], r["status"], r["duration"])