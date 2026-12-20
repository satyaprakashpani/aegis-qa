# Python List Functions and Methods

A Python list is an ordered, mutable collection. It can contain duplicate values and, when needed, values of different types. The examples in this folder demonstrate creating lists, checking their length and elements, changing elements, adding and removing values, and copying a list.

## Functions versus methods

A **built-in function** is called with a list as an argument, such as `len(items)`. A **list method** is called on a list with dot notation, such as `items.append(value)`. Many list methods change the existing list; they generally return `None` unless noted below.

## Common built-in functions used with lists

| Function | Use | Benefit | Example |
| --- | --- | --- | --- |
| `list(iterable)` | Create a list from an iterable, or create an empty list with `list()`. | Makes it easy to build a mutable list from another iterable. | `list("cat")  # ['c', 'a', 't']` |
| `len(items)` | Get the number of items. | Check list size without manually counting. | `len([4, 8, 12])  # 3` |
| `min(items)` / `max(items)` | Find the smallest or largest item. | Quickly determine bounds in comparable data. | `min([3, 1, 5])  # 1`; `max([3, 1, 5])  # 5` |
| `sum(numbers)` | Add numeric items. | Avoids writing an accumulator loop for a basic total. | `sum([2, 3, 4])  # 9` |
| `sorted(items, key=None, reverse=False)` | Return a new sorted list; optional `key` and `reverse` control the ordering. | Sorts without changing the original list. | `sorted([3, 1, 2])  # [1, 2, 3]` |
| `reversed(items)` | Return an iterator that visits items in reverse order. | Traverse backwards without changing the list. Use `list(reversed(items))` if a new list is needed. | `list(reversed([1, 2, 3]))  # [3, 2, 1]` |
| `enumerate(items, start=0)` | Iterate over index-item pairs. | Provides each item's position without maintaining a separate counter. | `list(enumerate(["a", "b"], start=1))  # [(1, 'a'), (2, 'b')]` |
| `any(items)` / `all(items)` | Test whether any item, or all items, are truthy. | Express common collection checks clearly. | `any([False, True])  # True`; `all([True, True])  # True` |

`min`, `max`, and `sorted` need mutually comparable values. `sum` is intended for numeric values.

## List methods

| Method | Use | Benefit and behavior | Example |
| --- | --- | --- | --- |
| `items.append(value)` | Add one value to the end. | Efficiently grows a list by one item. | `items = [1]; items.append(2)  # items is [1, 2]` |
| `items.extend(iterable)` | Add each value from an iterable to the end. | Adds multiple values without nesting the iterable as one item. | `items = [1]; items.extend([2, 3])  # items is [1, 2, 3]` |
| `items.insert(index, value)` | Insert one value at a position. | Adds an item at a chosen location; later items shift right. | `items = ["a", "c"]; items.insert(1, "b")  # ['a', 'b', 'c']` |
| `items.remove(value)` | Remove the first matching value. | Removes by value; raises `ValueError` if the value is absent. | `items = [1, 2, 2]; items.remove(2)  # items is [1, 2]` |
| `items.pop(index=-1)` | Remove and return an item, defaulting to the last. | Useful when the removed value is also needed; raises `IndexError` for an invalid index or an empty list. | `items = [1, 2]; last = items.pop()  # last is 2; items is [1]` |
| `items.clear()` | Remove all items. | Reuses the same list object as an empty list. | `items = [1, 2]; items.clear()  # items is []` |
| `items.index(value, start=0, stop=len(items))` | Find the index of the first matching value in the selected range. | Locates an item; raises `ValueError` if it is not found. | `["a", "b", "c"].index("b")  # 1` |
| `items.count(value)` | Count matching values. | Measures occurrences without a manual loop. | `[1, 2, 2].count(2)  # 2` |
| `items.sort(key=None, reverse=False)` | Sort the list in place. | Updates the existing list; returns `None`. Use `key` for a custom sort value and `reverse=True` for descending order. | `items = [3, 1, 2]; items.sort()  # items is [1, 2, 3]` |
| `items.reverse()` | Reverse the list in place. | Changes the order without creating a separate list; returns `None`. | `items = [1, 2, 3]; items.reverse()  # items is [3, 2, 1]` |
| `items.copy()` | Make a shallow copy. | Allows independent changes to the outer list; nested mutable objects are still shared. | `original = [1, 2]; duplicate = original.copy()` |

## Other common list operations

```python
items = ["bread", "milk", "eggs"]

print(items)                # Display the list (as in 091_list_functions.py)
first_item = items[0]       # Read by zero-based index
last_item = items[-1]       # Read from the end
items[1] = "oat milk"       # Replace an item

contains_eggs = "eggs" in items
first_two = items[:2]       # Slice creates a new list

for item in items:          # Iterate over values
    print(item)
```

Indexing and assignment are useful when a specific position is known. Membership checks (`in` and `not in`) answer whether a value is present, and slices select a portion of a list.

## Benefits and choosing an operation

- Lists preserve order, allow duplicates, and can grow or shrink as a program runs.
- Indexing gives direct access by position, while iteration is convenient for processing every item.
- Use `append` for one item and `extend` for multiple items; use `insert` when the position matters.
- Use `remove` when the value is known, and `pop` when the item should also be returned.
- Use `sort` when changing the original list is intended, and `sorted` when the original order should be preserved.
- Use `copy` before changing the outer list independently; remember that it is a shallow copy.

For predictable comparisons and calculations, lists of a single compatible data type are usually easier to work with than mixed-type lists.
