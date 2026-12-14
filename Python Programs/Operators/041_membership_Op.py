result = 'a' in 'apple'
result2 = 'b' in 'apple'
result3 = 'b' not in 'apple'
print(result)
print(result2)
print(result3)

tools = ["playwright", "pytest", "ruff", "uv"]
print("tools:", end=" ")
print(*tools, sep=", ")
print("playwright in tools:", "playwright" in tools) # True
print("pytest in tools:", "pytest" in tools)       # True
print("selenium not in tools:", "selenium" not in tools)   # True
print("Cypress in tools:", "Cypress" in tools)           # False

# Substring in 
print("play in tools:", "play" in tools)           # False
