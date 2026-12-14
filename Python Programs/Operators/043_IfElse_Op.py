user_age = int(input("Enter your age: "))
destination = input("Destination: ").strip().lower()
party_places = {"goa", "ibiza", "bali","OOty"  }

if user_age >= 18 and destination in party_places:
    print(f"You can go to {destination.title()} and party at resorts!")
elif user_age >= 18:
    print(f"You're 18+, enjoy your trip to {destination.title()}!")
else:
    print("You can't go to any party places—enjoy YouTube videos at home!")