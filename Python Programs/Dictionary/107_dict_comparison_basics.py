dict1 = {"a": 1, "b": 2}
dict2 = {"b": 2, "a": 1}
dict3 = {"a": 1, "b": 99}

print("dict1 = dict2? :",dict1 == dict2)
print("dict1 is dict2: ",dict1 is dict2)   # False
print("dict1 == dict3: ",dict1 == dict3)   # False

print("dict1 items: ",list(dict1.items()))             # [('a', 1), ('b', 2)]
print("dict2 items: ",list(dict2.items()))             # [('b', 2), ('a', 1)]
print("dict1.keys() == dict2.keys(): ",dict1.keys() == dict2.keys())    # True
print("dict1.items()==dict2.items()",dict1.items()==dict2.items())      #True

print("dict1: ",dict1)                                #{'a': 1, 'b': 2}
merged_left = dict1 | {"b": 9, "c": 3, "d":6}
merged_right = {"b":65,"j": 9, "k": 3, "m":25} | dict1
print("merged_left with dict1: ",merged_left)       #  {'a': 1, 'b': 9, 'c': 3, 'd': 6}
print("merged_right with dict1: ",merged_right)     # {'b': 2, 'j': 9, 'k': 3, 'm': 25, 'a': 1}