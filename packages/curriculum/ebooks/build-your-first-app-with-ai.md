---
title: Build Your First App with AI
subtitle: Plan it, question it, test it, own it
audience: Ages 11–14, building with a parent
slug: build-your-first-app-with-ai
description: Plan a small app for a real person, use an AI assistant as a careful helper, check its code, and finish a complete working Python program.
---

# How to use this book

By the last page you will have a working program called Market Helper. It keeps a shopping list inside a budget. It is small enough to understand completely, and that is the point. You will know what every line does and why it is there.

You will also learn how to work with an AI assistant without handing over the thinking. The AI is a helper. You are the one in charge, so you decide what to build, you check what it gives you, and you answer for the result.

## Before you start

You should have met variables, `if`, loops, lists and functions. If those words are new, read *Code Without Fear* first, or have it beside you.

You need somewhere to run Python, such as the playground in {{brand}}, and a pencil.

:::note You can do all of this without an AI tool
Every AI reply in this book is printed on the page. We wrote them ourselves, as examples of the kind of thing an assistant might produce, good and bad. If your parent decides to use a real assistant with you, it should be on the parent's account, with the parent sitting beside you.
:::

# 1. Start with a person

Many first apps are never finished. Often it is because they started with "I want to make an app" and not with "Somebody needs this".

Here is a somebody. We made her up, but you may know someone like her. Aunty Bisi buys food for a house of seven. She goes to the market with a fixed amount of money and a list in her head. Twice this month she reached the last stall and found she didn't have enough left for oil.

An app can't lower the price of oil. But it could add up the list *before* she leaves home. That is a small, clear job.

## The one-sentence test

A good idea fits into one sentence with three gaps:

**[Who] needs a way to [do what] because [why].**

*Aunty Bisi needs a way to total her shopping list before she leaves, because she runs out of money at the last stall.*

Notice that the sentence doesn't mention buttons, colours or AI. It describes the problem. If you can't fill in the "because", you may have an answer that is still looking for a question.

## Does it need to be an app?

Ask this honestly. Sometimes a sheet of paper is better. Paper works with no battery. An app earns its place when there is something to repeat, to calculate or to remember. A shopping list has all three: prices change, the total must be worked out again, and items come and go.

:::activity Activity 1: Three people, three problems
Think of three people you know well. Use a nickname or a made-up name. Write a sentence for each: who needs a way to do what, because why?

Person 1:

___ 2

Person 2:

___ 2

Person 3:

___ 2

Put a star beside the one where a small program could repeat, calculate or remember something useful.
:::

# 2. Draw it before you build it

A tailor measures before cutting, because cloth can't be uncut. Code can be changed more easily than cloth, but a plan still saves you hours.

## Inputs, steps, outputs

Every program takes something in, does something with it, and gives something back.

| Inputs | Steps | Outputs |
|---|---|---|
| The budget | Multiply price by quantity | The list with costs |
| Item names | Add up all the costs | The total |
| Prices and quantities | Subtract from the budget | Money left, or how much over |

## Must, could, not now

It is tempting to add everything: pictures, voices, maps, a talking tomato. Sort your ideas into three groups before you fall in love with any of them.

- **Must:** the app is useless without it.
- **Could:** nice, once the musts work.
- **Not now:** write it down so that you can stop thinking about it.

For Market Helper:

- **Must:** set a budget, add an item, show the list and total, say if we are over.
- **Could:** remove an item, show the dearest item.
- **Not now:** save the list for next week, compare markets, work on a phone screen.

## A paper conversation

Our app uses text, so we don't draw buttons. We write the conversation we want, as if it had already happened.

```text
Your budget in naira: 5000
add, show, remove or quit? add
Item name: Rice
Price of one, in naira: 1800
How many? 2
Rice added.
```

Read it aloud with a friend. One of you is the app and the other is Aunty Bisi. You will quickly find the missing parts. What if she types "five thousand"? What if she makes a mistake and wants to take something out? In our case, that is how "remove an item" moved from **could** to **must**.

:::activity Activity 2: Plan your own app
Use your starred idea, or invent one.

| Inputs | Steps | Outputs |
|---|---|---|
| | | |
| | | |
| | | |

My **musts** (no more than four):

___ 4

My **not nows**:

___ 2

Write the first six lines of the paper conversation:

___ 6
:::

# 3. Break it into pieces

"Build Market Helper" is too big to hold in your head. "Add up the costs" isn't. Cutting a big job into small ones is called **decomposition**, and it is the most useful skill in this book.

A good piece does one job, and you can usually describe that job without the word "and". Here are ours:

1. Ask for a number, and keep asking until we get a sensible one.
2. Work out the total cost.
3. Show the list.
4. Add an item.
5. Remove an item.
6. Run the menu.

Number 1 does have an "and" in it. We kept it because asking and checking belong together. A rule of thumb can be bent when you have a reason.

Each piece will become one function.

## How will we remember an item?

Each item has three facts: a name, a price and a quantity. We could keep three separate lists, but if we removed from one and forgot another, rice would suddenly have the price of salt. It is safer to keep the facts together. Python's **dictionary** does this. It stores values under labels called **keys**.

```python run
item = {"name": "Rice", "price": 1800, "quantity": 2}
print(item["name"])
print(item["price"] * item["quantity"])
```
```output
Rice
3600
```

The shopping list is then a list of dictionaries:

```python run
items = [
    {"name": "Rice", "price": 1800, "quantity": 2},
    {"name": "Salt", "price": 300, "quantity": 1},
]
for item in items:
    print(item["name"], item["price"])
```
```output
Rice 1800
Salt 300
```

## Plain words first

Before writing code for a piece, write the steps in ordinary language. Programmers call this **pseudocode**. For "work out the total cost":

```text
start the total at 0
for each item in the list:
    multiply its price by its quantity
    add that to the total
give back the total
```

If you can write this, the Python is nearly done. If you can't, an AI assistant won't save you, because you won't be able to tell whether its answer is right.

:::activity Activity 3: Pseudocode for "remove an item"
The list on the screen is numbered from 1. The user types the number of the item to remove. Write the steps in plain words. What if the list is empty? What if there is no item with that number?

___ 7
:::

# 4. Asking an AI helper

Read this chapter with your parent. If you decide to use a real assistant, your parent opens it, stays with you and agrees what gets typed.

An AI assistant that writes code has been trained on a great deal of code and text. It predicts code that fits your request. It is often useful. It can also produce code that looks tidy and does the wrong thing. It has never met Aunty Bisi, and it has nothing to go on except what you type.

## A clear request has four parts

- **Goal:** the one job you want done.
- **Facts:** the details it can't guess, such as the names and shapes of your data.
- **Limits:** what to avoid, and how simple to keep it.
- **Check:** an example with the right answer, so that you can test it.

:::example A weak request and a strong one
**Weak:** "Write me a shopping app."

You will get *an* app. It may be 200 lines long, use tools you have never heard of and solve somebody else's problem.

**Strong:** "Write one Python function called total_cost. It takes a list of dictionaries. Each one has the keys name, price and quantity. Return the sum of price times quantity. Use a simple for loop, no imports. Example: rice at 1800 times 2 and salt at 300 times 1 should return 3900."
:::

Look at the last sentence. We worked out 3,900 ourselves, by hand, before asking. Never ask a helper for something you have no way of checking.

## Ask for one piece at a time

One function is easy to read and easy to test. If you ask for the whole program, you will be tempted to skip the reading.

You can also ask for help that isn't code. These requests keep the thinking with you:

- "Explain this error message in simple words. Don't fix it for me."
- "Ask me five questions about my plan that would help me find gaps."
- "Give me three unusual inputs that might break this function."

## What stays out

Leave out real names, addresses, school names, phone numbers and passwords. Use "Rice, 1800", not your family's real spending. If you ask about an error, copy only the lines that matter, and check that they don't show your name in a folder path.

:::activity Activity 4: Write a four-part request
Write a request for the piece that shows the list. Each line should look like `1. Rice x 2 = 3600 naira`.

Goal:

___ 1

Facts:

___ 2

Limits:

___ 2

Check:

___ 2
:::

# 5. Reading code you didn't write

A helper hands you some code. Before you run it, read it. Treat it like a stranger's directions in a town you half know: probably fine, but look for the landmarks.

## Four passes

1. **Shape.** Does it do the one job you asked for? Is there anything extra?
2. **Names.** Do the names and keys match yours exactly?
3. **By hand.** Follow a tiny example with a pencil.
4. **Edges.** What about an empty list, a zero, or something too big?

If you find a line you can't explain, stop. Look it up, ask your parent, or ask the assistant what the line does and then test whether that is true. **Never run code you don't understand, especially if it deletes files, asks for passwords or connects to the internet.**

## Spot the mistake

Here is a printed reply to our strong request, with a small test underneath. It looks neat. Do the four passes before you look at the output.

```python run
def total_cost(items):
    total = 0
    for item in items:
        total = item["price"] * item["quantity"]
    return total

print(total_cost([
    {"name": "Rice", "price": 1800, "quantity": 2},
    {"name": "Salt", "price": 300, "quantity": 1},
]))
```
```output
300
```

We expected 3,900 and got 300. There is no error message. Follow it by hand:

| After item | total should be | total is |
|---|---|---|
| Rice | 3600 | 3600 |
| Salt | 3900 | 300 |

The first row is fine, so testing with only one item would have fooled us. On the second trip, the line *replaces* the total and doesn't *add* to it. It should be:

```python part
        total = total + item["price"] * item["quantity"]
```

The example we prepared caught the mistake in seconds.

## Telling the helper it is wrong

Say what you expected, what you got and with which input. "It doesn't work" helps nobody, whether human or machine.

*"With rice 1800 x 2 and salt 300 x 1, I expected 3900 and got 300. I think the total is being replaced on each loop."*

Then check the new version just as carefully. An assistant may say "You're right, it is fixed now" when it isn't. Those words are a prediction as well. The test decides.

:::activity Activity 5: Review this reply
We asked for a function that removes an item, given its number on the screen. The screen counts from 1.

```python part
def remove_item(items, number):
    items.pop(number)
    print("Removed.")
```

`items.pop(n)` takes out the item at position n.

1. The list is Rice, Salt, Oil. The user types 1. Which item goes?

___ 1

2. What happens if the user types 3?

___ 2

3. Rewrite the function so that both problems are solved.

___ 6
:::

# 6. Building Market Helper

Now we put it together. The program is printed here in six parts. Type them into **one file**, in this order, with a blank line between them. Read the note under each part before you go on.

## Part 1: Ask for a number

```python app
# Market Helper: keep a shopping list inside a budget.

def ask_number(question):
    while True:
        answer = input(question).strip()
        if answer.isdecimal() and int(answer) > 0:
            return int(answer)
        print("Please type a whole number, like 500.")
```

`while True` repeats for ever, but `return` leaves the function as soon as the answer is good. `isdecimal()` is true when the text contains only digits. So "five", "-3", "2.5" and an empty answer all get the polite message and another try.

## Part 2: Work out the total

```python app
def total_cost(items):
    total = 0
    for item in items:
        total = total + item["price"] * item["quantity"]
    return total
```

This is the corrected version from Chapter 5. It returns the total and doesn't print it, so other parts can use the number however they like.

## Part 3: Show the list

```python app
def show_list(items, budget):
    if len(items) == 0:
        print("Your list is empty.")
        return
    number = 1
    for item in items:
        cost = item["price"] * item["quantity"]
        print(f"{number}. {item['name']} x "
              f"{item['quantity']} = {cost} naira")
        number = number + 1
    total = total_cost(items)
    print(f"Total: {total} naira")
    if total <= budget:
        print(f"Left to spend: {budget - total} naira")
    else:
        print(f"Over budget by {total - budget} naira")
```

An early `return` deals with the empty list and leaves. The long `print` is split into two strings on two lines, and Python joins them. Inside the f-string we use single quotation marks around the keys, because the string itself uses double ones.

Look at `total <= budget`. If the total is exactly the budget, she has 0 left, but she isn't over. That is an edge we chose on purpose.

## Part 4: Add an item

```python app
def add_item(items):
    name = input("Item name: ").strip()
    if name == "":
        print("An item needs a name.")
        return
    price = ask_number("Price of one, in naira: ")
    quantity = ask_number("How many? ")
    items.append(
        {"name": name, "price": price, "quantity": quantity}
    )
    print(f"{name} added.")
```

`ask_number` is used twice here, and again in Parts 5 and 6. We wrote the checking once, so if it has a bug, there is only one place to fix.

## Part 5: Remove an item

```python app
def remove_item(items):
    if len(items) == 0:
        print("There is nothing to remove.")
        return
    number = ask_number("Number of the item to remove: ")
    if number > len(items):
        print("There is no item with that number.")
        return
    gone = items.pop(number - 1)
    print(f"{gone['name']} removed.")
```

People count from 1 and Python counts from 0, so `number - 1` turns one into the other. `pop` takes the item out and also hands it back, which lets us say what was removed.

## Part 6: The menu

```python app
def main():
    print("MARKET HELPER")
    items = []
    budget = ask_number("Your budget in naira: ")
    while True:
        choice = input("add, show, remove or quit? ")
        choice = choice.strip().lower()
        if choice == "add":
            add_item(items)
        elif choice == "show":
            show_list(items, budget)
        elif choice == "remove":
            remove_item(items)
        elif choice == "quit":
            print("Safe journey to the market.")
            return
        else:
            print("Please choose one of the four words.")

main()
```

The last line starts everything. Without it, Python would learn all six functions, run none of them and stop in silence. It isn't indented, because it isn't part of `main`.

## A full run

Your screen should look like this if you type the same answers.

```output app in=5000|add|Rice|1800|2|add|Palm oil|two|2000|1|show|remove|2|add|Salt|300|1|show|quit
MARKET HELPER
Your budget in naira: 5000
add, show, remove or quit? add
Item name: Rice
Price of one, in naira: 1800
How many? 2
Rice added.
add, show, remove or quit? add
Item name: Palm oil
Price of one, in naira: two
Please type a whole number, like 500.
Price of one, in naira: 2000
How many? 1
Palm oil added.
add, show, remove or quit? show
1. Rice x 2 = 3600 naira
2. Palm oil x 1 = 2000 naira
Total: 5600 naira
Over budget by 600 naira
add, show, remove or quit? remove
Number of the item to remove: 2
Palm oil removed.
add, show, remove or quit? add
Item name: Salt
Price of one, in naira: 300
How many? 1
Salt added.
add, show, remove or quit? show
1. Rice x 2 = 3600 naira
2. Salt x 1 = 300 naira
Total: 3900 naira
Left to spend: 1100 naira
add, show, remove or quit? quit
Safe journey to the market.
```

The prices are invented. Aunty Bisi now knows, before she leaves home, that the list with palm oil would cost ₦600 too much.

:::note If yours doesn't match
Check one part at a time. Look for a missing colon, a missing bracket, or a line indented too far or not far enough. Then compare the exact words inside the quotation marks. If you see an error, read its last line first.
:::

:::activity Activity 6: Explain it back
Without looking at the notes, answer in your own words.

1. Why does `total_cost` use `return` and not `print`?

___ 2

2. What would go wrong if `items = []` were inside the `while` loop?

___ 2

3. Which function would you change to stop anyone adding more than 50 of one thing?

___ 1
:::

# 7. Test it like a stranger

You know how your app is meant to be used, so you use it nicely. A stranger won't. Testing means trying to break your own work before somebody else does.

## Write the answer first

A test has three parts: what you type, what *should* happen and what *did* happen. Fill in the middle one before you run it, or you will be tempted to agree with whatever appears.

Run Market Helper and complete the last column.

| What you type | What should happen | Did it? |
|---|---|---|
| Budget: `abc` | Polite message, asks again | |
| Budget: `0` | Polite message, asks again | |
| `show` with no items | "Your list is empty." | |
| `ADD` in capitals | Asks for an item name | |
| Name: just press Enter | "An item needs a name." | |
| Items costing exactly the budget | "Left to spend: 0 naira" | |
| `remove`, then a number too big | "There is no item with that number." | |
| `sing` | "Please choose one of the four words." | |

## Three kinds of test

- **Normal:** what most people do. Two bags of rice.
- **Edge:** the very first, the very last, exactly equal, empty.
- **Wrong:** things that shouldn't be typed but will be.

Beginners test the normal cases. Many bugs live in the other two.

:::activity Activity 7: Three more tests
Think of three tests that aren't in the table. Try to surprise the program.

| What I type | What should happen | Did it? |
|---|---|---|
| | | |
| | | |
| | | |

Did you find anything strange? Write it down, even if you don't know how to fix it.

___ 3
:::

## Watch a real person

Ask someone at home to use it. Give them one job: "Plan a list for ₦3,000." Then sit on your hands. Don't explain. When they get stuck, don't say "No, press that!" Write down where they stopped. The app was unclear there, and that is useful to know.

Afterwards, ask two questions: "What was confusing?" and "What did you expect to happen?" Say thank you, even if it stings a little.

# 8. Improve it, and be honest about it

Your first version works. Now you have a list of things to improve. Do one at a time, and run your tests again after every change. A change in one corner can break another.

## Worked example: the dearest item

A tester said, "When I'm over budget, I want to know what to cut first." That is a real need, so it earns a new function.

Plain words first: pretend the first item is the dearest. Look at each item. If it costs more, remember that one instead. Give back its name.

```python run
def dearest(items):
    top = items[0]
    for item in items:
        cost = item["price"] * item["quantity"]
        top_cost = top["price"] * top["quantity"]
        if cost > top_cost:
            top = item
    return top["name"]

items = [
    {"name": "Salt", "price": 300, "quantity": 1},
    {"name": "Rice", "price": 1800, "quantity": 2},
    {"name": "Palm oil", "price": 2000, "quantity": 1},
]
print(dearest(items))
```
```output
Rice
```

Palm oil has the highest price for one, but the rice costs more altogether. We chose to compare the whole cost. That was a decision about what Aunty Bisi needs, so a person had to make it.

An empty list has no `items[0]`, so call `dearest` only when there is something in the list. To use it in Market Helper, put the function above `main` and add this line at the very end of `show_list`, inside the `else`:

```python part
        print(f"Dearest: {dearest(items)}")
```

## Is Market Helper an AI app?

No. It follows rules, and you can read all of them. An AI assistant may have helped somebody *write* a program, but that doesn't put AI *inside* it. For adding up money, fixed rules are exactly what you want. You need the same right answer every time, not a likely one.

## The credits page

When you show your app to someone, say what helped you. Here is a pattern:

*"I planned this app after watching my aunt shop. The structure comes from a book. An AI assistant, used with my father, suggested one function, and I found and fixed a mistake in it. I tested it with two people."*

That is more impressive than "I made it all by myself", and it has the advantage of being true.

:::activity Activity 8: Version 2
What did your tester find confusing?

___ 2

The one change I will make first, and why:

___ 3

Which tests will I run again afterwards?

___ 2

My credits:

___ 3
:::

## The builder's checklist

- [ ] I can say who this is for and why, in one sentence.
- [ ] My musts all work.
- [ ] I can explain every line, including any that a helper suggested.
- [ ] I tested normal, edge and wrong inputs.
- [ ] Somebody else has used it while I kept quiet.
- [ ] There is no private information in the code.
- [ ] My credits are honest.

When every box is ticked, start on your own idea from Chapter 2. You have the plan already.

# Answers

**Activity 1.** Your own ideas. A strong sentence has a "because" that names a real difficulty. "Because apps are cool" doesn't count.

**Activity 2.** Your own plan. If you have more than four musts, ask of each one: would the app be useless without it?

**Activity 3.** One good version:

```text
if the list is empty, say so and stop
ask for the number
if the number is bigger than the length of the list:
    say there is no such item and stop
take out the item at position number minus 1
say what was removed
```

**Activity 4.** One example. *Goal:* a Python function called show_list that prints each item on its own line. *Facts:* it takes a list of dictionaries with the keys name, price and quantity. *Limits:* a simple for loop, no imports, number the lines from 1. *Check:* one item, Rice, price 1800, quantity 2, should print `1. Rice x 2 = 3600 naira`.

**Activity 5.** (1) Salt goes, not Rice, because position 1 is the second item. (2) The program stops with an IndexError, because the positions are only 0, 1 and 2. (3) One answer:

```python run
def remove_item(items, number):
    if number < 1 or number > len(items):
        print("There is no item with that number.")
        return
    gone = items.pop(number - 1)
    print(f"{gone} removed.")

shopping = ["Rice", "Salt", "Oil"]
remove_item(shopping, 1)
remove_item(shopping, 3)
print(shopping)
```
```output
Rice removed.
There is no item with that number.
['Salt', 'Oil']
```

The check for `number < 1` matters. In Python, position -1 means the last item, so typing 0 would remove the wrong thing without any warning.

**Activity 6.** (1) So that other parts can use the number. `show_list` compares it with the budget, which it couldn't do if the total were only printed. (2) The list would be emptied every time the menu came round, so nothing would ever stay on it. (3) `add_item`, after asking for the quantity. You could also give `ask_number` a second parameter for the largest number allowed.

**Activity 7.** Some you might try: a price of `1,800` with a comma (refused, because a comma is not a digit) or the same item added twice (you get two lines). If you would change either, you have an idea for Version 2.

**Activity 8.** Your own work. After any change to the total, run at least these again: an empty list, exactly on budget and over budget.

# Glossary

**AI assistant:** a tool that produces text or code in reply to a request, by predicting what fits.

**App:** short for application, a program that helps someone do a job.

**Decomposition:** breaking a big problem into smaller ones.

**Dictionary:** a Python value that stores facts under labels called keys.

**Edge case:** an input at the limit, such as an empty list or an exact match.

**Function:** a named piece of code that does one job.

**Index:** the position of an item in a list, counting from 0.

**Key:** a label in a dictionary, such as "price".

**Menu:** the choices a program offers.

**Prompt:** the request you give to an AI tool.

**Pseudocode:** the steps of a program written in ordinary words.

**Return:** to hand a result back from a function.

**Test:** something you try, with the expected result decided beforehand.

**User:** the person who uses the program.

**Version:** one stage in the life of a program, such as Version 1 or Version 2.

# For parents

This book treats an AI assistant the way you might treat a new helper in a workshop: useful, quick, and always supervised.

## Your part

Your child doesn't need an AI account to finish this book, because every exchange they need is printed. If you would like to try a real assistant together, please follow these steps.

- [ ] Check the tool's minimum age and its terms.
- [ ] Use your own account, and stay in the room.
- [ ] Agree what will be typed before it is typed.
- [ ] Keep names, places, school details, photographs and account information out.
- [ ] Look at the reply first, before your child acts on it.
- [ ] Don't install software or run commands that neither of you understands.

## Good questions to ask

You don't need to read code to ask these:

1. Who is this for, and what do they need?
2. What did you expect it to do? How did you decide that before running it?
3. Show me the part you find hardest to explain.
4. What did the AI get wrong?

The fourth is the most useful. A child who can answer it has been checking. A child who says "nothing" may not have looked.

## Be the first tester

In Chapter 7 your child needs a person to try the program. Please be honest and patient. Say what confused you. Don't pretend that it is perfect, and don't fix it for them.

## Keep it in proportion

A finished program of about 70 lines is a real achievement. It isn't a promise of a career, and it doesn't need to go on the internet. If your child wants to share it more widely, start with family. Check together that nothing private is in the code, and keep the child's full name off it.
