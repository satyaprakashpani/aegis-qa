def placeholder_hook():
    # Required here because the function body has no logic yet
    pass


def demonstrate_pass():
    print("--- Demonstrating pass ---")
    for num in range(1, 6):
        if num == 3:
            placeholder_hook()
        print(f"pass loop -> num = {num}")


def demonstrate_continue():
    print("\n--- Demonstrating continue ---")
    for num in range(1, 6):
        if num == 3:
            continue
        print(f"continue loop -> num = {num}")


def demonstrate_combined_filtering():
    print("\n--- Practical example: skipping empty/disabled items ---")
    test_cases = ["TC_01_LOGIN", "", "TC_02_SEARCH", "DISABLED_TC", "TC_03_CHECKOUT"]

    for case in test_cases:
        if case == "":
            continue
        if case.startswith("DISABLED_"):
            continue
        if case.endswith("_CHECKOUT"):
            pass  # Placeholder for extra pre-checkout checks later; still runs below
        print(f"Running: {case}")


demonstrate_pass()
demonstrate_continue()
demonstrate_combined_filtering() 