---
title: Code Without Fear
subtitle: Your first steps in Python, one small program at a time
audience: Ages 10–14, reading with a parent
slug: code-without-fear
description: A gentle, practical start in Python, from a first line of code to a complete quiz game, with plenty of help for when things go wrong.
---

# How to use this book

Your code will break. It will break on the first day and it will break when you are thirty and doing it for a living. Nothing bad happens when it does. The computer prints a complaint, you fix a line, and you run it again.

That is what the title means. This book can't promise code that always works. It can show you that broken code is ordinary.

## What you need

You need somewhere to run Python. The playground in {{brand}} is enough. Python on a computer at home works too.

If there is no computer near you today, read with a pencil. Cover the output with your hand, work out what the program will print, then look.

## How the pages work

Programs are in dark boxes. What the program prints is in a light box underneath, marked **Output**. When a program asks a question, the output box also shows the answer somebody typed.

Type the programs yourself instead of copying and pasting. Your fingers will make mistakes, and finding them is half the lesson.

:::note One rule for every chapter
Before you press Run, say out loud what you think will happen. If you were right, good. If you were wrong, you have just found something worth knowing.
:::

# 1. The computer does what you say

Damilola asks her little brother to "put the kettle on". He puts the kettle on his head.

He has followed the instruction. It just wasn't the one she meant. A person can usually guess what you mean. A computer can't, so a **program** is a list of instructions clear enough to be followed by something that never guesses.

Here is a whole program:

```python run
print("Good morning, Jos!")
```
```output
Good morning, Jos!
```

`print` is an instruction that shows something on the screen. The brackets hold what you want to show. The quotation marks say "this is text, use it exactly as it is". Text inside quotation marks is called a **string**.

## In order, from the top

Python starts at the first line and works down.

```python run
print("Wash the rice.")
print("Boil the water.")
print("Add the rice to the pot.")
```
```output
Wash the rice.
Boil the water.
Add the rice to the pot.
```

If you swap the lines, the output swaps too. Python won't notice that you have added rice to an empty pot.

## Numbers don't need quotation marks

```python run
print(7 + 5)
print("7 + 5")
print(6 * 4)
print(20 / 5)
```
```output
12
7 + 5
24
4.0
```

Look at the first two lines. Without quotation marks, Python does the sum. With them, it shows the characters. The star means multiply and the slash means divide. Division with `/` gives a number with a decimal point, which is why you see `4.0`.

## Notes for humans

Python ignores everything after a `#` on a line. These notes are called **comments**. They are for people reading the code, including you next month.

```python run
# This program greets a class
print("Good afternoon, class.")  # shown on the screen
```
```output
Good afternoon, class.
```

:::activity Activity 1: Predict, then run
What will this print? Write it before you run it.

```python part
print("3 + 3")
print(3 + 3)
print("The end")
```

___ 3

Now write a three-line program that prints instructions for something you do every day.

___ 3
:::

# 2. Names for things

In a kitchen you write "salt" on the tin so that you can find it later. In a program you do the same with values. A name that holds a value is called a **variable**.

```python run
mangoes = 12
print(mangoes)
mangoes = mangoes - 3
print(mangoes)
```
```output
12
9
```

In Python, `=` does not mean "is equal to" the way it does in maths. It means "work out the right side, then store it under the name on the left". Read `mangoes = mangoes - 3` like this: take what `mangoes` holds now, subtract 3, and store the answer back in `mangoes`.

## Choosing good names

These two programs do the same thing. Which would you rather fix at the end of a long day?

```python run
a = 40
b = 6
print(a * b)
```
```output
240
```

```python run
seats_per_bus = 40
buses = 6
print(seats_per_bus * buses)
```
```output
240
```

A name can have letters, numbers and underscores. It can't start with a number or contain a space. Capital letters matter: `Score` and `score` are two different names.

## Mixing words and values

Put an `f` before the opening quotation mark, and Python will swap anything in curly brackets for its value. This is called an **f-string**.

```python run
name = "Ebele"
goals = 3
print(f"{name} scored {goals} goals.")
print(f"One more would make {goals + 1}.")
```
```output
Ebele scored 3 goals.
One more would make 4.
```

If you forget the `f`, you will see the curly brackets themselves on the screen. Everybody does this at least once.

:::activity Activity 2: Follow the value
Fill in what `water` holds after each line. Use only your pencil.

```python part
water = 20
water = water - 5
water = water * 2
water = water + 1
```

| After line | water holds |
|---|---|
| 1 | |
| 2 | |
| 3 | |
| 4 | |

Now write a program with two variables, `rows` and `chairs_in_row`, that prints the number of chairs in a hall.

___ 4
:::

# 3. Asking questions

So far, every program has done the same thing each time. `input` lets the person using the program change what happens.

```python run in=Tamuno
name = input("What should I call you? ")
print(f"Welcome, {name}.")
```
```output
What should I call you? Tamuno
Welcome, Tamuno.
```

The program stops at `input` and waits. Whatever the person types is stored in `name`. A nickname is fine here, and so is an invented one.

## The trap: typed numbers are text

Here is a program with a surprise in it. Predict the output if somebody types 5.

```python run in=5
loaves = input("How many loaves? ")
print(loaves * 2)
```
```output
How many loaves? 5
55
```

It says 55, not 10. `input` always gives you a string, even if the person typed digits. When you multiply a string by 2, Python repeats it. To get a number, wrap it in `int`, which is short for "integer", a whole number.

```python run in=5
loaves = int(input("How many loaves? "))
print(loaves * 2)
```
```output
How many loaves? 5
10
```

:::example Worked example: sharing the bill
Four friends buy a large plate of small chops. The program should ask for the price and the number of friends, then say what each one pays.

```python run in=3000|4
price = int(input("Price in naira: "))
friends = int(input("How many friends? "))
each = price // friends
left_over = price % friends
print(f"Each pays {each} naira.")
print(f"Left over: {left_over} naira.")
```
```output
Price in naira: 3000
How many friends? 4
Each pays 750 naira.
Left over: 0 naira.
```

`//` divides and keeps only the whole part. `%` gives the remainder. Try it with 1,000 naira and 3 friends (type `1000`, with no comma). You should get 333 each and 1 left over.
:::

:::activity Activity 3: Ask and answer
Write a program that asks for a number of weeks and prints how many days that is.

___ 4

What would happen if you forgot `int`? Try 3 weeks in your head first.

___ 2
:::

# 4. Making choices

Before Sani leaves the house he looks at the sky. If there are dark clouds, he takes an umbrella. Otherwise he leaves it. One question, two paths.

```python run in=yes
clouds = input("Dark clouds? yes or no: ")
if clouds == "yes":
    print("Take the umbrella.")
else:
    print("Leave it at home.")
print("Have a good day.")
```
```output
Dark clouds? yes or no: yes
Take the umbrella.
Have a good day.
```

Three small things hold this together:

- **Two equals signs** ask a question: are these the same? One equals sign stores a value.
- **The colon** at the end of the `if` line says "here comes the part that depends on this".
- **The spaces** at the start of a line, called **indentation**, show which lines belong to the `if`. Use four spaces each time.

The last line isn't indented, so it runs whatever the answer was.

## Comparing numbers

| Code | Is it true when... |
|---|---|
| `a == b` | they are the same |
| `a != b` | they are different |
| `a < b` | a is smaller |
| `a > b` | a is bigger |
| `a <= b` | a is smaller or the same |
| `a >= b` | a is bigger or the same |

## More than two paths

`elif` is short for "else if". Python checks each question in order and takes the **first** path that is true. Then it skips the rest.

```python run in=28
heat = int(input("Temperature today: "))
if heat >= 35:
    print("Very hot. Drink plenty of water.")
elif heat >= 25:
    print("Warm. Find some shade at noon.")
else:
    print("Cool. You may want a jumper.")
```
```output
Temperature today: 28
Warm. Find some shade at noon.
```

Order matters here. If you asked `heat >= 25` first, a day of 38 degrees would be called "Warm", because 38 is also at least 25, and Python would never reach the second question.

:::activity Activity 4: Test the edges
Programs often go wrong exactly where one path meets another. For the temperature program, write what you expect for each number.

| Temperature | Expected first word |
|---|---|
| 36 | |
| 35 | |
| 34 | |
| 25 | |
| 24 | |

Now write a program for a children's ride. Anyone 120 cm or taller may ride. Anyone shorter gets a kind message.

___ 6
:::

# 5. Again and again

Suppose you want to print the 7 times table. You could write twelve `print` lines. Or you could say it once and let Python repeat it.

```python run
for number in range(1, 6):
    print(f"7 x {number} = {7 * number}")
```
```output
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
```

This is a **loop**. `range(1, 6)` counts 1, 2, 3, 4, 5. It starts at the first number and stops *before* the second. That catches everyone out at first. One way to remember it: a danfo that turns round just before it reaches the last bus stop.

Each time round, `number` holds the next value, and the indented line runs again. To get the full table up to 12, what would you change? Work it out, then try it.

## Keeping a running total

This pattern turns up in a great many programs. Start a total at zero. Add to it on every trip round the loop. Show it when the loop has ended.

```python run in=200|150|300
total = 0
for day in range(1, 4):
    saved = int(input(f"Naira saved on day {day}: "))
    total = total + saved
print(f"You saved {total} naira.")
```
```output
Naira saved on day 1: 200
Naira saved on day 2: 150
Naira saved on day 3: 300
You saved 650 naira.
```

The `print` line isn't indented, so it happens once, after the loop. If you indent it, you will see the total grow each day. Neither is wrong. It depends on what you want.

## While something is true

A `for` loop is good when you know how many times to repeat. A `while` loop carries on for as long as its question is true.

```python run in=red|green|blue
guess = ""
while guess != "blue":
    guess = input("Guess my colour: ")
print("Yes, it was blue.")
```
```output
Guess my colour: red
Guess my colour: green
Guess my colour: blue
Yes, it was blue.
```

:::note A loop that never stops
If the question in a `while` loop is always true, the loop never ends. Nothing is damaged. Press the Stop button, or Ctrl and C together on a computer. Then ask: which line inside the loop was meant to change the answer?
:::

:::activity Activity 5: Loop practice
1. What numbers does `range(2, 7)` give?

___ 1

2. Write a loop that prints a countdown: 5, 4, 3, 2, 1, then "Go!". Hint: inside a loop that counts from 0 to 4, what is `5 - number`?

___ 4

3. Look at the savings program. What would happen if `total = 0` were inside the loop?

___ 2
:::

# 6. Lists

A market trader doesn't keep a separate notebook for each customer. There is one book with many lines. A Python **list** keeps many values under one name.

```python run
stops = ["Kano", "Zaria", "Kaduna", "Abuja"]
print(stops[0])
print(stops[3])
print(len(stops))
```
```output
Kano
Abuja
4
```

The number in square brackets is a position, called an **index**. Python counts from 0, so the first item is `stops[0]`. A list of four things has positions 0, 1, 2 and 3. `len` tells you how many items there are.

## Changing a list

```python run
bag = ["ruler", "pencil"]
bag.append("notebook")
bag.remove("ruler")
print(bag)
print("pencil" in bag)
```
```output
['pencil', 'notebook']
True
```

`append` adds to the end. `remove` takes out the first match. The word `in` asks whether something is there, and the answer is either `True` or `False`.

## Lists and loops

A `for` loop can walk along a list and hand you each item in turn.

```python run
scores = [6, 9, 4, 8]
best = scores[0]
for score in scores:
    if score > best:
        best = score
print(f"Best score: {best}")
```
```output
Best score: 9
```

Here is how it works. We pretend the first score is the best. Then we look at each one. If it beats the best so far, it takes its place. You would do the same with a pile of exam papers.

Python has a ready-made `max(scores)` that does the job in one step. It is still worth writing the long way once, so that you know what the short way does.

:::activity Activity 6: Work with a list
Use this list: `rain = [0, 12, 3, 0, 25]`. It holds millimetres of rain for five days.

1. What is `rain[1]`? What is `rain[4]`?

___ 1

2. What happens if you ask for `rain[5]`? Why?

___ 2

3. Write a loop that counts the dry days, where the rain is 0.

___ 6
:::

# 7. Reading the red text

When Python can't carry on, it stops and prints an error message. Many people see red text and close the window. Read it instead. It is the most helpful thing on the screen.

Read the **last line** first. It gives the kind of error, then a reason. Then look for the line number above it. The wording may differ a little from one version of Python to another.

## Five errors you will meet

**SyntaxError** means Python couldn't read the code at all. Something is missing or in the wrong place.

```python bug
print("Hello"
```
```output error
SyntaxError: '(' was never closed
```

**NameError** means you used a name that Python hasn't seen. Usually it is a spelling mistake.

```python bug
score = 5
print(scroe)
```
```output error
NameError: name 'scroe' is not defined
```

**TypeError** means two things don't go together, such as joining text and a number with `+`.

```python bug
print("Age: " + 11)
```
```output error
TypeError: can only concatenate str (not "int") to str
```

"Concatenate" means join end to end. The easy cure is an f-string: `print(f"Age: {11}")`.

**ValueError** means the kind of thing is right but its value can't be used.

```python bug
age = int("twelve")
```
```output error
ValueError: invalid literal for int() with base 10: 'twelve'
```

**IndexError** means you asked a list for a position it doesn't have.

```python bug
days = ["Mon", "Tue"]
print(days[2])
```
```output error
IndexError: list index out of range
```

## The quiet kind

The hardest mistakes give no message at all. The program runs and the answer is wrong. This one should find the average of three marks.

```python run
total = 6 + 8 + 10
average = total / 2
print(average)
```
```output
12.0
```

An average of 6, 8 and 10 can't be 12, because 12 is bigger than all of them. That one thought finds the bug: we divided by 2 and not 3. Always ask whether an answer is reasonable.

## A method for being stuck

1. Read the last line of the message.
2. Go to the line it names. If that line looks fine, check the one above it.
3. Put in a `print` to see what a variable really holds.
4. Change **one** thing, then run it again.
5. Explain the code out loud, line by line, to a person or a goat. You will often hear the mistake yourself.
6. Take a break. This is a real technique.

:::activity Activity 7: Bug hunt
Each piece of code has one mistake. Name it and fix it.

A. This one should print a message.

```python bug
age = 12
if age > 10
    print("Older than ten")
```

___ 2

B. This one should print 1 to 5.

```python part
for n in range(1, 5):
    print(n)
```

___ 2

C. This one should name a colour.

```python bug
colour = "green"
print(f"I like {color}")
```

___ 2
:::

# 8. Your own instructions, and a quiz

Python knows `print` and `len`. You can teach it new words. A **function** is a named set of instructions that you can use whenever you like.

```python run
def greet(name, times):
    for turn in range(times):
        print(f"Sannu, {name}!")

greet("Laraba", 2)
greet("Chidi", 1)
```
```output
Sannu, Laraba!
Sannu, Laraba!
Sannu, Chidi!
```

`def` means "define". The names in brackets are **parameters**, which are gaps that get filled in when you use the function. Defining a function doesn't run it. The last two lines do that, and it is known as **calling** the function.

A function can also work something out and hand the answer back with `return`.

```python run
def area(length, width):
    return length * width

garden = area(8, 5)
print(garden)
print(area(3, 3))
```
```output
40
9
```

## The whole thing: a quiz game

This program uses everything in the book: variables, input, choices, a loop, lists and a function. Read it once from top to bottom before you type it.

```python run in=jos|Abuja|8
def ask(question, answer):
    reply = input(question + " ")
    if reply.strip().lower() == answer.lower():
        print("Correct.")
        return 1
    print(f"Not this time. It was {answer}.")
    return 0

questions = [
    "Which city is the capital of Plateau State?",
    "Which city is the capital of Nigeria?",
    "How many legs does a spider have?",
]
answers = ["Jos", "Abuja", "8"]

score = 0
for i in range(len(questions)):
    score = score + ask(questions[i], answers[i])

print(f"You scored {score} out of {len(questions)}.")
if score == len(questions):
    print("A full house.")
```
```output
Which city is the capital of Plateau State? jos
Correct.
Which city is the capital of Nigeria? Abuja
Correct.
How many legs does a spider have? 8
Correct.
You scored 3 out of 3.
A full house.
```

Three parts may be new:

- `reply.strip()` removes spaces from both ends. `.lower()` turns capitals into small letters. Together they make sure that `jos` and `JOS` both count, even with a stray space.
- `ask` returns 1 for a right answer and 0 for a wrong one, so we can add the result straight to the score.
- `i` takes the values 0, 1 and 2, so `questions[i]` and `answers[i]` always match.

:::activity Activity 8: Make it yours
Choose at least two changes and write your plan before you code.

- [ ] Replace the questions with a subject you know well.
- [ ] Add a different message for a score of 0.
- [ ] Give the player a second try at each question.
- [ ] Ask for a nickname and use it at the end.

___ 5
:::

:::note Is this AI?
No. The quiz follows rules that you wrote. It has learned nothing from examples, and it can't mark an answer you didn't prepare. That is also its strength: you know exactly what it will do.
:::

## Can I do these?

- [ ] Print words and the answers to sums
- [ ] Store a value and change it
- [ ] Ask a question and turn the answer into a number
- [ ] Choose a path with `if`, `elif` and `else`
- [ ] Repeat with `for` and `while`
- [ ] Keep things in a list and go through them
- [ ] Read an error message from the last line
- [ ] Write a function that returns something

If a box is empty, you know which chapter to visit again. That's all an empty box means.

# Answers

There are many ways to write a correct program. If yours looks different and passes your tests, it is right.

**Activity 1.** It prints `3 + 3`, then `6`, then `The end`. The first line has quotation marks, so Python shows the characters.

**Activity 2.** The values are 20, 15, 30 and 31. One program for the hall:

```python run
rows = 10
chairs_in_row = 12
print(rows * chairs_in_row)
```
```output
120
```

**Activity 3.** One way:

```python run in=3
weeks = int(input("How many weeks? "))
print(weeks * 7)
```
```output
How many weeks? 3
21
```

Without `int`, the text "3" is repeated seven times, and you get 3333333.

**Activity 4.** 36: Very. 35: Very. 34: Warm. 25: Warm. 24: Cool. The ride:

```python run in=120
height = int(input("Height in cm: "))
if height >= 120:
    print("You may ride.")
else:
    print("Not yet. Try the small train.")
```
```output
Height in cm: 120
You may ride.
```

If you wrote `height > 120`, someone exactly 120 cm tall would be turned away. That is an edge worth testing.

**Activity 5.** (1) 2, 3, 4, 5 and 6. (2) One way:

```python run
for number in range(5):
    print(5 - number)
print("Go!")
```
```output
5
4
3
2
1
Go!
```

`range(5)` is a short way to write `range(0, 5)`. (3) The total would go back to zero every day, so the program would report only the last day's saving.

**Activity 6.** (1) 12 and 25. (2) You get an IndexError. Five items have positions 0 to 4, so there is no position 5. (3) One way:

```python run
rain = [0, 12, 3, 0, 25]
dry = 0
for amount in rain:
    if amount == 0:
        dry = dry + 1
print(dry)
```
```output
2
```

**Activity 7.** A: the colon is missing after `age > 10`. B: `range(1, 5)` stops at 4, so use `range(1, 6)`. There is no error message, because this is the quiet kind. C: the variable is spelled `colour` but the print line uses `color`. Either spelling works if you use the same one both times.

**Activity 8.** Your choice. To give a second try, you could put the question inside a `for` loop that runs twice and return 1 as soon as the reply is right.

# Glossary

**Bug:** a mistake in a program.

**Call:** to use a function, for example `greet("Laraba", 2)`.

**Comment:** a note for people, starting with `#`. Python ignores it.

**Function:** a named set of instructions you can use again.

**Indentation:** spaces at the start of a line that show which lines belong together.

**Index:** the position of an item in a list, counting from 0.

**Input:** what goes into a program. In Python, `input` waits for typing.

**Integer:** a whole number, such as 7 or 120.

**List:** many values kept in order under one name.

**Loop:** instructions that repeat.

**Output:** what a program shows or produces.

**Parameter:** a name in a function's brackets that receives a value.

**Program:** instructions a computer can follow.

**Python:** a programming language used by beginners and professionals.

**String:** text, written inside quotation marks.

**Variable:** a name that holds a value.

# For parents

You can support this book without knowing how to code. In some ways it helps if you don't, because your child has to explain things to you, and explaining is one of the best ways to learn.

## What to say when it breaks

Try not to take the keyboard. These questions do more good:

1. What did you want it to do?
2. What did it do instead?
3. What does the last line of the message say?
4. What is the last thing you changed?

If your child is close to tears, stop for the day. Coming back tomorrow isn't giving up. Bugs often look obvious after a night's sleep.

## A steady pace

One chapter a week is plenty. Chapters 3, 5 and 7 are where many learners slow down, so allow extra time there. Short, regular sessions of 20 to 30 minutes suit most children better than a long one at the weekend.

If power or data is a difficulty, use the pencil activities. Predicting what code will print is real programming practice.

## Signs of progress

Don't measure progress by the number of pages. Look for these:

- [ ] They predict before they run.
- [ ] They read the error before asking for help.
- [ ] They change one thing at a time.
- [ ] They alter an example to see what happens.
- [ ] They can tell you what a line does in ordinary words.

## About AI and coding

AI tools can write code like the programs in this book in seconds. It is still worth learning to do it by hand. A person who can't read code can't tell whether the AI's code is right. We suggest finishing this book without an AI helper. *Build Your First App with AI*, another book in this set, shows how to use one sensibly afterwards.
