import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 56,
    description: 'Let your program ask questions and use the answers, and find out why it sometimes treats 2 as a word.',
    objectives: ['Ask the user a question with input', 'Turn typed text into a number with int', 'Decide when an answer should stay as text'],
    skills: ['python', 'logic'],
    blocks: [
      {
        id: 'ticket-trouble', stage: 'discover', type: 'story', title: 'The ticket machine that went mad',
        panels: [
          { text: 'Tunde’s program sold tickets for the school play. It asked how many you wanted and multiplied the answer by 500 naira.' },
          { speaker: 'Program', text: 'How many tickets?' },
          { text: 'The first customer typed 2. The screen filled with twos: 22222222222222, line after line, five hundred of them.' },
          { speaker: 'Tunde', text: 'I asked for two times five hundred. Where did I go wrong?' },
        ],
      },
      { id: 'diagnose', stage: 'discover', type: 'multipleChoice', question: 'You know what "ha" * 3 does. What probably happened in Tunde’s program?', options: [{ id: 'text', text: 'The program was holding the answer as the text "2", and repeated it 500 times' }, { id: 'big', text: 'The number was too big for Python' }, { id: 'typed', text: 'The customer held the key down for too long' }], answer: 'text', explanation: 'Repeating is what * does to a string. The customer typed one 2, but the program received it as a character, not as an amount.', hints: ['Think back to repeating strings. Which kind of value gets copied over and over?'] },
      {
        id: 'asking', stage: 'understand', type: 'richText',
        body: 'The tool for asking is `input`. The text in its brackets is the question:\n\n- `town = input("Where are you going? ")`\n\nThe program stops and waits. When the user presses Enter, whatever they typed is stored in `town`. The space before the last quote mark only keeps the answer from touching the question.\n\nThere is one rule to remember: **input always gives you text**. Python cannot know whether `07` is a number, a jersey or a code, so it leaves the decision to you.',
      },
      {
        id: 'converting', stage: 'understand', type: 'richText',
        body: 'When you want a whole number, wrap the text in `int`, short for *integer*:\n\n- `age_text = input("Age? ")`\n- `age = int(age_text)`\n\nOr do both on one line: `age = int(input("Age? "))`. Count the brackets at the end; there must be two. Use `float` in place of `int` for decimals such as `2.5`.\n\nIf the user types `ten`, then `int` stops the program with an error. It can convert the characters `10`, but it cannot read words. A clear question, such as “Age in years, as digits?”, makes that less likely.',
      },
      { id: 'text-or-int', stage: 'understand', type: 'dragDrop', prompt: 'A clinic program asks six questions. Which answers need int, and which should stay as text?', categories: [{ id: 'int', label: 'Use int' }, { id: 'keep', label: 'Keep as text' }], items: [{ id: 'a', text: 'How many people are waiting?', category: 'int' }, { id: 'b', text: 'Which room is the nurse in, such as 07B?', category: 'keep' }, { id: 'c', text: 'What is the name of the medicine?', category: 'keep' }, { id: 'd', text: 'How many tablets are in the box?', category: 'int' }, { id: 'e', text: 'What is the phone code for the area, such as 064?', category: 'keep' }], explanation: 'The question to ask is “will I do arithmetic with this?” You might add up people or tablets. A phone code only uses digits as labels, and int would throw away its leading zero.', hints: ['Would adding 1 to the answer make any sense?', 'One of these has digits but is really a label.'] },
      {
        id: 'fix-tickets', stage: 'experiment', type: 'python', title: 'Repair the ticket machine',
        instructions: 'Run it and type `2` to see the problem for yourself. Then repair it so that `total` is a sum of money.\n\nThe last line should print something like `Total: 1000 naira`.',
        starterCode: `count = input("How many tickets? ")
total = count * 500
print("Total:", total, "naira")
`,
        solution: `count = int(input("How many tickets? "))
total = count * 500
print("Total:", total, "naira")
`,
        sampleInputs: ['2'],
        tests: [
          { kind: 'expression', inputs: ['2'], expression: 'total == 1000', equals: 'True', label: 'Two tickets cost 1000' },
          { kind: 'expression', inputs: ['7'], expression: 'total == 3500', equals: 'True', label: 'Seven tickets cost 3500' },
          { kind: 'output', inputs: ['3'], contains: ['Total: 1500 naira'], label: 'The total is printed clearly' },
        ],
        explanation: 'The multiplication was never the problem. The value reaching it was the wrong type. When a sum behaves strangely, check what kind of value you are feeding it.',
        hints: ['Which line creates the wrong type of value?', 'The converter wraps around the whole input part, so you need one more bracket at the end.'],
      },
      {
        id: 'silly-story', stage: 'create', type: 'python', title: 'A story with holes in it',
        instructions: 'Write a program that asks **three** questions, in this order, then prints a short silly story using all three answers.\n\n1. An animal, stored in `animal`.\n2. A place, stored in `place`.\n3. A whole number, stored in `number` using `int`.\n\nSomewhere in the story, use `number + 1` or `number * 2`, so that the maths matters.',
        starterCode: `animal = input("Name an animal: ")
print(f"Once there was a {animal}.")
`,
        solution: `animal = input("Name an animal: ")
place = input("Name a place: ")
number = int(input("Pick a whole number: "))
print(f"A {animal} walked into {place} and ordered {number} plates of rice.")
print(f"The cook gave it {number * 2} by mistake. It ate them all.")
`,
        sampleInputs: ['tortoise', 'the post office', '4'],
        tests: [
          { kind: 'expression', inputs: ['camel', 'Yola', '6'], expression: "(animal, place) == ('camel', 'Yola')", equals: 'True', label: 'The first two answers are stored as text' },
          { kind: 'expression', inputs: ['camel', 'Yola', '6'], expression: 'number == 6', equals: 'True', label: 'number is a real number' },
          { kind: 'source', pattern: 'number\\s*[-+*/]|[-+*/]\\s*number', label: 'The story does some maths with number' },
          { kind: 'source', pattern: 'print\\([\\s\\S]*place', label: 'The place appears in the story' },
        ],
        explanation: 'The program is fixed, yet every reader gets a different story. It is worth being clear about why: people supplied the new parts. The program itself did not make anything up.',
        hints: ['Get one question working before adding the next.', 'Inside an f-string, the curly brackets can hold a small sum as well as a name.'],
      },
      { id: 'kind-questions', stage: 'reflect', type: 'reflection', question: 'Your user is a grandparent who has never used a program. How would you word a question so that they type something your program can use?', starters: ['I would tell them to…', 'I would give an example, like…'], minWords: 10 },
      { id: 'ask-at-home', stage: 'reflect', type: 'parentDiscussion', question: 'Which machines or phone menus have asked you a question, and what happened when your answer was not what they expected?' },
    ],
    quiz: [
      { id: 'q1', type: 'trueFalse', statement: 'If the user types 15, input gives the program the number 15, ready for adding.', answer: false, explanation: 'It gives the text "15". Adding 1 to that causes an error until you convert it with int.', hints: ['What type does input always give back?'] },
      { id: 'q2', type: 'multipleChoice', question: 'a = input("First? ") and b = input("Second? "). The user types 4 and then 5. What does print(a + b) show?', options: [{ id: 'a', text: '9' }, { id: 'b', text: '4 5' }, { id: 'c', text: 'An error' }, { id: 'd', text: '45' }], answer: 'd', explanation: 'Both answers are text, and + joins text end to end. No error appears, which is what makes this mistake easy to miss.', hints: ['What does + do when both sides are strings?'] },
      { id: 'q3', type: 'multipleChoice', question: 'Which line has the right brackets?', options: [{ id: 'a', text: 'bags = int(input("Bags? ")' }, { id: 'b', text: 'bags = int(input("Bags? "))' }, { id: 'c', text: 'bags = int input("Bags? ")' }], answer: 'b', explanation: 'Two brackets open, one after int and one after input, so two must close.', hints: ['Count the opening brackets, then count the closing ones.'] },
      { id: 'q4', type: 'multipleChoice', question: 'A program asks “How far is it?” and does int(input(...)). One user types “12 km” and it crashes. What is the best first improvement?', options: [{ id: 'a', text: 'Ask “How many kilometres? Type digits only, such as 12.”' }, { id: 'b', text: 'Remove int, so that nothing can crash' }, { id: 'c', text: 'Tell users off for typing it wrongly' }], answer: 'a', explanation: 'The user gave a sensible reply to a vague question. Removing int avoids the crash, but then the distance is text and no sum will work.', hints: ['Did the user do anything unreasonable?', 'Will the program still be able to calculate?'] },
    ],
    parentQuestion: 'Why does Python treat a typed number as text until you convert it?',
  },
  {
    number: 57,
    description: 'Teach a program to check something first, and act only when the check comes out true.',
    objectives: ['Write a comparison that is True or False', 'Use if with an indented block', 'Tell = apart from =='],
    skills: ['python', 'logic'],
    blocks: [
      { id: 'dust', stage: 'discover', type: 'richText', body: 'It is January in Maiduguri. The harmattan has turned the sky the colour of weak tea. A sensor on a school roof measures dust every hour, and a small program reads the number.\n\nOn a clear day the program should stay quiet. On a dusty day it should warn the sports teacher. Every program you have written so far runs **all** of its lines, every time. That will not do here.' },
      { id: 'dust-think', stage: 'discover', type: 'multipleChoice', question: 'What does the program need that yours did not have?', options: [{ id: 'more', text: 'More print lines' }, { id: 'feel', text: 'A way of feeling the dust, as a person would' }, { id: 'skip', text: 'A way of skipping some lines, depending on a check' }], answer: 'skip', explanation: 'It needs lines that run only under a condition. No feeling is involved: it will compare one number with another and act on the result.', hints: ['On a clear day, what should happen to the warning line?'] },
      {
        id: 'questions', stage: 'understand', type: 'richText',
        body: 'A **condition** is a question with only two answers: `True` or `False`. You build one with a comparison sign:\n\n- `>` greater than, `<` less than\n- `>=` at least, `<=` at most\n- `==` the same as\n- `!=` not the same as\n\nThe double sign matters. One `=` *gives* a value to a name: `dust = 180`. Two of them *ask* whether values match: `dust == 180`. Mixing them up is among the most common slips in all of programming, so nobody will be surprised when you do it.',
      },
      { id: 'true-or-false', stage: 'understand', type: 'dragDrop', prompt: 'dust is 150 and place is "roof". Sort the conditions.', categories: [{ id: 't', label: 'True' }, { id: 'f', label: 'False' }], items: [{ id: 'a', text: 'dust > 150', category: 'f' }, { id: 'b', text: 'dust >= 150', category: 't' }, { id: 'c', text: 'place == "Roof"', category: 'f' }, { id: 'd', text: 'place != "gate"', category: 't' }, { id: 'e', text: 'dust == 100 + 50', category: 't' }], explanation: 'A number is not greater than itself, but it is “at least” itself. "roof" and "Roof" differ by a capital letter, and to Python that is enough to make them different.', hints: ['Watch the edge: is 150 bigger than 150?', 'Check the capital letters.'] },
      {
        id: 'indent', stage: 'understand', type: 'richText',
        body: 'An `if` line ends with a **colon**. The lines that depend on it are pushed in by four spaces. That push is called **indentation**, and Python uses it to know what belongs to the `if`.\n\nWhen the condition is `True`, the indented lines run. When it is `False`, Python jumps over them. Either way it then carries on with the next line that is not indented.\n\nOther languages mark these groups with brackets. In Python the spaces do that job, so a missing indent is an error, and an extra one can change what the program does.',
      },
      {
        id: 'dust-alert', stage: 'experiment', type: 'python', title: 'The dust alert',
        instructions: 'The number 150 is this school’s own invented limit.\n\nFinish the program so that when `dust` is **more than** `150`, `advice` changes to `Move sports indoors`. On other days `advice` should stay as `Sports as usual`.\n\nTest it three times: with a low number, a high number, and exactly `150`.',
        starterCode: `dust = int(input("Dust reading: "))
advice = "Sports as usual"

if dust > 0:
    print("Reading received.")

print(advice)
`,
        solution: `dust = int(input("Dust reading: "))
advice = "Sports as usual"

if dust > 0:
    print("Reading received.")

if dust > 150:
    advice = "Move sports indoors"

print(advice)
`,
        sampleInputs: ['180'],
        tests: [
          { kind: 'output', inputs: ['210'], contains: ['Move sports indoors'], label: 'A high reading gives the warning' },
          { kind: 'expression', inputs: ['40'], expression: 'advice', equals: "'Sports as usual'", label: 'A low reading leaves the advice alone' },
          { kind: 'expression', inputs: ['150'], expression: 'advice', equals: "'Sports as usual'", label: 'Exactly 150 is not over the limit' },
        ],
        explanation: 'advice begins with the ordinary answer, and the if replaces it only when needed. Testing the edge, exactly 150, is a habit worth keeping: that is where > and >= part ways.',
        hints: ['The if already in the program shows you the shape: condition, colon, then an indented line.', 'Where must your new if go, so that advice is ready before it is printed?'],
      },
      {
        id: 'riddle', stage: 'create', type: 'python', title: 'The riddle keeper',
        instructions: 'The answer to your riddle is `shadow`. Write the clue in your own words, without using the word itself.\n\n1. Ask the riddle with `input` and store the reply in `guess`.\n2. Start with `solved = False`.\n3. If the guess is `shadow`, set `solved` to `True` and print a message that you choose.\n\nPeople type `Shadow` and `SHADOW` as well. Make all of those count.',
        starterCode: `solved = False
guess = input("Your clue goes here: ")
`,
        solution: `solved = False
guess = input("I am long at dawn, short at noon, and I never leave your feet. What am I? ")
if guess.lower() == "shadow":
    solved = True
    print("The gate swings open.")
`,
        sampleInputs: ['shadow'],
        tests: [
          { kind: 'expression', inputs: ['shadow'], expression: 'solved', equals: 'True', label: 'The right answer is accepted' },
          { kind: 'expression', inputs: ['SHADOW'], expression: 'solved', equals: 'True', label: 'Capital letters are accepted too' },
          { kind: 'expression', inputs: ['a goat'], expression: 'solved', equals: 'False', label: 'A wrong answer is not accepted' },
          { kind: 'source', pattern: '^\\s*if\\b.*:', label: 'It uses if' },
        ],
        explanation: 'Turning the guess into small letters before comparing means one check covers every mixture of capitals. The program still does not understand the riddle. It only checks whether two strings match.',
        hints: ['Change the guess into one kind of letters first, then compare.', 'Two lines have to be indented under the if.'],
      },
      { id: 'limit', stage: 'reflect', type: 'reflection', question: 'Who should decide the number at which a warning goes off: the programmer, or somebody else? Why?', starters: ['The programmer may not know…'], minWords: 10 },
      { id: 'house-rules', stage: 'reflect', type: 'parentDiscussion', question: 'Turn three house rules into sentences that begin with “if”. What exactly is the condition in each?', tip: '“If it looks like rain, bring in the washing” is harder to turn into code than it sounds. What counts as looking like rain?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'You need at least 5 players to start a game. Which condition is right?', options: [{ id: 'a', text: 'players > 5' }, { id: 'b', text: 'players = 5' }, { id: 'c', text: 'players >= 5' }, { id: 'd', text: 'players <= 5' }], answer: 'c', explanation: '“At least 5” includes 5 itself, so > 5 would keep a team of exactly five waiting. A single = gives a value; it does not ask a question.', hints: ['Test each one with exactly 5 players.'] },
      { id: 'q2', type: 'trueFalse', statement: 'When an if condition is False, Python stops the whole program.', answer: false, explanation: 'It skips the indented lines and carries on with whatever comes after them.', hints: ['On a day with little dust, did the advice still get printed?'] },
      { id: 'q3', type: 'multipleChoice', question: 'level is 3. The line if level > 5: has print("Tank filling") indented below it. After that comes print("Check complete"), not indented. What appears?', options: [{ id: 'a', text: 'Only Check complete' }, { id: 'b', text: 'Only Tank filling' }, { id: 'c', text: 'Both messages' }, { id: 'd', text: 'Nothing' }], answer: 'a', explanation: '3 is not greater than 5, so the indented line is skipped. The other line does not belong to the if, so it runs every time.', hints: ['Which of the two lines belongs to the if?'] },
      { id: 'q4', type: 'matching', prompt: 'Match each line to what it does.', pairs: [{ left: 'pin = "red"', right: 'Stores a value' }, { left: 'pin == "red"', right: 'Asks whether two values match' }, { left: 'pin != "red"', right: 'Asks whether two values are different' }], explanation: 'One equals sign stores. Two compare. The exclamation mark turns “the same” into “not the same”.', hints: ['Count the equals signs, and look for the exclamation mark.'] },
    ],
    parentQuestion: 'What is the difference between = and == in Python?',
  },
  {
    number: 58,
    description: 'Handle every possibility: this, that, or otherwise. Then hunt a bug that hides in the order of the checks.',
    objectives: ['Use else and elif so that exactly one branch runs', 'Put conditions in an order that works', 'Combine conditions with and and or'],
    skills: ['python', 'logic', 'critical-thinking'],
    blocks: [
      { id: 'gate-order', stage: 'discover', type: 'ordering', prompt: 'A museum guard checks tickets from the top of a list and stops at the first rule that fits. A visitor aged 3 should go in free. Order the rules so that everybody gets the right price.', items: ['If under 5: free', 'If under 16: 200 naira', 'If under 60: 500 naira', 'Anyone else: 300 naira'], explanation: 'A 3-year-old is under 5, under 16 and under 60. Only the first rule that fits counts, so the narrowest rule must come first. “Anyone else” has to be last, because it fits everyone.', hints: ['Which rules fit a 3-year-old? Which one should win?', 'One rule would catch every visitor if it came too early.'] },
      {
        id: 'else-elif', stage: 'understand', type: 'richText',
        body: 'You already know `if`. Two partners complete the set:\n\n- `elif`, short for “else if”, is checked only when everything above it was `False`\n- `else` has no condition; it catches whatever is left\n\nTogether they form a chain. Python walks down it, runs the **first** branch whose condition is `True`, and skips the rest. A chain has one `if`, as many `elif` parts as you need, and at most one `else`, at the end.\n\nAll of them start in the same column, each ends with a colon, and the lines below each are indented.',
      },
      { id: 'two-ifs', stage: 'understand', type: 'multipleChoice', question: 'A program has separate checks: if age < 5 prints Free, then if age < 16 prints 200. Both use if, with no elif. What does a 3-year-old see?', options: [{ id: 'both', text: 'Free, and then 200 as well' }, { id: 'free', text: 'Free only' }, { id: 'two', text: '200 only' }], answer: 'both', explanation: 'Two separate if statements are two separate questions, and the answer to both is yes. Changing the second to elif links them into one chain, so that only the first match runs.', hints: ['Does the second if know anything about the first one?'] },
      { id: 'and-or', stage: 'understand', type: 'richText', body: 'Sometimes one check needs two facts. Join them with a small word:\n\n- `if raining and has_umbrella:` needs **both** to be true\n- `if day == "Saturday" or day == "Sunday":` needs **at least one**\n\nWrite each side as a complete comparison. `if day == "Saturday" or "Sunday":` reads well in English, but Python treats the lonely `"Sunday"` as true every time, so the check always passes. No error message appears. The program is simply wrong.' },
      {
        id: 'grade-bug', stage: 'experiment', type: 'python', title: 'The generous grader',
        instructions: 'In this invented class, 80 and above is `Excellent`, 50 and above is `Pass`, and anything lower is `Try again`.\n\nAdaobi scored `92` and was told `Pass`. Every line is spelt correctly, so what is wrong?\n\nMend the chain, and add the missing `else`.',
        starterCode: `score = int(input("Score: "))
result = "?"

if score >= 50:
    result = "Pass"
elif score >= 80:
    result = "Excellent"

print(result)
`,
        solution: `score = int(input("Score: "))
result = "?"

if score >= 80:
    result = "Excellent"
elif score >= 50:
    result = "Pass"
else:
    result = "Try again"

print(result)
`,
        sampleInputs: ['92'],
        tests: [
          { kind: 'expression', inputs: ['92'], expression: 'result', equals: "'Excellent'", label: '92 is Excellent' },
          { kind: 'expression', inputs: ['80'], expression: 'result', equals: "'Excellent'", label: 'Exactly 80 is Excellent' },
          { kind: 'expression', inputs: ['64'], expression: 'result', equals: "'Pass'", label: '64 is a Pass' },
          { kind: 'expression', inputs: ['31'], expression: 'result', equals: "'Try again'", label: '31 is Try again' },
          { kind: 'source', pattern: '^\\s*else\\s*:', label: 'The chain ends with else' },
        ],
        explanation: '92 is at least 50, so the first branch grabbed it and the second never had a chance. In a chain, strict conditions go before loose ones, as at the museum gate.',
        hints: ['Be Python: take 92 and walk down the chain from the top. Where do you stop?', 'The else line has no condition, but it does need a colon.'],
      },
      {
        id: 'saturday-planner', stage: 'create', type: 'python', title: 'The Saturday planner',
        instructions: 'Write a program that suggests what to do.\n\n1. Ask for the weather and store it in `weather`.\n2. Ask for the number of friends coming, and store it in `friends` as a number.\n3. Use `if`, `elif` and `else` to put a suggestion in `plan`, then print it.\n4. Use `and` or `or` at least once.\n\nOne result is fixed so that it can be checked: when the weather is `rain`, `plan` must be `Ludo`, however many friends come. You invent the other suggestions.',
        starterCode: `weather = input("Weather (sun, cloud or rain)? ")
friends = int(input("How many friends? "))
plan = ""
`,
        solution: `weather = input("Weather (sun, cloud or rain)? ")
friends = int(input("How many friends? "))
plan = ""
if weather == "rain":
    plan = "Ludo"
elif weather == "sun" and friends >= 5:
    plan = "Football"
elif friends == 0:
    plan = "Draw a comic"
else:
    plan = "Fly kites"
print(plan)
`,
        sampleInputs: ['sun', '6'],
        tests: [
          { kind: 'expression', inputs: ['rain', '0'], expression: 'plan', equals: "'Ludo'", label: 'Rain with no friends gives Ludo' },
          { kind: 'expression', inputs: ['rain', '9'], expression: 'plan', equals: "'Ludo'", label: 'Rain with nine friends gives Ludo' },
          { kind: 'expression', inputs: ['sun', '6'], expression: "plan not in ('', 'Ludo')", equals: 'True', label: 'Sun gives a different plan' },
          { kind: 'source', pattern: '^\\s*(if|elif)\\b.*\\b(and|or)\\b', label: 'A condition uses and or or' },
          { kind: 'source', pattern: '^\\s*elif\\b[\\s\\S]*^\\s*else\\s*:', label: 'The chain has elif and else' },
        ],
        explanation: 'Your planner may look clever, but every suggestion came from you. It is ordinary software: rules written by hand, followed exactly. Machine learning finds its rules from examples instead, and you will meet it later in this level.',
        hints: ['Rain beats everything else. Where in the chain should it sit?', 'Try sun, cloud and rain, each with 0 and with 6 friends. Does every case give a plan?'],
      },
      { id: 'forgotten-case', stage: 'reflect', type: 'reflection', question: 'What could a user type into your planner that you never planned for, and what would they see?', starters: ['If somebody types…'], minWords: 8 },
      { id: 'who-pays', stage: 'reflect', type: 'parentDiscussion', question: 'Find a set of prices that depends on age, distance or time. Who might feel that its rules are unfair, and which line would they change?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'How many branches of one if / elif / elif / else chain run?', options: [{ id: 'a', text: 'All those whose conditions are true' }, { id: 'b', text: 'Exactly one' }, { id: 'c', text: 'Always the last one' }, { id: 'd', text: 'Two at most' }], answer: 'b', explanation: 'The first true condition wins and the rest are skipped. If none is true, else runs. Either way it is one.', hints: ['What did the museum guard do after finding a rule that fitted?'] },
      { id: 'q2', type: 'dragDrop', prompt: 'A swing carries you if height >= 100 and height <= 150. Who can ride?', categories: [{ id: 'yes', label: 'Can ride' }, { id: 'no', label: 'Cannot ride' }], items: [{ id: 'a', text: 'Height 100', category: 'yes' }, { id: 'b', text: 'Height 99', category: 'no' }, { id: 'c', text: 'Height 151', category: 'no' }, { id: 'd', text: 'Height 128', category: 'yes' }], explanation: 'and needs both sides to be true. 151 passes the first part but fails the second. 100 is allowed, because >= includes the edge.', hints: ['Check both halves of the condition for each person.'] },
      { id: 'q3', type: 'trueFalse', statement: 'An else line needs its own condition, such as else score < 50:', answer: false, explanation: 'else means “in every other case”, so there is nothing to check. If you need a condition, use elif.', hints: ['What is left to ask, once every other check has failed?'] },
      { id: 'q4', type: 'multipleChoice', question: 'A water pump should switch on when the tank is low and the power is on. It uses: if tank < 20 or power == "on". What goes wrong?', options: [{ id: 'a', text: 'The pump never switches on' }, { id: 'b', text: 'Nothing, because the two words mean the same' }, { id: 'c', text: 'Python shows an error' }, { id: 'd', text: 'The pump tries to run even when the tank is full, as long as there is power' }], answer: 'd', explanation: 'or needs only one side to be true, so power alone is enough and the tank may overflow. This check needs and.', hints: ['Try a full tank with the power on. Is either half of the condition true?'] },
    ],
    parentQuestion: 'Why does the order of the checks matter in an if / elif / else chain?',
  },
  {
    number: 59,
    description: 'Do something ten times, or ten thousand, with two lines. Add up a total as the loop goes round.',
    objectives: ['Repeat lines with a for loop and range', 'Use the loop variable inside the loop', 'Build up a total step by step'],
    skills: ['python', 'logic'],
    blocks: [
      {
        id: 'warm-up', stage: 'discover', type: 'blockly', title: 'Remember repeat?', instructions: 'Take the lamp to the goal using **three blocks or fewer**. This is a warm-up: the same idea is about to appear as Python.',
        stageConfig: { grid: ['S......G'], facing: 'right', collectAll: false }, toolbox: ['movement', 'loops'], maxBlocks: 3,
        solution: { main: [{ op: 'repeat', times: 7, body: [{ op: 'move' }] }], functions: {} },
        explanation: 'A repeat block with one move inside does the work of seven moves. Python has its own way of saying “repeat”.', hints: ['One block can hold another. Which one does the counting?'],
      },
      {
        id: 'for-range', stage: 'understand', type: 'richText',
        body: 'Here is the Python version of “repeat 7 times”:\n\n- `for step in range(7):`\n- and below it, indented, the lines to repeat\n\n`range(7)` hands out seven numbers, one per trip round the loop. The surprise is that it starts at **0**, so the numbers are 0, 1, 2, 3, 4, 5, 6. It stops *before* 7.\n\nEach time round, the name `step` refers to the next number. You may choose any name. Give range two numbers to pick your own start: `range(1, 8)` runs from 1 up to 7. The second number is again a wall that is never reached.',
      },
      { id: 'match-range', stage: 'understand', type: 'matching', prompt: 'Which numbers does each range hand out?', pairs: [{ left: 'range(4)', right: '0, 1, 2, 3' }, { left: 'range(1, 4)', right: '1, 2, 3' }, { left: 'range(1, 5)', right: '1, 2, 3, 4' }, { left: 'range(3)', right: '0, 1, 2' }], explanation: 'With one number, counting begins at 0. In every case the last number handed out is one less than the wall.', hints: ['Find the start first. Then stop one short of the wall.'] },
      {
        id: 'running-total', stage: 'understand', type: 'richText',
        body: 'Loops are good at **adding up**. The recipe has three parts:\n\n1. Before the loop, set a total to 0.\n2. Inside the loop, add something to the total.\n3. After the loop, use the total.\n\nIndentation decides which part a line belongs to. If you set the total to 0 *inside* the loop, it forgets everything on each trip. If you print *inside* the loop, you see every step, which is annoying in a finished program and very handy when you are looking for a mistake.',
      },
      {
        id: 'savings', stage: 'experiment', type: 'python', title: 'A savings circle',
        instructions: 'Many markets have a savings group, called *ajo* or *adashe* in some places. In this one, the contribution grows: week 1 is `100` naira, week 2 is `200`, week 3 is `300`, and so on.\n\nThe program should find the total after `10` weeks. It has two bugs, both about where things start and stop. Print the total inside the loop if you want to watch what it is doing.',
        starterCode: `total = 0
for week in range(10):
    total = 0
    total = total + week * 100
print("Saved:", total)
`,
        solution: `total = 0
for week in range(1, 11):
    total = total + week * 100
print("Saved:", total)
`,
        tests: [
          { kind: 'expression', expression: 'total == 5500', equals: 'True', label: 'The total after ten weeks is right' },
          { kind: 'output', contains: ['Saved: 5500'], label: 'It is printed' },
          { kind: 'source', pattern: '^\\s*for\\s+\\w+\\s+in\\s+range', label: 'It still uses a loop' },
        ],
        explanation: 'One bug wiped the total on every trip. The other ran weeks 0 to 9 when the weeks are really 1 to 10. Being out by one like this is so common that programmers have a name for it: an off-by-one error.',
        hints: ['Say aloud what happens to total in the first two trips round the loop.', 'What is the first value of week? Is there really such a week?'],
      },
      {
        id: 'times-table', stage: 'experiment', type: 'python', title: 'Any times table',
        instructions: 'Ask for a whole number and store it in `n`. Then print its times table from 1 to 12, one line each, in this style:\n\n- `7 x 1 = 7`\n- `7 x 2 = 14`',
        starterCode: `n = int(input("Which table? "))
print(f"{n} x 1 = {n * 1}")
`,
        solution: `n = int(input("Which table? "))
for i in range(1, 13):
    print(f"{n} x {i} = {n * i}")
`,
        sampleInputs: ['7'],
        tests: [
          { kind: 'output', inputs: ['7'], contains: ['7 x 1 = 7', '7 x 8 = 56', '7 x 12 = 84'], label: 'The 7 times table is right' },
          { kind: 'output', inputs: ['13'], contains: ['13 x 5 = 65', '13 x 12 = 156'], label: 'It works for 13 too' },
          { kind: 'source', pattern: '^\\s*for\\b', label: 'A loop does the work' },
        ],
        explanation: 'Two lines replaced twelve. The line inside the loop has two blanks that behave differently: n stays the same for the whole run, while the loop variable changes on every trip.',
        hints: ['Which number changes from line to line? That is the loop variable’s job.', 'If your table ends at 11, look again at the wall in range.'],
      },
      {
        id: 'cloth-border', stage: 'create', type: 'python', title: 'Weave a pattern',
        instructions: 'Use a loop to print a pattern that **changes** from row to row: a triangle, a staircase, a widening river. Repeating a string with `*` and the loop variable is a good start.\n\nThe pattern needs six rows or more. The third row must differ from the first.',
        starterCode: `for row in range(1, 4):
    print("#")
`,
        solution: `for row in range(1, 8):
    print("." * (8 - row) + "#" * row)
`,
        tests: [
          { kind: 'source', pattern: '^\\s*for\\b', label: 'It uses a loop' },
          { kind: 'source', pattern: '^\\s*for\\s+(\\w+)\\s+in[\\s\\S]*\\*\\s*\\(?.*\\b\\1\\b|^\\s*for\\s+(\\w+)\\s+in[\\s\\S]*\\b\\2\\b.*\\*', label: 'The loop variable controls how often something repeats' },
        ],
        explanation: 'The loop variable went up by one each time, and the width of the row followed it. Weavers of aso-oke count threads by the row in much the same spirit: a small rule, repeated, becomes cloth.',
        hints: ['Start with one symbol. How many of them should there be in row 1? In row 2?', 'To make a pattern shrink, subtract the loop variable from a fixed number.'],
      },
      { id: 'boring-job', stage: 'reflect', type: 'reflection', question: 'Which dull, repeated job would you hand to a loop, and which part of it would change on every trip round?', starters: ['The same part is…', 'The part that changes is…'], minWords: 10 },
      { id: 'savings-talk', stage: 'reflect', type: 'parentDiscussion', question: 'If we saved a little more each week, as in the savings circle, how much would we have after ten weeks? Guess first, then work it out.' },
    ],
    optional: ['cloth-border'],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What is the last number handed out by range(1, 20)?', options: [{ id: 'a', text: '19' }, { id: 'b', text: '20' }, { id: 'c', text: '21' }], answer: 'a', explanation: 'range stops before its second number. To include 20 you would write range(1, 21).', hints: ['Is the second number reached, or is it a wall?'] },
      { id: 'q2', type: 'multipleChoice', question: 'total starts at 0. A loop goes over range(4), and its indented line is total = total + 2. What is total afterwards?', options: [{ id: 'a', text: '6' }, { id: 'b', text: '10' }, { id: 'c', text: '8' }, { id: 'd', text: '2' }], answer: 'c', explanation: 'range(4) gives four trips: 0, 1, 2, 3. Each adds 2, so 4 × 2 is 8. The numbers handed out do not matter here, only how many there are.', hints: ['How many trips does the loop make?'] },
      { id: 'q3', type: 'trueFalse', statement: 'A line that comes after the loop, and is not indented, runs once only.', answer: true, explanation: 'Only the indented lines belong to the loop. That is why the final total is printed after it, at the left edge.', hints: ['Which lines count as being inside the loop?'] },
      { id: 'q4', type: 'multipleChoice', question: 'Sadiq wants to print 5, 4, 3, 2, 1. He writes for i in range(5): and must choose what to print on each trip. Which works?', options: [{ id: 'a', text: 'print(i)' }, { id: 'b', text: 'print(i - 5)' }, { id: 'c', text: 'print(5)' }, { id: 'd', text: 'print(5 - i)' }], answer: 'd', explanation: 'i goes 0, 1, 2, 3, 4, so 5 - i goes 5, 4, 3, 2, 1. The sum the other way round gives negative numbers.', hints: ['Work out the first and the last value for each choice.'] },
    ],
    parentQuestion: 'What does range(5) count through, and why does that surprise people?',
  },
  {
    number: 60,
    description: 'Keep many values under one name, find them by position, and visit each one with a loop.',
    objectives: ['Make a list and add to it', 'Find an item by its index, counting from 0', 'Loop through a list and check what is in it'],
    skills: ['python', 'data'],
    blocks: [
      { id: 'route-map', stage: 'discover', type: 'image', src: 'art:keke', alt: 'A yellow keke carrying passengers along a road', caption: 'Stop zero is where the journey begins.' },
      { id: 'too-many-names', stage: 'discover', type: 'richText', body: 'Blessing rides a keke along the same road every day and wants a program that knows the stops. She begins:\n\n- `stop1 = "Market"`\n- `stop2 = "Clinic"`\n- `stop3 = "Stadium"`\n\nThen the route is extended to forty stops. Before you read on, decide how you would explain to a friend what is wrong with this plan. What will happen when a new stop opens between the first two?' },
      {
        id: 'lists', stage: 'understand', type: 'richText',
        body: 'A **list** keeps many values in order, under one name:\n\n- `stops = ["Market", "Clinic", "Stadium"]`\n\nSquare brackets go around it and commas between the items. Each item has a position number, its **index**, and Python starts counting at **0**. So `stops[0]` is `Market` and `stops[2]` is `Stadium`.\n\nOne way to picture it: the index tells you how many steps you take from the front. The first item needs no steps. For the last item, whatever the length, Python offers a shortcut: `stops[-1]`.',
      },
      { id: 'index-check', stage: 'understand', type: 'multipleChoice', question: 'A list has 5 items. You ask for item [5]. What happens?', options: [{ id: 'last', text: 'You get the last item' }, { id: 'err', text: 'Python stops with an error' }, { id: 'first', text: 'It goes round to the first item' }], answer: 'err', explanation: 'Five items sit at indexes 0, 1, 2, 3 and 4. There is nothing at 5, so Python reports that the list index is out of range.', hints: ['Write down the index of each of the five items, starting with the first.'] },
      {
        id: 'list-tools', stage: 'understand', type: 'richText',
        body: 'Lists can change while the program runs:\n\n- `stops.append("Library")` adds to the end\n- `stops.insert(1, "Bakery")` slips one in at index 1 and moves the rest along\n- `len(stops)` counts the items\n- `"Clinic" in stops` is `True` or `False`, so it suits an `if`\n\nBest of all, a `for` loop can walk through a list with no counting at all. The line `for stop in stops:` hands you one item on each trip, from first to last. Forty stops need no more code than three.',
      },
      {
        id: 'keke-route', stage: 'experiment', type: 'python', title: 'Update the keke route',
        instructions: 'The route has changed. Work on the list after it has been made; leave line 1 alone.\n\n1. Add `Library` to the end.\n2. Set `first` to the first stop, using an index.\n3. Print every stop with a loop, in the style `Next stop: Market`.\n4. Print how many stops there are, in the style `4 stops`.',
        starterCode: `stops = ["Market", "Clinic", "Stadium"]
first = stops[1]
print("Next stop:", stops[0])
`,
        solution: `stops = ["Market", "Clinic", "Stadium"]
stops.append("Library")
first = stops[0]
for stop in stops:
    print("Next stop:", stop)
print(len(stops), "stops")
`,
        tests: [
          { kind: 'expression', expression: 'stops', equals: "['Market', 'Clinic', 'Stadium', 'Library']", label: 'Library is at the end' },
          { kind: 'expression', expression: 'first', equals: "'Market'", label: 'first is the first stop' },
          { kind: 'output', contains: ['Next stop: Market', 'Next stop: Clinic', 'Next stop: Library', '4 stops'], label: 'Every stop is announced, then the count' },
          { kind: 'source', pattern: '^\\s*for\\b', label: 'A loop visits the stops' },
        ],
        explanation: 'Add ten more stops to line 1 and nothing else has to change. The announcement loop and the count both follow the list.',
        hints: ['Counting starts at 0, so index 1 is not the first stop.', 'The count belongs after the loop, at the left edge.'],
      },
      {
        id: 'packing-list', stage: 'create', type: 'python', title: 'A checker for something you choose',
        instructions: 'Make a list that somebody might need to check: things for a school trip, ingredients for moi moi, players in an invented team.\n\n1. Store at least **four** strings in `things`.\n2. Ask the user for one item and store it in `wanted`.\n3. Use `in` to check. If it is there, set `found = True` and print a helpful sentence. Otherwise set `found = False` and print a different one.\n4. Print the whole list, one item per line.',
        starterCode: `things = ["beans", "pepper"]
wanted = input("What are you looking for? ")
`,
        solution: `things = ["beans", "pepper", "onion", "oil", "leaves"]
wanted = input("What are you looking for? ")
if wanted in things:
    found = True
    print(f"Yes, {wanted} is on the list.")
else:
    found = False
    print(f"No {wanted} yet. Better buy some.")
for thing in things:
    print("-", thing)
`,
        sampleInputs: ['onion'],
        tests: [
          { kind: 'expression', inputs: ['zzz'], expression: 'len(things) >= 4', equals: 'True', label: 'There are at least four things' },
          { kind: 'expression', inputs: ['zzz'], expression: 'found', equals: 'False', label: 'Something missing is not found' },
          { kind: 'source', pattern: '^\\s*if\\b.*\\bin\\b.*:', label: 'It checks the list using in' },
          { kind: 'source', pattern: '^\\s*for\\b.*\\bin\\b', label: 'A loop prints the list' },
        ],
        explanation: 'The word in does two jobs in Python. After if, it asks a question. In a for line, it says where the items come from. The first word on the line tells you which job it is doing.',
        hints: ['Build it in three stages and run after each: the list, then the check, then the loop.', 'Try an item you know is there, and one you know is not.'],
      },
      { id: 'list-of-what', stage: 'reflect', type: 'reflection', question: 'AI systems learn from long collections of examples. Why might a list be a handy way to hold them?', starters: ['With a list you can…'], minWords: 8 },
      { id: 'zero-talk', stage: 'reflect', type: 'parentDiscussion', question: 'Some buildings call the entrance level “ground floor” and the next one “first floor”. How is that like Python’s way of counting?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'drinks = ["zobo", "kunu", "water"]. What is drinks[1]?', options: [{ id: 'a', text: 'zobo' }, { id: 'b', text: 'water' }, { id: 'c', text: 'kunu' }, { id: 'd', text: 'An error' }], answer: 'c', explanation: 'zobo is at index 0, so index 1 is the second item.', hints: ['Which item is at index 0?'] },
      { id: 'q2', type: 'ordering', prompt: 'Put these lines in the order that ends with 3 being printed.', items: ['bag = ["pen", "ruler"]', 'bag.append("eraser")', 'size = len(bag)', 'print(size)'], explanation: 'The list must exist before anything is added to it, and it must be counted after the eraser goes in. Counting too early would give 2.', hints: ['When should the counting happen, so that the eraser is included?'] },
      { id: 'q3', type: 'trueFalse', statement: 'for name in team: works for a team of 3 and for a team of 300, without being changed.', answer: true, explanation: 'The loop makes one trip per item, however many there are.', hints: ['Is there any number in that line?'] },
      { id: 'q4', type: 'multipleChoice', question: 'rain = [4, 0, 12, 7] holds millimetres for four days. Which program finds the total?', options: [{ id: 'a', text: 'total = len(rain)' }, { id: 'b', text: 'total starts at 0; loop with for r in rain, adding r each time' }, { id: 'c', text: 'total = rain[0] + rain[4]' }], answer: 'b', explanation: 'That is the running total recipe, fed by a list. len would count the days, which is 4, and there is no index 4 in a list of four items.', hints: ['One of these counts the days instead of the rain. One goes past the end.'] },
    ],
    parentQuestion: 'Why is the first item in a Python list number 0, and how do you add a new item to the end?',
  },
];
