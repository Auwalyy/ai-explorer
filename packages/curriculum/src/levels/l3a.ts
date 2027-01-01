import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 51,
    description: 'Move from blocks to typed code. Find out what Python is, and make the screen say what you want with print.',
    objectives: ['Explain what a programming language is for', 'Use print to show text on the screen', 'Say why spelling and punctuation matter in code'],
    skills: ['python', 'logic'],
    blocks: [
      {
        id: 'aunty-laptop', stage: 'discover', type: 'story', title: 'No blocks in sight',
        panels: [
          { text: 'Zainab had built three block games. She thought she knew what programming looked like: coloured pieces that snap together.' },
          { text: 'Then she looked over her aunt’s shoulder in Kaduna. The laptop showed plain text. No colours to drag, no shapes. One line said: print("Stock is low")' },
          { speaker: 'Zainab', text: 'Is that the same thing I do, or something else?' },
          { speaker: 'Aunt Hadiza', text: 'Run it and tell me. Before I press the button, what do you think will appear?' },
        ],
      },
      {
        id: 'first-guess', stage: 'discover', type: 'multipleChoice', question: 'Aunt Hadiza runs print("Stock is low"). What do you expect to see?',
        options: [
          { id: 'paper', text: 'A sheet of paper comes out of a printer' },
          { id: 'whole', text: 'The whole line appears, with print, brackets and quote marks' },
          { id: 'words', text: 'Only the words Stock is low appear on the screen' },
        ],
        answer: 'words', explanation: 'In Python, print means “show this on the screen”. The brackets and quote marks are instructions to Python about where the text starts and stops, so they are not shown. No paper is involved.',
        hints: ['Which parts are the message, and which parts are there for the computer?'],
      },
      {
        id: 'what-is-python', stage: 'understand', type: 'richText',
        body: 'A **programming language** is a set of words and rules for giving a computer exact instructions. Python is one of many. It first came out in 1991, and its name comes from a comedy show called Monty Python, not from the snake.\n\nYour blocks and Python do the same job. A “say” block becomes one typed line:\n\n- `print("Good morning")`\n\nThat line has three parts. `print` is the name of the action. The **brackets** hold what the action needs. The **quote marks** wrap a piece of text, which programmers call a **string**. Python runs a program from the top line to the bottom line, one at a time.',
      },
      {
        id: 'spot-valid', stage: 'understand', type: 'dragDrop', prompt: 'Python is strict about small marks. Which lines will run, and which will stop with an error?',
        categories: [{ id: 'runs', label: 'Runs' }, { id: 'error', label: 'Error' }],
        items: [
          { id: 'a', text: 'print("Ibadan")', category: 'runs' },
          { id: 'b', text: 'Print("Ibadan")', category: 'error' },
          { id: 'c', text: 'print("Ibadan)', category: 'error' },
          { id: 'd', text: 'print("print")', category: 'runs' },
          { id: 'e', text: 'print "Ibadan"', category: 'error' },
        ],
        explanation: 'Python treats P and p as different letters, so Print is a name it does not know. A string needs a quote mark at both ends, and print needs its brackets. The line print("print") is fine: the inner word is just text.',
        hints: ['Check each line for four things: a small p, two brackets, and two quote marks.', 'The words inside the quote marks can be anything at all.'],
      },
      {
        id: 'three-lines', stage: 'experiment', type: 'python', title: 'Change it, run it, add to it',
        instructions: 'Press Run first and see what appears. Then do two things.\n\n1. Change the first message so that it says `Good morning, Nigeria`.\n2. Add a third line that prints `One line at a time`.\n\nPhone keyboards sometimes put in curly quote marks. Python needs the straight ones: `"`.',
        starterCode: `print("Good morning")
print("I am learning Python")
`,
        solution: `print("Good morning, Nigeria")
print("I am learning Python")
print("One line at a time")
`,
        tests: [
          { kind: 'output', contains: ['Good morning, Nigeria'], label: 'The first message greets Nigeria' },
          { kind: 'output', contains: ['One line at a time'], label: 'A new line has been added' },
        ],
        explanation: 'Each print made its own line on the screen, in the same order as the code. If you swapped two lines of code, the output would swap too.',
        hints: ['For the greeting, only the text between the quote marks has to change.', 'For the new line, copy the pattern of the line above it.'],
      },
      {
        id: 'shop-sign', stage: 'create', type: 'python', title: 'A sign for an invented shop',
        instructions: 'Invent a shop. It could sell kites, repaired radios or shoes for goats. Write a program that prints its sign.\n\n- Use at least **four** `print` lines.\n- The word `Welcome` must appear somewhere.\n- The rest is up to you: the shop name, the opening hours, a warning about the goat.',
        starterCode: `print("The Kite Corner")
`,
        solution: `print("The Kite Corner")
print("Welcome")
print("Open 8 to 6, if there is wind")
print("Please do not feed the goat")
`,
        tests: [
          { kind: 'output', contains: ['welcome'], label: 'The sign says Welcome' },
          { kind: 'source', pattern: '(print\\([\\s\\S]*){4}', label: 'There are at least four print lines' },
        ],
        explanation: 'You decided the order, the words and the layout. That is a complete program: a list of instructions that does a job from start to finish.',
        hints: ['Write the sign on paper first. Each line on paper becomes one print.', 'If an error appears, look for a missing quote mark or bracket on the line it names.'],
      },
      { id: 'is-it-ai', stage: 'reflect', type: 'trueFalse', statement: 'Your shop sign program is a small AI, because it is written in Python.', answer: false, explanation: 'Python is a language, not a kind of intelligence. Your program follows fixed instructions and learned nothing from data. Many AI systems are built with Python, but so are plenty of ordinary programs.', hints: ['Did the program learn anything from examples?'] },
      { id: 'think-back', stage: 'reflect', type: 'reflection', question: 'What is one thing you like better about blocks, and one thing you like better about typed code?', starters: ['Blocks are easier when…', 'Typing lets me…'], minWords: 10 },
      { id: 'with-parent', stage: 'reflect', type: 'parentDiscussion', question: 'Read one line of your code aloud and explain what each mark in it is for.', tip: 'Ask what would happen if one quote mark were missing, then try it together.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What is the job of the quote marks in print("Kano")?', options: [{ id: 'a', text: 'They show Python where the text starts and ends' }, { id: 'b', text: 'They make the text louder' }, { id: 'c', text: 'They are only decoration and can be left out' }], answer: 'a', explanation: 'Quote marks fence off a string. Without them Python would look for something named Kano and fail to find it.', hints: ['Think of them as a fence.'] },
      { id: 'q2', type: 'trueFalse', statement: 'A Python program normally starts at the bottom line and works upwards.', answer: false, explanation: 'Python runs lines from top to bottom.', hints: ['Remember the order of your shop sign.'] },
      { id: 'q3', type: 'matching', prompt: 'Match each broken line to its problem.', pairs: [{ left: 'PRINT("Hi")', right: 'Wrong capital letters' }, { left: 'print("Hi"', right: 'A bracket is missing' }, { left: 'print(Hi")', right: 'A quote mark is missing' }], explanation: 'print is written in small letters, every opening bracket needs a closing one, and a string needs a quote mark at each end.', hints: ['Compare each line, mark by mark, with print("Hi").'] },
      { id: 'q4', type: 'multipleChoice', question: 'Obinna wants the screen to show Ready, then Steady, then Go. His program shows Steady, Ready, Go. What should he do?', options: [{ id: 'a', text: 'Write the program in capital letters' }, { id: 'b', text: 'Run the program three times' }, { id: 'c', text: 'Swap his first two print lines' }, { id: 'd', text: 'Add another pair of brackets' }], answer: 'c', explanation: 'Output follows the order of the code. The Steady line comes first in his program, so it has to trade places with the Ready line.', hints: ['What decides which line appears first?'] },
    ],
    parentQuestion: 'What does print do in Python, and how strict is it about spelling?',
  },
  {
    number: 52,
    description: 'Plan a small program, lay it out neatly, and leave notes in it for the next person who reads it.',
    objectives: ['Plan output before typing it', 'Use comments and blank lines to make a program clear', 'Put quote marks and apostrophes inside a string safely'],
    skills: ['python', 'creativity'],
    blocks: [
      {
        id: 'receipt-order', stage: 'discover', type: 'ordering', prompt: 'Dauda’s program prints a buka receipt, but its lines got mixed up. Put them in an order that makes sense to a customer.',
        items: ['print("MAMA SADE’S BUKA")', 'print("Jollof rice: 1500")', 'print("Zobo: 500")', 'print("Total: 2000")', 'print("Thank you, come again")'],
        explanation: 'Name, items, total, thank you. The food comes before the drink on most menus. The computer would happily print them in any order. Making sense is the programmer’s job.',
        hints: ['What is written at the very top of a receipt?', 'Main meal first, drink after. The total comes once everything is listed.'],
      },
      {
        id: 'plan-first', stage: 'understand', type: 'richText',
        body: 'Programmers rarely start by typing. They picture the result, then work backwards to the code. For a receipt you could draw the finished paper, then write one `print` for each line of it.\n\nA line with nothing on it needs an instruction too. Empty brackets give you one:\n\n- `print()`\n\nA row of dashes makes a divider: `print("--------")`. Leave a gap, draw a line, and a jumble of text becomes something a person can read quickly.',
      },
      {
        id: 'comments', stage: 'understand', type: 'richText',
        body: 'A line that starts with `#` is a **comment**. Python skips it completely. It is a note to people, including you in three weeks’ time.\n\n- `# Prices checked on market day`\n- `print("Zobo: 500")`\n\nGood comments say *why* something is there. The comment `# print zobo` only repeats the code, so it helps nobody.\n\nOne more trap: text that contains an apostrophe. If you wrap it in single quotes, as in `print(\'It\'s hot\')`, Python thinks the string ended after `It`. Wrap it in double quotes and the apostrophe is safe: `print("It\'s hot")`.',
      },
      {
        id: 'best-comment', stage: 'understand', type: 'multipleChoice', question: 'Which comment would help most above the line print("Closed on Thursday")?',
        options: [{ id: 'a', text: '# This prints Closed on Thursday' }, { id: 'b', text: '# Our supplier delivers on Thursdays, so nobody is at the counter' }, { id: 'c', text: '# code' }],
        answer: 'b', explanation: 'It tells a reader something the code cannot: the reason. If the supplier changes day, they will know that this line has to change as well.',
        hints: ['Which one tells you something you could not already see?'],
      },
      {
        id: 'buka-receipt', stage: 'experiment', type: 'python', title: 'Tidy the receipt',
        instructions: 'This receipt runs, but it is cramped and one line is missing.\n\n1. Add a comment as the first line saying what the program is for.\n2. Put a blank line between the shop name and the food, using empty brackets.\n3. After the zobo, print the line `Total: 2000`.',
        starterCode: `print("MAMA SADE'S BUKA")
print("Jollof rice: 1500")
print("Zobo: 500")
`,
        solution: `# Receipt for a lunch order
print("MAMA SADE'S BUKA")
print()
print("Jollof rice: 1500")
print("Zobo: 500")
print("Total: 2000")
`,
        tests: [
          { kind: 'source', pattern: '^\\s*#\\s*\\S+', label: 'There is a comment' },
          { kind: 'source', pattern: '^\\s*print\\(\\s*(""|\'\')?\\s*\\)', label: 'There is a blank line in the output' },
          { kind: 'output', contains: ['Zobo: 500', 'Total: 2000'], label: 'The total is printed' },
        ],
        explanation: 'The comment never appears on the screen, but the blank line does. One helps the reader of the code. The other helps the reader of the receipt.',
        hints: ['The comment sign is #, and it goes at the start of the line.', 'The blank line must be in the right place, because Python works downwards.'],
      },
      {
        id: 'text-picture', stage: 'create', type: 'python', title: 'Draw with the keyboard',
        instructions: 'Make a picture from keyboard characters: a lantern, a house, a fish, a drum. Use `*`, `-`, `|`, `/`, `o` and spaces. Sketch it on paper first.\n\n- At least **five** `print` lines.\n- One comment that names your picture.\n\nStay away from the backslash key. It has a special meaning inside strings and can cause confusing errors.',
        starterCode: `print("   _")
print("  | |")
`,
        solution: `# A lantern
print("   _")
print("  | |")
print(" /---|")
print(" | * |")
print(" -----")
`,
        tests: [
          { kind: 'source', pattern: '(print\\([\\s\\S]*){5}', label: 'At least five print lines' },
          { kind: 'source', pattern: '^\\s*#\\s*\\S+', label: 'A comment names the picture' },
        ],
        explanation: 'Spaces inside quote marks count as characters, so you used them to push shapes to the right. You also debugged with your eyes: run, look, adjust, run again.',
        hints: ['Every row of the drawing is one string. Count the spaces at the start of each row.', 'Run after each new line. It is easier to fix one row than five.'],
      },
      { id: 'reader', stage: 'reflect', type: 'reflection', question: 'Someone else has to change your picture next month. What would you write in a comment to help them?', starters: ['The tricky part is…', 'I used spaces to…'], minWords: 8 },
      { id: 'talk', stage: 'reflect', type: 'parentDiscussion', question: 'Where at home do we leave notes for people who come after us, and what makes a note useful?', tip: 'A label on a spice jar or a note by the generator is doing the job of a comment.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'A program has two lines. The first is # print("Rain"). The second is print("Sun"). What appears?', options: [{ id: 'a', text: 'Rain, then Sun' }, { id: 'b', text: 'Only Sun' }, { id: 'c', text: 'Only Rain' }, { id: 'd', text: 'An error' }], answer: 'b', explanation: 'The first line starts with #, so Python skips all of it, even though it contains real code. Programmers use this trick to switch a line off for a while.', hints: ['What does # tell Python to do with a line?'] },
      { id: 'q2', type: 'multipleChoice', question: 'Which line prints: Don’t forget your umbrella', options: [{ id: 'a', text: "print('Don't forget your umbrella')" }, { id: 'b', text: "print(Don't forget your umbrella)" }, { id: 'c', text: "# Don't forget your umbrella" }, { id: 'd', text: 'print("Don\'t forget your umbrella")' }], answer: 'd', explanation: 'Double quotes on the outside leave the apostrophe free to be an ordinary character. With single quotes outside, the string would end after Don.', hints: ['Which quote marks can hold an apostrophe without ending too early?'] },
      { id: 'q3', type: 'dragDrop', prompt: 'Who is each one mainly for?', categories: [{ id: 'code', label: 'People reading the code' }, { id: 'screen', label: 'People looking at the screen' }], items: [{ id: 'a', text: '# Fares change every January', category: 'code' }, { id: 'b', text: 'print()', category: 'screen' }, { id: 'c', text: 'print("----------")', category: 'screen' }, { id: 'd', text: '# Ask Musa before changing this', category: 'code' }], explanation: 'Comments stay in the code. Blank lines and dividers show up in the output, where they make it easier to read.', hints: ['Which ones produce something when the program runs?'] },
      { id: 'q4', type: 'trueFalse', statement: 'If a program’s output looks untidy, the computer will notice and fix the layout.', answer: false, explanation: 'Python shows exactly what you asked for. It has no opinion about whether the result is neat or useful.', hints: ['Who decided the order of the receipt lines?'] },
    ],
    parentQuestion: 'What is a comment in a program, and who is it for?',
  },
  {
    number: 53,
    description: 'Give values a name so that a program can remember them, change them and use them again.',
    objectives: ['Store a value in a variable and print it', 'Tell text values from number values', 'Predict what happens when a variable is changed'],
    skills: ['python', 'data'],
    blocks: [
      {
        id: 'same-or-not', stage: 'discover', type: 'multipleChoice', question: 'Two lines of code look like twins: print(4 + 3) and print("4 + 3"). What do they show?',
        options: [{ id: 'seven', text: 'Both show 7' }, { id: 'mixed', text: 'The first shows 7 and the second shows 4 + 3' }, { id: 'sum', text: 'Both show 4 + 3' }],
        answer: 'mixed', explanation: 'Without quote marks, 4 and 3 are numbers and Python does the sum. With quote marks, it is only a row of characters to copy to the screen.',
        hints: ['One of them is a string. What does Python do with the characters in a string?'],
      },
      {
        id: 'names', stage: 'understand', type: 'richText',
        body: 'Suppose a kiosk program mentions the price of bread in nine places. The price goes up. Do you want to hunt for all nine?\n\nA **variable** is a name attached to a value. You make one with an equals sign:\n\n- `bread_price = 1200`\n- `shop = "Bright Kiosk"`\n\nRead `=` as “now refers to”, not as “is equal to”. The name goes on the left and the value on the right.\n\nNames may use letters, digits and underscores. They cannot start with a digit or contain spaces, so we write `bread_price`. Python also cares about capitals: `Shop` and `shop` are two different names.',
      },
      { id: 'sort-values', stage: 'understand', type: 'dragDrop', prompt: 'Which values are text (strings) and which are numbers?', categories: [{ id: 'text', label: 'Text' }, { id: 'number', label: 'Number' }], items: [{ id: 'a', text: '"Enugu"', category: 'text' }, { id: 'b', text: '45', category: 'number' }, { id: 'c', text: '"45"', category: 'text' }, { id: 'd', text: '3.5', category: 'number' }, { id: 'e', text: '"0800 000 0000"', category: 'text' }], explanation: 'The quote marks decide, not the look of the value. "45" is two characters side by side. Phone numbers are best kept as text: nobody adds them up, and a number would lose the zero in front.', hints: ['Ignore what the value looks like. Look at what is around it.'] },
      {
        id: 'changing', stage: 'understand', type: 'richText',
        body: 'A variable can be given a new value at any time. The old one is forgotten.\n\nThe line `score = score + 5` looks impossible in maths. In Python it is an instruction. First work out the right-hand side using the old score. Then attach the name `score` to the answer.\n\nTo print a variable, leave out the quote marks. To print several things together, put commas between them, and Python adds a space each time:\n\n- `print("Bread costs", bread_price, "naira")`',
      },
      {
        id: 'kiosk', stage: 'experiment', type: 'python', title: 'Stock at Bright Kiosk',
        instructions: 'Run the program. It says 20 loaves, but the delivery and the sales are missing.\n\n1. Below the comment about the delivery, add `12` to `loaves`.\n2. Below the comment about the sales, take away `15`.\n\nLet Python do the arithmetic. Do not type the answer yourself.',
        starterCode: `loaves = 20
# A delivery of 12 arrives

# Then 15 are sold

print("Loaves left:", loaves)
`,
        solution: `loaves = 20
# A delivery of 12 arrives
loaves = loaves + 12
# Then 15 are sold
loaves = loaves - 15
print("Loaves left:", loaves)
`,
        tests: [
          { kind: 'expression', expression: 'loaves', equals: '17', label: 'loaves ends with the right value' },
          { kind: 'output', contains: ['Loaves left: 17'], label: 'The right number is printed' },
          { kind: 'source', pattern: '^\\s*loaves\\s*(\\+=|=.*\\+)', label: 'The program adds the delivery to loaves' },
        ],
        explanation: 'loaves was 20, then 32, then 17. The print line never changed. It simply used whatever value the name had when Python got there.',
        hints: ['The new line has loaves on both sides of the equals sign, like the score example.', 'If the number did not change, check that your line starts with a name and an equals sign.'],
      },
      {
        id: 'character-card', stage: 'create', type: 'python', title: 'A card for an invented character',
        instructions: 'Make a card for a character who does not exist. Nothing real about you, please.\n\n- `name`: some text\n- `age`: a number, without quote marks\n- one more variable that you name yourself, such as `power` or `village`\n\nPrint all three. Then give the character a birthday: add 1 to `age` and print it again.',
        starterCode: `name = "Captain Agbado"
print("Name:", name)
`,
        solution: `name = "Captain Agbado"
age = 11
power = "can hear maize growing"
print("Name:", name)
print("Age:", age)
print("Power:", power)
age = age + 1
print("After the birthday:", age)
`,
        tests: [
          { kind: 'expression', expression: 'isinstance(name, str)', equals: 'True', label: 'name is text' },
          { kind: 'expression', expression: 'isinstance(age, (int, float))', equals: 'True', label: 'age is a number' },
          { kind: 'source', pattern: '^\\s*age\\s*(\\+=\\s*1|=\\s*(age\\s*\\+\\s*1|1\\s*\\+\\s*age))', label: 'The birthday adds 1 to age' },
          { kind: 'source', pattern: '(^\\s*(?!name\\b|age\\b)\\w+\\s*=[\\s\\S]*)', label: 'There is a third variable of your own' },
        ],
        explanation: 'One set of print lines could now describe any character. Change the values at the top and the whole card changes.',
        hints: ['Text needs quote marks; age must not have them, or adding 1 will fail.', 'Create a variable before the line that prints it.'],
      },
      { id: 'good-names', stage: 'reflect', type: 'reflection', question: 'A classmate names their variables x, y and thing2. What trouble could that cause later, and what would you suggest?', starters: ['In a month they might…'], minWords: 10 },
      { id: 'home-talk', stage: 'reflect', type: 'parentDiscussion', question: 'What values around the house change often enough to deserve a “variable”?', tip: 'Try the level in the water tank, units on the meter, or the price of tomatoes this week.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'After goals = 2, then goals = 5, then goals = goals + 1, what is goals?', options: [{ id: 'a', text: '8' }, { id: 'b', text: '3' }, { id: 'c', text: '6' }, { id: 'd', text: '1' }], answer: 'c', explanation: 'The second line replaces 2 with 5. The 2 is gone. Then 5 + 1 makes 6.', hints: ['When a variable gets a new value, what happens to the old one?'] },
      { id: 'q2', type: 'multipleChoice', question: 'Which is a legal variable name?', options: [{ id: 'a', text: 'bus_fare' }, { id: 'b', text: 'bus fare' }, { id: 'c', text: '2nd_bus' }, { id: 'd', text: 'bus-fare' }], answer: 'a', explanation: 'Spaces are not allowed, a name cannot start with a digit, and Python reads the dash as a minus sign.', hints: ['Which mark joins two words without being a space or a sum?'] },
      { id: 'q3', type: 'trueFalse', statement: 'If city = "Jos", then print("city") shows Jos.', answer: false, explanation: 'The quote marks turn city into plain text, so the screen shows the word city. To see Jos, write print(city).', hints: ['Look closely at what is inside the brackets.'] },
      { id: 'q4', type: 'ordering', prompt: 'A program must work out how much water is left in a tank and show it. Put the lines in a working order.', items: ['tank = 500', 'used = 180', 'left = tank - used', 'print("Litres left:", left)'], explanation: 'tank must exist before it can be used in the sum, and left must exist before it can be printed. The first two lines would also work the other way round, but this order tells the story: what we had, what we used, what remains.', hints: ['Which line needs the other two values to exist already?', 'Start with what was in the tank before anyone used it.'] },
    ],
    parentQuestion: 'Why would a programmer give a price a name instead of typing the number everywhere?',
  },
  {
    number: 54,
    description: 'Join, measure and reshape text, and build sentences that fill in their own blanks.',
    objectives: ['Join strings and repeat them', 'Use len, upper and lower on text', 'Put variables inside a sentence with an f-string'],
    skills: ['python', 'creativity'],
    blocks: [
      { id: 'count-guess', stage: 'discover', type: 'multipleChoice', question: 'You ask Python for the length of "Jos city". What number comes back?', options: [{ id: 'two', text: '2, because there are two words' }, { id: 'eight', text: '8, because the space counts too' }, { id: 'seven', text: '7, one for each letter' }], answer: 'eight', explanation: 'Python counts characters, not words or letters. A space is a character, and so are commas and digits.', hints: ['To a computer, what sits between the s and the c?'] },
      { id: 'sms', stage: 'discover', type: 'richText', body: 'That small detail has cost people money. A plain SMS holds up to 160 characters, and longer messages are sent in parts. Every space and full stop uses up some of the allowance. Programs that send texts count characters before they send anything. By the end of today you will have written a counter like that yourself.' },
      {
        id: 'tools', stage: 'understand', type: 'richText',
        body: 'Some tools for strings:\n\n- `"Port" + "Harcourt"` joins them and gives `PortHarcourt`. Python adds no space unless you do.\n- `"ha" * 3` repeats, giving `hahaha`.\n- `len(word)` tells you how many characters there are.\n- `word.upper()` gives a copy in capitals, and `word.lower()` a copy in small letters.\n\nNotice the word *copy*. `word.upper()` does not alter `word`. To keep the result, give it a name: `loud = word.upper()`.',
      },
      { id: 'match-results', stage: 'understand', type: 'matching', prompt: 'Work out each result in your head, with word = "Yam".', pairs: [{ left: 'word + word', right: 'YamYam' }, { left: 'word.lower()', right: 'yam' }, { left: 'len(word)', right: '3' }, { left: 'word * 3', right: 'YamYamYam' }], explanation: 'Joining and repeating glue strings together with no gap. len gives a number. lower gives a small-letter copy.', hints: ['Only one of these gives back a number rather than text.'] },
      {
        id: 'f-strings', stage: 'understand', type: 'richText',
        body: 'Joining long sentences with `+` gets messy. Python has a neater way, called an **f-string**. Put the letter `f` just before the first quote mark, then put variable names in curly brackets:\n\n- `print(f"{name} arrives at gate {gate}.")`\n\nPython swaps each pair of curly brackets for the value inside. If you forget the `f`, you will see the curly brackets themselves on the screen. That is a useful clue when something looks odd.',
      },
      {
        id: 'park-notice', stage: 'experiment', type: 'python', title: 'The motor park announcer',
        instructions: 'The notice should read `LOKOJA bus leaves at 7, bay 3.`\n\n1. Make `shout`, a capital-letter copy of `town`. Use `.upper()`.\n2. Print the notice with one f-string, using `shout`, `hour` and `bay`.\n\nWhen it works, change `town` to somewhere else and run it again. Put it back to `Lokoja` before you check.',
        starterCode: `town = "Lokoja"
hour = 7
bay = 3

print("{town} bus leaves at {hour}, bay {bay}.")
`,
        solution: `town = "Lokoja"
hour = 7
bay = 3
shout = town.upper()
print(f"{shout} bus leaves at {hour}, bay {bay}.")
`,
        tests: [
          { kind: 'expression', expression: 'shout', equals: "'LOKOJA'", label: 'shout holds the town in capitals' },
          { kind: 'output', contains: ['LOKOJA bus leaves at 7, bay 3.'], label: 'The notice is correct' },
          { kind: 'source', pattern: 'f["\']', label: 'It uses an f-string' },
        ],
        explanation: 'The starter printed curly brackets because one letter was missing. With the f in place, Python filled in the values, and town itself stayed as Lokoja.',
        hints: ['Look at the first character inside the brackets of print. What should come before the quote mark?', 'shout needs its own line, before the print line uses it.'],
      },
      {
        id: 'text-counter', stage: 'create', type: 'python', title: 'Will it fit in one SMS?',
        instructions: 'Write any message you like in `message`: a party reminder, a riddle, a line of a poem. No real phone numbers or addresses.\n\n1. Store its length in `size`.\n2. Work out `spare`, the number of characters left out of 160.\n3. Print a sentence with an f-string that tells the user both numbers.\n4. Add a decorated line above it, such as `"*" * 20`.',
        starterCode: `message = "Practice moved to 4 pm."
size = 0
spare = 0
`,
        solution: `message = "Practice moved to 4 pm. Bring water."
size = len(message)
spare = 160 - size
print("*" * 20)
print(f"Your message has {size} characters. {spare} are left.")
`,
        tests: [
          { kind: 'expression', expression: 'size == len(message) and size > 0', equals: 'True', label: 'size is the length of the message' },
          { kind: 'expression', expression: 'spare == 160 - len(message)', equals: 'True', label: 'spare is what is left out of 160' },
          { kind: 'source', pattern: 'f["\'].*\\{', label: 'The sentence is built with an f-string' },
          { kind: 'source', pattern: '["\']\\s*\\*\\s*\\d+|\\d+\\s*\\*\\s*["\']', label: 'A string is repeated for decoration' },
        ],
        explanation: 'Because size comes from len, the program stays right for any message. If you had counted by hand, one extra comma would have broken it.',
        hints: ['len needs brackets, with the variable inside them.', 'spare is a subtraction that uses size.'],
      },
      { id: 'look-back', stage: 'reflect', type: 'reflection', question: 'Think of a message you have seen where a blank was filled in for each person or place. What would its f-string look like?', starters: ['The fixed words are…', 'The blanks are…'], minWords: 10 },
      { id: 'family', stage: 'reflect', type: 'parentDiscussion', question: 'Look at an automatic message on a phone, such as a data bundle alert. Which parts look fixed, and which look filled in?', tip: 'Most alerts like this are templates, not a person typing and not AI. Cover private details first.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What does print("Aba" + "Road") show?', options: [{ id: 'a', text: 'Aba Road' }, { id: 'b', text: 'Aba+Road' }, { id: 'c', text: 'An error' }, { id: 'd', text: 'AbaRoad' }], answer: 'd', explanation: 'The plus sign glues strings end to end. A space only appears if you put one inside a string.', hints: ['Does Python add anything that you did not write?'] },
      { id: 'q2', type: 'multipleChoice', question: 'A screen shows: Hello {name}. What did the programmer most likely forget?', options: [{ id: 'a', text: 'To put quote marks around the text' }, { id: 'b', text: 'The letter f before the string' }, { id: 'c', text: 'To write name in capitals' }], answer: 'b', explanation: 'Without the f, curly brackets are ordinary characters. If the quote marks were missing there would be an error, not a greeting.', hints: ['The brackets were printed as they are. What tells Python to look inside them?'] },
      { id: 'q3', type: 'trueFalse', statement: 'After word = "egusi" and then word.upper(), the variable word still holds "egusi".', answer: true, explanation: 'upper hands back a new copy. The copy was never given a name, so it was lost, and word is unchanged.', hints: ['Is there an equals sign on the second line?'] },
      { id: 'q4', type: 'multipleChoice', question: 'Ngozi wants a divider that is always as long as her title. Which line does it?', options: [{ id: 'a', text: 'print("-" * len(title))' }, { id: 'b', text: 'print("-" + len(title))' }, { id: 'c', text: 'print("-" * title)' }], answer: 'a', explanation: 'len(title) is a number, and repeating a dash that many times gives a line of equal length. The second line tries to join text to a number, and the third tries to repeat by a piece of text. Both are errors.', hints: ['To repeat a string you need a number. Which tool turns text into a number of characters?'] },
    ],
    parentQuestion: 'How can one line of code greet a hundred different people by name?',
  },
  {
    number: 55,
    description: 'Make Python your calculator for fares, sharing and recipes, and learn why the order of a sum matters.',
    objectives: ['Use Python’s arithmetic signs', 'Choose between /, // and % for sharing problems', 'Use brackets to control the order of a calculation'],
    skills: ['python', 'logic'],
    blocks: [
      { id: 'mango-picture', stage: 'discover', type: 'image', src: 'art:market', alt: 'A market stall piled with fruit', caption: 'Twenty-three mangoes, bags that hold four.' },
      { id: 'mango-puzzle', stage: 'discover', type: 'multipleChoice', question: 'Efe has 23 mangoes and sells them in bags of 4. A calculator says 23 ÷ 4 is 5.75. What does Efe actually need to know?', options: [{ id: 'six', text: 'That there are 6 full bags' }, { id: 'point', text: 'That there are 5.75 bags' }, { id: 'five', text: 'That there are 5 full bags, and 3 mangoes left over' }], answer: 'five', explanation: 'Five bags use 20 mangoes, and 3 remain. The calculator was not wrong, but it answered a different question. Part of programming is choosing the sum that fits the problem.', hints: ['How many mangoes do five bags use? How many do six bags use?'] },
      {
        id: 'signs', stage: 'understand', type: 'richText',
        body: 'Python’s signs differ a little from your maths book:\n\n- `+` and `-` work as usual\n- `*` multiplies, because `x` could be a name\n- `/` divides and always gives a decimal number: `8 / 2` is `4.0`\n- `//` divides and keeps only the whole part: `23 // 4` is `5`\n- `%` gives what is left over: `23 % 4` is `3`\n- `**` raises to a power: `5 ** 2` is `25`\n\nThe `%` sign has nothing to do with percentages here. Programmers call it **modulo**. Read it as “the remainder after sharing”.',
      },
      {
        id: 'order-of-sums', stage: 'understand', type: 'richText',
        body: 'Python multiplies and divides before it adds and subtracts, just as you do in class. So `2 + 3 * 4` is `14`. If you want the adding first, use brackets: `(2 + 3) * 4` is `20`.\n\nWhen money is involved, extra brackets are cheap and mistakes are not. Decimals can also come out long, such as `6.666666666666667`. The `round` tool tidies them: `round(20 / 3, 2)` keeps two decimal places and gives `6.67`.',
      },
      { id: 'which-sign', stage: 'experiment', type: 'matching', prompt: 'Which calculation answers each question?', pairs: [{ left: '50 pupils, 14 seats in a bus: how many full buses?', right: '50 // 14' }, { left: '50 pupils, 14 seats in a bus: how many pupils are left waiting?', right: '50 % 14' }, { left: '14 passengers pay 50 each: how much money?', right: '14 * 50' }, { left: '50 litres shared exactly between 14 drums: how much in each?', right: '50 / 14' }], explanation: 'Three full buses carry 42, so 8 are left waiting. Water can be split into fractions, so ordinary division suits it. Buses and pupils cannot.', hints: ['Can the thing be cut into pieces, or must it stay whole?', 'One question is about what remains.'] },
      {
        id: 'danfo', stage: 'experiment', type: 'python', title: 'A danfo’s day',
        instructions: 'A danfo carries `14` passengers on each trip and makes `9` trips. Everybody pays `300` naira. Fuel for the day costs `16000`.\n\nThe starter gets `profit` wrong, because it takes fuel off for every passenger.\n\n1. Fix the sum so that fuel is taken off **once**, from the whole day’s fares.\n2. Add a variable `per_trip`: the profit divided by the number of trips, rounded to 2 decimal places.\n3. Print both.',
        starterCode: `passengers = 14
trips = 9
fare = 300
fuel = 16000

profit = passengers * trips * (fare - fuel)
print("Profit:", profit)
`,
        solution: `passengers = 14
trips = 9
fare = 300
fuel = 16000

profit = passengers * trips * fare - fuel
per_trip = round(profit / trips, 2)
print("Profit:", profit)
print("Per trip:", per_trip)
`,
        tests: [
          { kind: 'expression', expression: 'profit == 21800', equals: 'True', label: 'Fuel is taken off once' },
          { kind: 'expression', expression: 'per_trip == 2422.22', equals: 'True', label: 'per_trip is the rounded profit for one trip' },
          { kind: 'output', contains: ['21800', '2422.22'], label: 'Both answers are printed' },
        ],
        explanation: 'The program ran without any error message and still gave a loss of nearly two million naira. Python checks that a sum can be done, not that it is the right sum. Asking “is this answer sensible?” is your job.',
        hints: ['Which part do the brackets force Python to do first? Should that come first?', 'round takes two things: a number, and how many decimal places to keep.'],
      },
      {
        id: 'your-sharing', stage: 'create', type: 'python', title: 'Your own packing problem',
        instructions: 'Invent something that is packed in groups: eggs in crates, books in cartons, dancers in rows.\n\n1. Set `items` and `group` to whole numbers of your own.\n2. Work out `full`, the number of full groups, and `extra`, how many are left over.\n3. Print a sentence that a customer would understand, not just two bare numbers.\n\nPick numbers that do **not** divide evenly, so that the remainder is worth printing.',
        starterCode: `items = 100
group = 30
full = items / group
`,
        solution: `items = 100
group = 30
full = items // group
extra = items % group
print(f"{items} eggs fill {full} crates, with {extra} eggs left over.")
`,
        tests: [
          { kind: 'expression', expression: 'full == items // group', equals: 'True', label: 'full counts only complete groups' },
          { kind: 'expression', expression: 'extra == items - full * group', equals: 'True', label: 'extra is what remains' },
          { kind: 'expression', expression: 'extra > 0', equals: 'True', label: 'The numbers do not divide evenly' },
          { kind: 'source', pattern: '^\\s*print\\(.*(full|extra)', label: 'The answer is printed' },
        ],
        explanation: 'You can check your own work: full groups times the group size, plus the extra, must come back to the number you started with.',
        hints: ['One sign gives whole groups, and a different one gives leftovers.', 'If full has a decimal point in it, you have used the wrong kind of division.'],
      },
      { id: 'sensible', stage: 'reflect', type: 'reflection', question: 'The danfo program ran without errors but gave a wrong answer. How could the driver notice, without knowing any Python?', starters: ['The driver could compare…'], minWords: 10 },
      { id: 'kitchen-sums', stage: 'reflect', type: 'parentDiscussion', question: 'When did you last have to share something that would not divide evenly, and what did you do with the remainder?', tip: 'Meat in a pot of soup is a classic // and % problem.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What is 17 % 5?', options: [{ id: 'a', text: '3' }, { id: 'b', text: '2' }, { id: 'c', text: '3.4' }, { id: 'd', text: '0.85' }], answer: 'b', explanation: 'Three fives make 15, and 17 is 2 more than that. The 3 would be 17 // 5, and 3.4 is 17 / 5.', hints: ['Take away as many fives as you can.'] },
      { id: 'q2', type: 'multipleChoice', question: 'Two adults and three children each pay 200 for a museum. Which line gives the right total?', options: [{ id: 'a', text: '2 + 3 * 200' }, { id: 'b', text: '2 * 200 + 3' }, { id: 'c', text: '(2 + 3) * 200' }], answer: 'c', explanation: 'The brackets make Python count the five people first, giving 1000. Without them it would multiply only the 3, and add 2 naira.', hints: ['Work out each one as Python would, multiplying first.'] },
      { id: 'q3', type: 'trueFalse', statement: 'In Python, 10 / 5 gives 2.0 rather than 2.', answer: true, explanation: 'A single slash always produces a decimal number, even when the answer is whole. Use // if you want 2.', hints: ['Remember what happened to 8 / 2.'] },
      { id: 'q4', type: 'multipleChoice', question: 'Minutes have to be shown as hours and minutes. A film lasts 135 minutes. Which pair of sums gives 2 and 15?', options: [{ id: 'a', text: '135 // 60 and 135 % 60' }, { id: 'b', text: '135 / 60 and 135 - 60' }, { id: 'c', text: '135 % 60 and 135 // 60' }, { id: 'd', text: '135 * 60 and 135 % 60' }], answer: 'a', explanation: 'Whole hours come from //, and leftover minutes come from %. The third choice has the right sums in the wrong order: it gives 15 and 2.', hints: ['Which sum counts full groups of 60? The order of the answers matters.'] },
    ],
    parentQuestion: 'If 23 mangoes go into bags of 4, which two questions can Python answer about them?',
  },
];
