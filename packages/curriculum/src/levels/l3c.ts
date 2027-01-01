import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 61,
    description: 'Pack a set of steps under a name, hand it different values, and get an answer back.',
    objectives: ['Define a function and call it', 'Give a function values through parameters', 'Explain the difference between return and print'],
    skills: ['python', 'logic'],
    blocks: [
      {
        id: 'the-usual', stage: 'discover', type: 'story', title: '“The usual, please”',
        panels: [
          { text: 'On her first visit to Mallam Garba’s suya stand, Ifeoma explained everything: beef, sliced thin, extra pepper, onions on the side, wrapped twice.' },
          { text: 'On her tenth visit she said three words.' },
          { speaker: 'Ifeoma', text: 'The usual, please.' },
          { text: 'Mallam Garba did all five steps. Her friend Kelechi tried the same words and got only a puzzled look.' },
        ],
      },
      { id: 'why-puzzled', stage: 'discover', type: 'trueFalse', statement: 'Kelechi’s order failed because “the usual” only works after someone has explained what it stands for.', answer: true, explanation: 'A short name is useful once the steps behind it have been defined. Python has the same rule: define first, then use.', hints: ['What had Ifeoma done that Kelechi had not?'] },
      {
        id: 'def-and-call', stage: 'understand', type: 'richText',
        body: 'A **function** is a named set of steps. You have been using functions all along: `print`, `len` and `round` were written by other people. Now you can make your own.\n\n- `def greet(name):` starts the definition\n- `    print("Sannu,", name)` is a step inside it, indented\n- `greet("Ladi")` **calls** it\n\nDefining a function runs nothing. It only teaches Python the name. The steps happen when you call it, and you can call it as often as you like. `name` is a **parameter**: a blank that each call fills in.',
      },
      {
        id: 'return-print', stage: 'understand', type: 'richText',
        body: 'Some functions show something. Others work something out and hand it back. The word for handing back is `return`.\n\nThink of two people you could send to check a price. One comes home and shouts it in the street. The other brings it to you on a slip of paper. Both found the price, but only the slip can be added to your budget.\n\n`print` is the shout. `return` is the slip: the answer replaces the call, so you can store it, as in `cost = fare(6)`, or use it in a bigger sum. When Python reaches a `return`, the function ends there and then.',
      },
      { id: 'shout-or-slip', stage: 'understand', type: 'dragDrop', prompt: 'Should each job print, or should it return a value for the rest of the program to use?', categories: [{ id: 'print', label: 'print' }, { id: 'return', label: 'return' }], items: [{ id: 'a', text: 'Work out a fare that will be added to a total', category: 'return' }, { id: 'b', text: 'Show a welcome banner', category: 'print' }, { id: 'c', text: 'Find the longer of two words, so that an if can compare it', category: 'return' }, { id: 'd', text: 'Draw a line of stars across the screen', category: 'print' }], explanation: 'If another part of the program needs the answer, return it. If a person only needs to see something, print it. Code that calculates and code that displays are easier to fix when they are kept apart.', hints: ['Who needs the result: a person looking at the screen, or the next line of code?'] },
      {
        id: 'okada-fare', stage: 'experiment', type: 'python', title: 'A fare that adds up',
        instructions: 'A delivery rider charges `200` naira to set off, plus `150` for every kilometre.\n\nRun the starter. It shows the right prices and then fails, because nothing was handed back to add up.\n\nChange the function so that it **returns** the price. Leave the last two lines as they are.',
        starterCode: `def fare(km):
    print(200 + km * 150)

total = fare(4) + fare(10)
print("Both trips:", total)
`,
        solution: `def fare(km):
    return 200 + km * 150

total = fare(4) + fare(10)
print("Both trips:", total)
`,
        tests: [
          { kind: 'expression', expression: 'fare(4) == 800', equals: 'True', label: 'fare(4) gives back 800' },
          { kind: 'expression', expression: 'fare(0) == 200', equals: 'True', label: 'fare(0) gives back the setting-off charge' },
          { kind: 'output', contains: ['Both trips: 2500'], label: 'The two fares can be added' },
        ],
        explanation: 'A function with no return hands back a special value, None, which means “nothing here”. Python cannot add nothing to nothing, and the error said so.',
        hints: ['Only one line inside the function has to change.', 'return is not followed by brackets of its own. It simply goes in front of the value.'],
      },
      {
        id: 'own-converter', stage: 'create', type: 'python', title: 'Write two functions of your own',
        instructions: 'Build a small toolbox.\n\n1. `minutes(hours)` returns the number of minutes in that many hours.\n2. `label(thing, amount)` returns a **string** that contains both values. You choose the wording.\n\nThen call each one at least once and print what comes back.',
        starterCode: `def minutes(hours):
    return hours

`,
        solution: `def minutes(hours):
    return hours * 60

def label(thing, amount):
    return f"{amount} of {thing}, handle with care"

print(minutes(3))
print(label("eggs", 30))
`,
        tests: [
          { kind: 'expression', expression: 'minutes(2) == 120 and minutes(0) == 0', equals: 'True', label: 'minutes turns hours into minutes' },
          { kind: 'expression', expression: "isinstance(label('beads', 12), str)", equals: 'True', label: 'label returns a string' },
          { kind: 'expression', expression: "'beads' in label('beads', 12) and '12' in label('beads', 12)", equals: 'True', label: 'label mentions both values' },
          { kind: 'source', pattern: '^print\\(', label: 'Something is printed from outside the functions' },
        ],
        explanation: 'The checks called your functions with values you never saw. That is the strength of a parameter: you wrote the steps once, without knowing who would use them.',
        hints: ['Two parameters are separated by a comma in the def line.', 'An f-string can be returned just like a number.'],
      },
      { id: 'family-function', stage: 'reflect', type: 'reflection', question: 'Name a job at home that is known by one short word but has many steps. What is its “parameter”, the part that changes each time?', starters: ['The job is called…', 'What changes is…'], minWords: 10 },
      { id: 'shorthand', stage: 'reflect', type: 'parentDiscussion', question: 'Which short phrases in our family only make sense because we all know the steps behind them?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'A program contains only a definition: def cheer(): with print("Up Eagles") inside it. What appears when it runs?', options: [{ id: 'a', text: 'Up Eagles' }, { id: 'b', text: 'Nothing' }, { id: 'c', text: 'An error' }], answer: 'b', explanation: 'The function was defined but never called. Add cheer() on a line of its own to make it run.', hints: ['Is there a call anywhere?'] },
      { id: 'q2', type: 'multipleChoice', question: 'def double(n): has return n * 2 inside it. What is double(double(3))?', options: [{ id: 'a', text: '6' }, { id: 'b', text: '9' }, { id: 'c', text: 'An error' }, { id: 'd', text: '12' }], answer: 'd', explanation: 'The inner call gives back 6. That 6 is handed to the outer call, which gives 12. It only works because double returns its answer.', hints: ['Work out the inside call first. Then use its answer.'] },
      { id: 'q3', type: 'matching', prompt: 'Match each part to its name.', pairs: [{ left: 'def area(w, h):', right: 'The start of a definition' }, { left: 'w and h', right: 'Parameters' }, { left: 'area(5, 3)', right: 'A call' }, { left: 'return w * h', right: 'Hands an answer back' }], explanation: 'A definition describes the job, parameters are its blanks, a call makes it happen, and return delivers the result.', hints: ['Which one actually sets the work going?'] },
      { id: 'q4', type: 'trueFalse', statement: 'Putting repeated code into one function means that a mistake in it has to be corrected in one place only.', answer: true, explanation: 'Every call uses the same definition, so one repair reaches them all. Copied code has to be repaired copy by copy, and one is easily missed.', hints: ['How many times are the steps written down?'] },
    ],
    parentQuestion: 'What is the difference between a function that prints an answer and one that returns it?',
  },
  {
    number: 62,
    description: 'Combine lists, loops, decisions and functions into a quiz that keeps score.',
    objectives: ['Keep questions and answers in matching lists', 'Write a function that checks a reply fairly', 'Keep score and respond to it'],
    skills: ['python', 'logic', 'creativity'],
    blocks: [
      { id: 'unfair', stage: 'discover', type: 'multipleChoice', question: 'A quiz asks for the capital of Ghana. Amina types “accra ” in small letters, with a space after it. The program compares it with "Accra" and says Wrong. Who made the mistake?', options: [{ id: 'amina', text: 'Amina, who should have typed a capital letter' }, { id: 'python', text: 'Python, which should have known what she meant' }, { id: 'prog', text: 'The programmer, who did not allow for harmless differences' }], answer: 'prog', explanation: 'Amina knew the answer, and Python compared the two strings exactly, as it always does. Deciding which differences matter is a design choice, and a person has to make it.', hints: ['Did Amina know the capital? Did Python do what it was told?'] },
      {
        id: 'pieces', stage: 'understand', type: 'richText',
        body: 'You already have every piece this quiz needs. The work today is fitting them together:\n\n- a **list** of questions and a **list** of answers\n- a **loop** that goes through them\n- a **function** that decides whether a reply is right\n- a **variable** that counts the score\n- an **if** chain for the message at the end\n\nThe two lists must match up. The question at index 2 belongs to the answer at index 2. So the loop has to hand out positions, not items: `for i in range(len(questions)):`. Inside it, `questions[i]` and `answers[i]` are always partners.',
      },
      { id: 'strip', stage: 'understand', type: 'richText', body: 'One new tool will make it fair. `.strip()` gives a copy of a string without the spaces at its two ends. You can put it in a row with `.lower()`:\n\n- `reply.strip().lower()`\n\nPython works along from left to right: take the reply, trim it, then turn the result into small letters. Do the same to the correct answer and the two can be compared without punishing anyone for a stray space.' },
      { id: 'build-order', stage: 'understand', type: 'ordering', prompt: 'Here is the plan for one trip round the quiz loop. Put the steps in order.', items: ['Pick the question at position i', 'Show it and wait for a reply', 'Trim the reply and compare it with answer i', 'If it matches, add 1 to the score'], explanation: 'Each step needs the one before it. There is no reply to compare until the question has been shown, and nothing to add until the comparison is done.', hints: ['What must be known before the score can change?'] },
      {
        id: 'fair-check', stage: 'experiment', type: 'python', title: 'A fair judge',
        instructions: 'Finish the function `is_right`. It should return `True` when the reply matches the answer, ignoring capital letters and spaces at the ends, and `False` when it does not.\n\nA comparison is already `True` or `False`, so you can return one directly.',
        starterCode: `def is_right(reply, answer):
    return reply == answer

print(is_right("Accra", "Accra"))
print(is_right(" accra ", "Accra"))
print(is_right("Lagos", "Accra"))
`,
        solution: `def is_right(reply, answer):
    return reply.strip().lower() == answer.strip().lower()

print(is_right("Accra", "Accra"))
print(is_right(" accra ", "Accra"))
print(is_right("Lagos", "Accra"))
`,
        tests: [
          { kind: 'expression', expression: "is_right('Accra', 'Accra')", equals: 'True', label: 'An exact match is right' },
          { kind: 'expression', expression: "is_right('  NIGER ', 'Niger')", equals: 'True', label: 'Capitals and outer spaces are forgiven' },
          { kind: 'expression', expression: "is_right('niger', 'NIGER')", equals: 'True', label: 'Capitals in the stored answer are forgiven too' },
          { kind: 'expression', expression: "is_right('Nigeria', 'Niger')", equals: 'False', label: 'A different answer is still wrong' },
        ],
        explanation: 'Niger and Nigeria share five letters but are different countries, so a good judge is forgiving about some things and firm about others. Your function spells out which are which.',
        hints: ['Both sides of the comparison need the same treatment.', 'The two tools can be chained with dots, one after the other.'],
      },
      {
        id: 'full-quiz', stage: 'create', type: 'python', title: 'Your quiz, your subject',
        instructions: 'Turn the starter into a full quiz on a subject you know well.\n\n1. Write at least **three** questions, with their answers in the same order. Check each fact in a book or with someone who knows.\n2. Use a loop to ask them all. When `is_right` says yes, add 1 to `score`.\n3. After the loop, print the score, then a message that depends on it.\n\nMake the low-score message one that you would be happy to receive.',
        starterCode: `def is_right(reply, answer):
    return reply.strip().lower() == answer.lower()

questions = ["How many legs has a spider? "]
answers = ["8"]
score = 0

reply = input(questions[0])
`,
        solution: `def is_right(reply, answer):
    return reply.strip().lower() == answer.lower()

questions = ["How many legs has a spider? ", "Which gas do plants take in? ", "Which planet is nearest the sun? "]
answers = ["8", "carbon dioxide", "Mercury"]
score = 0

for i in range(len(questions)):
    reply = input(questions[i])
    if is_right(reply, answers[i]):
        score = score + 1
        print("Yes.")
    else:
        print("Not this time. It is", answers[i])

print("Score:", score, "out of", len(questions))
if score == len(questions):
    print("A full house.")
else:
    print("Worth another go. You have seen the answers now.")
`,
        sampleInputs: ['8', 'oxygen', 'mercury', 'a', 'b', 'c', 'd', 'e', 'f', 'g'],
        tests: [
          { kind: 'expression', inputs: ['zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz'], expression: 'len(questions) >= 3 and len(questions) == len(answers)', equals: 'True', label: 'Three or more questions, each with an answer' },
          { kind: 'expression', inputs: ['zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz', 'zzz'], expression: 'score', equals: '0', label: 'Wrong replies score nothing' },
          { kind: 'source', pattern: '^\\s*for\\b', label: 'A loop asks the questions' },
          { kind: 'source', pattern: '^\\s*score\\s*(\\+=\\s*1|=\\s*(score\\s*\\+\\s*1|1\\s*\\+\\s*score))', label: 'The score can go up' },
        ],
        explanation: 'Adding a question now takes two small edits and no new logic. The checks cannot know your subject, so test it yourself: play once with every answer right, and make sure the score is full.',
        hints: ['Make the lists longer first. Then replace the single input line with a loop.', 'Inside the loop, use i to pick both the question and its partner.', 'The final message goes after the loop, at the left edge.'],
      },
      { id: 'spell-thought', stage: 'reflect', type: 'reflection', question: 'Should a quiz accept an answer with a small spelling mistake? Give one case where it should and one where it should not.', starters: ['It should when…', 'It should not when…'], minWords: 12 },
      { id: 'play-it', stage: 'reflect', type: 'parentDiscussion', question: 'Play my quiz. Were the questions clear, and did any reply that you thought was right get marked wrong?', tip: 'If one did, that is a real bug report. Write down exactly what you typed.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What does "  Zaria ".strip().lower() give?', options: [{ id: 'a', text: '"zaria"' }, { id: 'b', text: '"Zaria"' }, { id: 'c', text: '"  zaria "' }, { id: 'd', text: '"zaria "' }], answer: 'a', explanation: 'strip trims the spaces from both ends, then lower makes the letters small.', hints: ['Apply one tool at a time, from left to right.'] },
      { id: 'q2', type: 'trueFalse', statement: 'If you swap two questions in the questions list, you must swap their answers as well.', answer: true, explanation: 'The program knows only positions. If the lists drift apart, correct replies are marked wrong and no error appears.', hints: ['How does the loop find the partner of question 1?'] },
      { id: 'q3', type: 'multipleChoice', question: 'score = 0 is placed inside the loop instead of before it. What does the player see after answering everything correctly in a 5-question quiz?', options: [{ id: 'a', text: '5 out of 5' }, { id: 'b', text: '0 out of 5' }, { id: 'c', text: '1 out of 5' }], answer: 'c', explanation: 'The score goes back to 0 on every trip, and only the last question’s point survives. It is the same mistake as the forgetful savings total.', hints: ['Follow the score through the final trip round the loop.'] },
      { id: 'q4', type: 'multipleChoice', question: 'Does a quiz program that marks replies need to understand the subject?', options: [{ id: 'a', text: 'Yes, or it could not tell right from wrong' }, { id: 'b', text: 'No. It compares strings with answers that a person supplied' }, { id: 'c', text: 'Yes, because Python has read many textbooks' }], answer: 'b', explanation: 'If you stored a wrong answer, the quiz would mark correct replies as wrong without hesitation. It has no knowledge to check against.', hints: ['What would the program do if you typed a false answer into the list?'] },
    ],
    parentQuestion: 'How does your quiz decide whether a reply is right, and when could it be unfair?',
  },
  {
    number: 63,
    description: 'Read error messages as clues, and repair three broken programs that each fail in a different way.',
    objectives: ['Find the line number and error type in a message', 'Recognise common Python errors', 'Track down a mistake that gives no message at all'],
    skills: ['python', 'critical-thinking'],
    blocks: [
      {
        id: 'red-text', stage: 'discover', type: 'story', title: 'The red text',
        panels: [
          { text: 'Chidera’s program stopped. Red text filled the bottom of the screen. Chidera closed the phone, upset, and told Bashir that the computer hated the program.' },
          { text: 'Bashir opened it again and read the last line aloud: NameError: name \'scroe\' is not defined.' },
          { speaker: 'Bashir', text: 'It is telling you exactly which word it cannot find. Read it again, slowly.' },
        ],
      },
      { id: 'scroe', stage: 'discover', type: 'multipleChoice', question: 'What most likely went wrong in Chidera’s program?', options: [{ id: 'typo', text: 'The name score was mistyped in one place' }, { id: 'big', text: 'The score was too high' }, { id: 'phone', text: 'The phone had run out of memory' }], answer: 'typo', explanation: 'The message quotes the word Python met and could not match with any variable. Compare it with the name that was meant and the slip stands out.', hints: ['Read the quoted word one letter at a time.'] },
      {
        id: 'read-message', stage: 'understand', type: 'richText',
        body: 'An error message has two parts worth finding straight away:\n\n1. **The last line** names the kind of error and gives a short reason.\n2. **The line number** says where Python noticed the trouble.\n\n“Noticed” is the important word. If you forget to close a bracket on line 3, Python may not complain until later, so when a line looks perfect, check the one above it.\n\nFix the first error only, then run again. One slip can set off others, and a single repair may clear them all.',
      },
      { id: 'match-errors', stage: 'understand', type: 'matching', prompt: 'Match each error to a likely cause.', pairs: [{ left: 'SyntaxError', right: 'A colon, bracket or quote mark is missing' }, { left: 'NameError', right: 'A variable was misspelt or never made' }, { left: 'TypeError', right: 'Text was added to a number' }, { left: 'IndexError', right: 'A list was asked for a position it does not have' }, { left: 'ValueError', right: 'int was given the word “twelve”' }], explanation: 'A SyntaxError means that Python could not even read the code, so nothing ran. The other four appear while the program is running, so lines above them may already have worked.', hints: ['Look for the everyday word inside each name: name, type, index.'] },
      {
        id: 'broken-grammar', stage: 'experiment', type: 'python', title: 'Repair 1: Python cannot read it',
        instructions: 'This program should count three goats going into a pen, then say that the gate is shut. It has **three** mistakes in its punctuation and layout.\n\nRun it, fix what the message points to, and run it again. Expect a new message each time. That is progress.',
        starterCode: `for goat in range(1, 4)
    print("Goat", goat, "goes in")
if goat == 3:
print("The pen is full")
print("Gate shut)
`,
        solution: `for goat in range(1, 4):
    print("Goat", goat, "goes in")
if goat == 3:
    print("The pen is full")
print("Gate shut")
`,
        tests: [
          { kind: 'output', contains: ['Goat 1 goes in', 'Goat 3 goes in'], label: 'The goats are counted' },
          { kind: 'output', contains: ['The pen is full'], label: 'The pen is full' },
          { kind: 'output', contains: ['Gate shut'], label: 'The gate is shut' },
        ],
        explanation: 'A missing colon, a missing indent, a missing quote mark. Python refused to run a single line until all three were mended, because it reads the whole program before it starts.',
        hints: ['Lines that begin with for and if share the same kind of ending.', 'After an if line, where should the next line begin?', 'Look at both ends of every string.'],
      },
      {
        id: 'broken-running', stage: 'experiment', type: 'python', title: 'Repair 2: it starts, then stops',
        instructions: 'A tailor’s program works out the cloth needed for a set of uniforms. It asks a question, then crashes. There are **two** separate faults.\n\nEach uniform needs `3` metres. For 4 uniforms, the last line should be `Cloth needed: 12 metres`.',
        starterCode: `uniforms = input("How many uniforms? ")
metres = uniforms * 3
message = "Cloth needed: " + metres + " metres"
print(mesage)
`,
        solution: `uniforms = int(input("How many uniforms? "))
metres = uniforms * 3
message = f"Cloth needed: {metres} metres"
print(message)
`,
        sampleInputs: ['4'],
        tests: [
          { kind: 'output', inputs: ['4'], contains: ['Cloth needed: 12 metres'], label: 'Four uniforms need 12 metres' },
          { kind: 'output', inputs: ['10'], contains: ['Cloth needed: 30 metres'], label: 'Ten uniforms need 30 metres' },
        ],
        explanation: 'The obvious fault was the misspelt name. Behind it was the wrong type: with text, 4 * 3 came out as 444. Once you convert the answer, joining it with + fails too, because text and numbers cannot be glued. An f-string avoids that.',
        hints: ['Mend the NameError, then look hard at the number that gets printed.', 'If you now see a TypeError, think about how else you could put a number into a sentence.'],
      },
      {
        id: 'silent-bugs', stage: 'create', type: 'richText',
        body: 'The hardest bugs are silent. The program runs to the end and is simply wrong. Programmers call these **logic errors**, and no message will help you.\n\nA good method:\n\n1. Work out the right answer by hand for a tiny example.\n2. Add temporary `print` lines to see what each variable holds.\n3. Find the first place where the value is not what you expected.\n4. Change **one** thing, then test again. Remove the extra prints at the end.',
      },
      {
        id: 'silent-average', stage: 'create', type: 'python', title: 'Repair 3: no message at all',
        instructions: 'This function should return the average of a list of temperatures. For `[30, 32, 34]` the answer should be `32`, but it says something else. Nothing crashes.\n\nAdd `print` lines to spy on `total`. Repair the function, then add a call of your own, with a short list whose average you have worked out by hand.',
        starterCode: `def average(temps):
    total = 0
    for t in temps:
        total = t
    return total / len(temps)

print(average([30, 32, 34]))
`,
        solution: `def average(temps):
    total = 0
    for t in temps:
        total = total + t
    return total / len(temps)

print(average([30, 32, 34]))
print(average([10, 20]))
`,
        tests: [
          { kind: 'expression', expression: 'average([30, 32, 34]) == 32', equals: 'True', label: 'The average of 30, 32 and 34 is 32' },
          { kind: 'expression', expression: 'average([5]) == 5 and average([10, 20]) == 15', equals: 'True', label: 'It works for other lists' },
          { kind: 'source', pattern: 'average\\([\\s\\S]*average\\([\\s\\S]*average\\(', label: 'You added a test call of your own' },
        ],
        explanation: 'total was replaced on each trip instead of growing, so only the last temperature counted. Your own test, with an answer worked out by hand, is what proves a silent bug has gone.',
        hints: ['Print total inside the loop. What should it be after the second temperature?', 'Compare the line inside the loop with the running total recipe.'],
      },
      { id: 'after-error', stage: 'reflect', type: 'reflection', question: 'What will you do first, the next time red text appears? Write it as advice to yourself.', starters: ['Before I change anything, I will…'], minWords: 8 },
      { id: 'mistakes-talk', stage: 'reflect', type: 'parentDiscussion', question: 'Tell me about a time when something broke and you worked out why. What was your first clue?', tip: 'A generator that will not start is debugged in the same way: check one thing at a time.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'A message ends: IndexError: list index out of range. Which line could have caused it, if days has 7 items?', options: [{ id: 'a', text: 'print(days[0])' }, { id: 'b', text: 'print(days[6])' }, { id: 'c', text: 'print(len(days))' }, { id: 'd', text: 'print(days[7])' }], answer: 'd', explanation: 'Seven items have indexes 0 to 6. Index 6 is the last day, and 7 is one step past the end.', hints: ['What is the index of the last of seven items?'] },
      { id: 'q2', type: 'trueFalse', statement: 'If a program finishes without an error message, its answer must be correct.', answer: false, explanation: 'Logic errors give no message. The average function ran perfectly well and was still wrong.', hints: ['Think of Repair 3.'] },
      { id: 'q3', type: 'multipleChoice', question: 'Python reports a SyntaxError on line 6, but line 6 looks fine. What should you check next?', options: [{ id: 'a', text: 'Line 5, for an unclosed bracket or quote mark' }, { id: 'b', text: 'The last line of the program' }, { id: 'c', text: 'Whether the phone needs to be restarted' }], answer: 'a', explanation: 'Python may only notice a missing mark when it reaches the next line. The line number shows where it noticed, which is not always where the slip was made.', hints: ['Remember the difference between where a mistake is and where it is noticed.'] },
      { id: 'q4', type: 'ordering', prompt: 'Put this careful debugging routine in order.', items: ['Read the last line of the message and the line number', 'Make a guess about the cause', 'Change one thing to test the guess', 'Run again and compare the result'], explanation: 'Changing things before reading the clue is guesswork. Changing several at once hides which change did the work.', hints: ['A guess should be based on evidence. What gives you the evidence?'] },
    ],
    parentQuestion: 'What two things can you learn from a Python error message, and what can it never tell you?',
  },
  {
    number: 64,
    description: 'Meet the while loop, then build a price-guessing game from the market, with hints and limited tries.',
    objectives: ['Use while to repeat until something changes', 'Give the player useful feedback', 'Test a game by playing to win and playing to lose'],
    skills: ['python', 'logic', 'creativity'],
    blocks: [
      { id: 'haggle-image', stage: 'discover', type: 'image', src: 'art:market', alt: 'A busy market with stalls side by side', caption: 'The seller has a price in mind. You do not know it yet.' },
      { id: 'haggle', stage: 'discover', type: 'multipleChoice', question: 'In Balogun Market a seller thinks of a secret price from 1 to 1000 naira, and answers each guess only with “higher” or “lower”. What is the smartest first guess?', options: [{ id: 'one', text: '1, then work upwards' }, { id: 'mid', text: '500, to cut the possibilities in half' }, { id: 'luck', text: 'Any number, since it is all luck' }], answer: 'mid', explanation: 'Whatever the reply, half the prices are gone. Keep halving and ten guesses are always enough for 1000 prices. Starting at 1 could take a thousand.', hints: ['After each possible first guess, how many prices might be left?'] },
      {
        id: 'while', stage: 'understand', type: 'richText',
        body: 'A `for` loop suits a known number of trips. How many guesses will a player need? Nobody knows, so we use the other kind of loop:\n\n- `while guess != secret:`\n\nPython checks the condition. If it is `True`, the indented lines run, and then it goes back and **checks again**. The loop ends when the condition becomes `False`.\n\nThe small word `not` is useful here. It turns an answer round: `not won` is `True` for as long as `won` is `False`.\n\nSomething inside the loop has to be able to change the condition. If nothing does, the loop never ends. In this game that “something” is asking for a new guess on every trip.',
      },
      { id: 'for-while', stage: 'understand', type: 'dragDrop', prompt: 'Which loop suits each job?', categories: [{ id: 'for', label: 'for' }, { id: 'while', label: 'while' }], items: [{ id: 'a', text: 'Print every name in a list', category: 'for' }, { id: 'b', text: 'Keep asking until the password is right', category: 'while' }, { id: 'c', text: 'Play until the player has no lives left', category: 'while' }, { id: 'd', text: 'Print the 9 times table up to 12', category: 'for' }, { id: 'e', text: 'Halve a number until it is less than 1', category: 'while' }], explanation: 'If you can say how many trips there will be before starting, for is the natural choice. If the end depends on something that happens along the way, use while.', hints: ['Before the loop begins, could you write down the number of trips?'] },
      {
        id: 'price-game', stage: 'experiment', type: 'python', title: 'Guess the price',
        instructions: 'The loop already runs until the guess is right, but the player gets no help.\n\nInside the loop:\n\n1. Add 1 to `tries` each time.\n2. If the guess is too low, print `Higher`. If it is too high, print `Lower`.\n\nAt the end, print how many tries it took. Keep the secret price at `450` so that it can be checked.',
        starterCode: `secret = 450
tries = 0
guess = 0

while guess != secret:
    guess = int(input("Your price? "))

print("Sold!")
`,
        solution: `secret = 450
tries = 0
guess = 0

while guess != secret:
    guess = int(input("Your price? "))
    tries = tries + 1
    if guess < secret:
        print("Higher")
    elif guess > secret:
        print("Lower")

print("Sold!")
print("Tries:", tries)
`,
        sampleInputs: ['500', '250', '450'],
        tests: [
          { kind: 'output', inputs: ['100', '450'], contains: ['Higher', 'Sold'], label: 'A low guess gets Higher' },
          { kind: 'output', inputs: ['900', '450'], contains: ['Lower', 'Sold'], label: 'A high guess gets Lower' },
          { kind: 'expression', inputs: ['500', '250', '375', '450'], expression: 'tries', equals: '4', label: 'Four guesses are counted as four tries' },
        ],
        explanation: 'guess starts at 0, which can never be the price, so the loop is sure to begin. After that, each new guess decides whether it goes round again.',
        hints: ['Ask for the guess first. Judge it after that, in the same trip.', 'A correct guess needs neither message. Does your chain stay quiet then?'],
      },
      {
        id: 'limited-game', stage: 'create', type: 'python', title: 'Make it a real game, with a way to lose',
        instructions: 'Something is hidden at a number from 1 to 100: a coin in a calabash, a lost goat, a broken street light. Invent the story and write your own messages.\n\n1. `secret` is `37`.\n2. The player has `lives = 5`. Each wrong guess takes one away.\n3. `won` starts as `False` and becomes `True` after a right guess.\n4. The loop runs while there are lives left **and** the game has not been won.\n5. Give a hint after each wrong guess. Then print one ending for winning and another for losing.',
        starterCode: `secret = 37
lives = 5
won = False

`,
        solution: `secret = 37
lives = 5
won = False
print("A goat is hiding behind one of 100 doors.")
while lives > 0 and not won:
    guess = int(input("Which door? "))
    if guess == secret:
        won = True
    else:
        lives = lives - 1
        if guess < secret:
            print("You hear bleating further up.")
        else:
            print("You hear bleating further back.")
if won:
    print("Found. It is eating your homework.")
else:
    print("The goat strolls home without you.")
`,
        sampleInputs: ['50', '25', '37'],
        tests: [
          { kind: 'expression', inputs: ['37'], expression: '(won, lives)', equals: '(True, 5)', label: 'A right first guess wins and costs nothing' },
          { kind: 'expression', inputs: ['50', '20', '37'], expression: '(won, lives)', equals: '(True, 3)', label: 'Two wrong guesses cost two lives' },
          { kind: 'expression', inputs: ['1', '2', '3', '4', '5'], expression: '(won, lives)', equals: '(False, 0)', label: 'Five wrong guesses end the game' },
          { kind: 'source', pattern: '^\\s*while\\b.*:', label: 'It uses a while loop' },
        ],
        explanation: 'You now have rules, feedback, tension and two endings. To surprise yourself as well, put import random at the top and use random.randint(1, 100) for the secret. Do that after the checks pass, because they rely on 37.',
        hints: ['The while line needs two facts to be true together. Which word joins two conditions like that?', 'Write the loop with only the guess and the lives first. Add hints and endings afterwards.', 'Should a right guess cost a life? Look at where you subtract.'],
      },
      { id: 'fair-game', stage: 'reflect', type: 'reflection', question: 'With 100 numbers and 5 lives, can a clever player always win your game? How would you make it fairer, or harder?', starters: ['After each guess the numbers left are…', 'I would change…'], minWords: 10 },
      { id: 'family-game', stage: 'reflect', type: 'parentDiscussion', question: 'Play my game without any help from me. Where did you hesitate?', tip: 'Watch in silence if you can. The places where a player hesitates are the places where the instructions need work.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'n = 10. The loop is while n > 0: and the only indented line is print(n). What happens?', options: [{ id: 'a', text: 'It prints 10 down to 1' }, { id: 'b', text: 'It prints 10 once' }, { id: 'c', text: 'It prints 10 again and again without stopping' }, { id: 'd', text: 'It prints nothing' }], answer: 'c', explanation: 'Nothing inside the loop changes n, so the condition stays true for ever. Adding n = n - 1 inside would fix it.', hints: ['What is n after the first trip? After the second?'] },
      { id: 'q2', type: 'trueFalse', statement: 'The lines inside a while loop may never run at all.', answer: true, explanation: 'The condition is checked before the first trip. If it is already False, Python skips the loop.', hints: ['When does Python check the condition for the first time?'] },
      { id: 'q3', type: 'multipleChoice', question: 'Why did the checks for your game include five wrong guesses in a row?', options: [{ id: 'a', text: 'To test the losing path, which a programmer who always wins would never see' }, { id: 'b', text: 'To make the program run faster' }, { id: 'c', text: 'Because Python needs at least five inputs' }], answer: 'a', explanation: 'Programmers tend to play their own games well. Bugs collect in the paths nobody tries, so test losing on purpose.', hints: ['Which part of the program runs only after five mistakes?'] },
      { id: 'q4', type: 'multipleChoice', question: 'Is your guessing game an example of AI?', options: [{ id: 'a', text: 'Yes, because it replies to the player' }, { id: 'b', text: 'No. It follows rules that you wrote, and learns nothing from playing' }, { id: 'c', text: 'Yes, because it holds a secret' }], answer: 'b', explanation: 'Plenty of ordinary software reacts to what you type. Play it a thousand times and it will be exactly the same program.', hints: ['Does game number 100 go any differently because of games 1 to 99?'] },
    ],
    parentQuestion: 'When would you choose a while loop instead of a for loop?',
  },
  {
    number: 65,
    description: 'Look at data the way a learning system meets it: examples, features and labels, with real-life mess included.',
    objectives: ['Describe an example, a feature and a label', 'Label messages in a consistent way', 'Clean and count labels with Python'],
    skills: ['data', 'ai-literacy', 'python'],
    blocks: [
      { id: 'table-art', stage: 'discover', type: 'image', src: 'art:data-table', alt: 'A table of rows and columns', caption: 'One row, one example.' },
      { id: 'bakery', stage: 'discover', type: 'richText', body: 'Halima’s family bakery in Minna gets two hundred messages a week. Some are complaints, some are questions, some are thank-yous. She would like a program that sorts them, so that complaints are answered first.\n\nShe could write rules: “if the message contains *bad*, call it a complaint”. Then somebody writes, “Not bad at all, best bread in town.” Another writes, “I am still waiting.” No single word gives that one away. What else could she give the computer, instead of rules?' },
      {
        id: 'vocabulary', stage: 'understand', type: 'richText',
        body: 'She could give it **data**: recorded facts that a program can work with. For learning, data usually comes as many **examples**. Each example has:\n\n- **features**: the things we measured or recorded about it\n- often a **label**: the answer we would like the system to learn to give\n\nFor a loaf of bread, the features might be its weight, its baking time and its colour. The label might be *sellable* or *burnt*.\n\nA learning system never sees the bread. It sees the features, and nothing else. If freshness was not recorded, the system cannot know that freshness matters.',
      },
      { id: 'feature-label', stage: 'understand', type: 'dragDrop', prompt: 'A farmer wants a system that predicts whether a cassava plant is healthy. What is each piece of information?', categories: [{ id: 'feature', label: 'Useful feature' }, { id: 'label', label: 'Label' }, { id: 'neither', label: 'Little use here' }], items: [{ id: 'a', text: 'How many leaves have yellow patches', category: 'feature' }, { id: 'b', text: 'Healthy or diseased, as decided by a plant expert', category: 'label' }, { id: 'c', text: 'The plant’s height in centimetres', category: 'feature' }, { id: 'd', text: 'The name of the person who held the tape measure', category: 'neither' }, { id: 'e', text: 'How many days since it was planted', category: 'feature' }], explanation: 'Features are clues that might help with the prediction. The label is the answer itself. Collecting facts that do not help wastes effort, and when they are about people, it can harm their privacy too.', hints: ['Which one is the answer that the farmer wants the system to give?', 'Would knowing this help you judge a plant you had never seen?'] },
      {
        id: 'label-messages', stage: 'experiment', type: 'simulation', title: 'Be the labeller',
        instructions: 'These messages were invented for Halima’s bakery. Give each one a label. People do this job for real systems, and the system copies their decisions, including the careless ones.\n\nYour labels are compared with a prepared answer key. Nothing is being trained here.',
        setup: { simulation: 'data-labelling', config: { question: 'What is the customer mainly doing?', labels: ['Complaint', 'Question', 'Praise'], targetAccuracy: 0.8, items: [
          { text: 'Do you open on public holidays?', label: 'Question', why: 'The customer wants a piece of information.' },
          { text: 'My bread had gone mouldy by the next morning.', label: 'Complaint', why: 'There is no angry word, but something went wrong.' },
          { text: 'Not bad at all. Best loaf I have had this year.', label: 'Praise', why: 'The word “bad” is there, but the meaning is positive.' },
          { text: 'I ordered at 8 and it is now noon. Nothing has come.', label: 'Complaint', why: 'The customer is reporting a late order.' },
          { text: 'How much is the family-size loaf?', label: 'Question', why: 'It asks for a price.' },
          { text: 'My children finished it before I could sit down!', label: 'Praise', why: 'They enjoyed it. It is not a report that bread is missing.' },
          { text: 'Lovely. I paid for six rolls and got four.', label: 'Complaint', why: '“Lovely” is sarcastic here. The order was wrong.' },
          { text: 'Could you bake one without milk?', label: 'Question', why: 'The customer is asking whether something is possible.' },
        ] } },
        takeaway: 'Two messages used words that pointed the wrong way. Real labelling teams write guidelines for cases like these, because if two people label the same message differently, the system is given mixed lessons.',
        hints: ['Ask what the customer wants to happen next.', 'Do not trust a single word. Read the whole message.'],
      },
      {
        id: 'clean-labels', stage: 'create', type: 'python', title: 'The same label, spelt four ways',
        instructions: 'Three helpers typed in the labels, each in their own style. To Python, `Complaint`, `complaint ` and `COMPLAINT` are three different strings, so the counts come out wrong.\n\nBuild a new list called `clean`, where every label is trimmed and in small letters. Then set `complaints` to the number of complaints and print it.\n\nA new tool: `clean.count("praise")` tells you how many times an item appears in a list.',
        starterCode: `raw = ["Complaint", "praise", "complaint ", "QUESTION", "COMPLAINT", " Praise", "question", "complaint"]
clean = []

complaints = raw.count("complaint")
print("Complaints:", complaints)
`,
        solution: `raw = ["Complaint", "praise", "complaint ", "QUESTION", "COMPLAINT", " Praise", "question", "complaint"]
clean = []
for label in raw:
    clean.append(label.strip().lower())

complaints = clean.count("complaint")
print("Complaints:", complaints)
`,
        tests: [
          { kind: 'expression', expression: "clean == ['complaint', 'praise', 'complaint', 'question', 'complaint', 'praise', 'question', 'complaint']", equals: 'True', label: 'Every label is clean and in its original order' },
          { kind: 'expression', expression: 'complaints', equals: '4', label: 'All the complaints are counted' },
        ],
        explanation: 'The first count found 1 complaint out of 4. A system trained on the messy list would have treated one idea as several. Cleaning data is a large and unglamorous part of real AI work.',
        hints: ['You have used strip and lower on one string. Now do it to each item in turn.', 'Add each tidy label to clean. Afterwards, which list should you count?'],
      },
      { id: 'missing-data', stage: 'reflect', type: 'reflection', question: 'Halima’s examples all come from people who send text messages. Whose opinions are missing, and how might that affect what a system learns?', starters: ['People who…', 'The system might think…'], minWords: 12 },
      { id: 'data-at-home', stage: 'reflect', type: 'parentDiscussion', question: 'What data does our household already keep, perhaps in a notebook? What are its rows, and what are its features?', tip: 'A list of debts, a record of fuel bought or a growth chart all count.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'A system should learn to tell ripe plantain from unripe plantain. Which is the label?', options: [{ id: 'a', text: 'The colour of the skin' }, { id: 'b', text: 'Ripe or unripe' }, { id: 'c', text: 'The weight' }, { id: 'd', text: 'How soft it feels' }], answer: 'b', explanation: 'The label is the answer we want the system to predict. Colour, weight and softness are clues, so they are features.', hints: ['Which one would you not know in advance for a new plantain?'] },
      { id: 'q2', type: 'trueFalse', statement: 'If nobody recorded the time of day, a learning system can still work out by itself that the time of day matters.', answer: false, explanation: 'The system has only what was recorded. A missing feature is invisible to it, however important it may be.', hints: ['What does the system see: the world, or the table?'] },
      { id: 'q3', type: 'multipleChoice', question: 'Two people label the same photo of a yam. One types “yam”, the other “Yam”. Why does that matter?', options: [{ id: 'a', text: 'It does not. Computers ignore capital letters in strings' }, { id: 'b', text: 'It uses up the phone’s battery' }, { id: 'c', text: 'The program may treat them as two different kinds of thing' }], answer: 'c', explanation: 'Strings are compared exactly unless somebody cleans them first. One crop would turn into two groups, each with fewer examples.', hints: ['What did raw.count do with the word Complaint?'] },
      { id: 'q4', type: 'multipleChoice', question: 'A weather station’s temperature list reads 31, 33, 32, 999, 30. What should be done first?', options: [{ id: 'a', text: 'Find out about the 999, which is probably a sensor fault' }, { id: 'b', text: 'Use it as it is, because data is always true' }, { id: 'c', text: 'Change all the numbers to 999, so that they match' }], answer: 'a', explanation: 'Some devices write an impossible number when a reading fails. Left in, it would push the average far above anything real. Data records what was written down, and that is not always what happened.', hints: ['Could the air temperature ever be 999 degrees?'] },
    ],
    parentQuestion: 'What is the difference between a feature and a label in a set of data?',
  },
];
