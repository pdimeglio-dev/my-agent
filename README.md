# utils.py

A collection of general-purpose utility functions.

---

## Functions

### `calculate_average(numbers)`

Calculates the arithmetic mean of a list of numbers.

**Parameters**

| Name      | Type               | Description                          |
|-----------|--------------------|--------------------------------------|
| `numbers` | `list[int\|float]` | A list of numeric values to average. |

**Returns**

- `float` — The arithmetic mean of the provided numbers.
- `0` — If the list is empty.

**Example**

```python
calculate_average([10, 20, 30])  # Returns 20.0
calculate_average([])            # Returns 0
```

---

### `get_user_name(user)`

Extracts and uppercases the name from a user dictionary.

**Parameters**

| Name   | Type            | Description                                                   |
|--------|-----------------|---------------------------------------------------------------|
| `user` | `dict \| None`  | A dictionary expected to contain a `"name"` key, or `None`.  |

**Returns**

- `str` — The user's name in uppercase (e.g. `"alice"` → `"ALICE"`).
- `""` (empty string) — If `user` is `None`, missing, or the `"name"` key is absent/falsy.

**Example**

```python
get_user_name({"name": "alice"})  # Returns "ALICE"
get_user_name({"name": None})     # Returns ""
get_user_name(None)               # Returns ""
get_user_name({})                 # Returns ""
```
