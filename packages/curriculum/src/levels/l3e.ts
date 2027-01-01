import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 71,
    description: 'Look inside a picture, find nothing but numbers, and write the code that compares two of them.',
    objectives: ['Describe a digital image as a grid of numbers', 'Measure how alike two small pictures are', 'Explain why a moved or dark picture can confuse a system'],
    skills: ['ai-literacy', 'python', 'data'],
    blocks: [
      { id: 'zoom', stage: 'discover', type: 'richText', body: 'Open any photo on a phone and keep zooming in. A cheek turns into patches, then into flat little squares. Each square has one colour, and nothing is hidden inside it.\n\nThose squares are called **pixels**. The phone does not store a face, a goat or a sunset. It stores a long row of numbers that says how bright each square should be.\n\nHere is a tiny picture, five squares by five. `1` means painted and `0` means blank. Read it from top to bottom: `01110`, `00100`, `00100`, `00100`, `00100`.' },
      { id: 'read-grid', stage: 'discover', type: 'multipleChoice', question: 'Write those five rows under each other on paper and shade the 1s. Which letter appears?', options: [{ id: 'l', text: 'L' }, { id: 't', text: 'T' }, { id: 'h', text: 'H' }, { id: 'o', text: 'O' }], answer: 't', explanation: 'There is a bar across the top and a stem down the middle. You needed to see the whole shape. A computer starts from the separate numbers and has to work its way up to the shape.', hints: ['Only the top row has three shaded squares. What do the rows below it make?'] },
      {
        id: 'numbers', stage: 'understand', type: 'richText',
        body: 'Real photos use more than 0 and 1. A common system gives each pixel a brightness from `0`, which is black, to `255`, the brightest. A colour pixel has three such numbers, for red, green and blue.\n\nSo recognising a goat means this: take many thousands of numbers, and work out a score for *goat*. Nobody can write that rule by hand. Instead, a system is trained on a large number of labelled pictures. Many such systems first pick up simple patterns, such as edges and corners, and then combine them into larger ones.\n\nIt matches patterns of numbers. It does not know that goats are warm, or that they eat homework.',
      },
      {
        id: 'paint-match', stage: 'experiment', type: 'simulation', title: 'Paint an H',
        instructions: 'The computer holds three stored pictures: **T**, **L** and **H**. Paint squares until it says that yours matches H.\n\nWatch the scores as you go. Before you start, what do you think a blank picture will score? This demonstration compares squares one by one. It is not a trained system.',
        setup: { simulation: 'image-recognition', config: { target: 'H', minConfidence: 0.88, templates: [
          { name: 'T', grid: ['#####', '..#..', '..#..', '..#..', '..#..'] },
          { name: 'L', grid: ['#....', '#....', '#....', '#....', '#####'] },
          { name: 'H', grid: ['#...#', '#...#', '#####', '#...#', '#...#'] },
        ] } },
        takeaway: 'An empty picture already scores well over half against some letters, because blank squares count as matches too. A score means nothing until you know how it was worked out.',
        hints: ['Two tall sides and a bar between them.', 'If T is winning, which of your squares belong to T and not to H?'],
      },
      {
        id: 'similarity', stage: 'experiment', type: 'python', title: 'Write the comparison yourself',
        instructions: 'You can read a string by index, exactly like a list. Here each picture is one long string of 0s and 1s.\n\nFinish `similarity(a, b)`, so that it returns the **share** of squares that are the same, from `0` to `1`.',
        starterCode: `t_shape = "111010010"
l_shape = "100100111"
mystery = "111010000"

def similarity(a, b):
    same = 0

    return same

print("Like T:", similarity(mystery, t_shape))
print("Like L:", similarity(mystery, l_shape))
`,
        solution: `t_shape = "111010010"
l_shape = "100100111"
mystery = "111010000"

def similarity(a, b):
    same = 0
    for i in range(len(a)):
        if a[i] == b[i]:
            same = same + 1
    return same / len(a)

print("Like T:", similarity(mystery, t_shape))
print("Like L:", similarity(mystery, l_shape))
`,
        tests: [
          { kind: 'expression', expression: "similarity('1010', '1010') == 1", equals: 'True', label: 'Identical pictures score 1' },
          { kind: 'expression', expression: "similarity('1111', '0000') == 0", equals: 'True', label: 'Opposite pictures score 0' },
          { kind: 'expression', expression: 'round(similarity(mystery, t_shape), 2) == 0.89', equals: 'True', label: 'The mystery is 89% like T' },
        ],
        explanation: 'You have written the same test as the painting activity, on a three-by-three grid. The mystery is a T with one square missing, and it still matches T far better than L.',
        hints: ['You have compared two lists position by position before, when you marked the mangoes.', 'A count is not yet a share. What is left to do before you return it?'],
      },
      {
        id: 'moved', stage: 'create', type: 'python', title: 'Break it on purpose',
        instructions: 'Each string is a three-by-three picture with its rows joined. `line` is a vertical line on the **left**.\n\n1. Make `moved`: the same line, one column further right. It is still 9 characters long.\n2. Set `score` to the similarity between `line` and `moved`, and print it.\n3. Write a comment saying whether *you* would call these the same shape.',
        starterCode: `line = "100100100"

def similarity(a, b):
    same = 0
    for i in range(len(a)):
        if a[i] == b[i]:
            same = same + 1
    return same / len(a)

`,
        solution: `line = "100100100"

def similarity(a, b):
    same = 0
    for i in range(len(a)):
        if a[i] == b[i]:
            same = same + 1
    return same / len(a)

moved = "010010010"
score = similarity(line, moved)
print("Score:", score)
# I would call both of them a straight line, but the score is low.
`,
        tests: [
          { kind: 'expression', expression: 'moved', equals: "'010010010'", label: 'The line has moved one column to the right' },
          { kind: 'expression', expression: 'round(score, 2) == 0.33', equals: 'True', label: 'score holds the similarity' },
          { kind: 'source', pattern: '#\\s*\\w+(\\W+\\w+){3}', label: 'A comment gives your opinion' },
        ],
        explanation: 'To you, nothing important changed. Square by square, most of the picture is different. Good image systems are trained on examples that are shifted, tilted, dark and blurred, so that they learn to cope with such changes. They can still be caught out.',
        hints: ['Write line as three rows of three. Move the 1 in each row, then join the rows again.'],
      },
      { id: 'photo-trouble', stage: 'reflect', type: 'reflection', question: 'A system learned to recognise cassava leaves from bright photos taken at noon. In what other conditions would you test it, and why?', starters: ['I would test it when…'], minWords: 12 },
      { id: 'photo-talk', stage: 'reflect', type: 'parentDiscussion', question: 'Where might a camera that recognises things be helpful, and where would it make you uncomfortable?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What does a computer receive when it is given a photo of a drum?', options: [{ id: 'a', text: 'The idea of a drum' }, { id: 'b', text: 'The word “drum”' }, { id: 'c', text: 'The sound of a drum' }, { id: 'd', text: 'A grid of numbers for brightness and colour' }], answer: 'd', explanation: 'Everything else has to be worked out from those numbers. The word “drum” would be the output, not the input.', hints: ['What did you find when you zoomed all the way in?'] },
      { id: 'q2', type: 'trueFalse', statement: 'In the square-by-square comparison, a blank picture scores 0 against every letter.', answer: false, explanation: 'Blank squares in both pictures count as matches. T has 16 blank squares out of 25, so an empty picture already scores 64%.', hints: ['Does the count include squares that are empty in both?'] },
      { id: 'q3', type: 'multipleChoice', question: 'Every cow in a system’s training photos stands on grass. It is shown a cow on a beach and fails. What is the likeliest reason?', options: [{ id: 'a', text: 'Cows cannot be photographed on beaches' }, { id: 'b', text: 'It had come to rely on the grass as part of the pattern for “cow”' }, { id: 'c', text: 'The system dislikes the sea' }], answer: 'b', explanation: 'Grass appeared whenever the label was cow, so it helped the score during training. The numbers never told the system which part of the picture was the animal.', hints: ['What else, besides a cow, was in every picture?'] },
      { id: 'q4', type: 'multipleChoice', question: 'Pictures a = "1100" and b = "1000" are compared. What share of the squares match?', options: [{ id: 'a', text: '0.75' }, { id: 'b', text: '0.25' }, { id: 'c', text: '0.5' }], answer: 'a', explanation: 'Positions 0, 2 and 3 agree, and position 1 does not. Three out of four is 0.75.', hints: ['Go through the four positions, one by one.'] },
    ],
    parentQuestion: 'What does a computer actually receive when it is given a photograph?',
  },
  {
    number: 72,
    description: 'Build a tiny next-word predictor by counting, and use it to understand what large language models do and do not do.',
    objectives: ['Explain that a language model predicts likely next pieces of text', 'Count which words follow a given word', 'Explain why fluent text can still be false'],
    skills: ['ai-literacy', 'python', 'critical-thinking'],
    blocks: [
      { id: 'finish-it', stage: 'discover', type: 'multipleChoice', question: 'Finish the sentence: “Before it rained, she ran to bring in the ___.” Most people give the same answer within a second. How did you do it?', options: [{ id: 'rule', text: 'You used a grammar rule that allows only one word' }, { id: 'heard', text: 'You have met many sentences like it, so some endings seem far more likely than others' }, { id: 'luck', text: 'Pure luck' }], answer: 'heard', explanation: '“Washing” or “clothes” comes to mind first. “Piano” is correct grammar, but unlikely. You also picture the rain and the wet clothes. A program that only counts words has no such picture, as you are about to see.', hints: ['Would “elephant” break any grammar rule? Why did you not choose it?'] },
      {
        id: 'what-llm', stage: 'understand', type: 'richText',
        body: 'A **language model** is a system trained to predict which piece of text is likely to come next. To write a paragraph, it predicts a piece, adds it to the text, and predicts again.\n\nA *large* language model is trained on an enormous amount of text and can have billions of adjustable numbers. Its pieces are called **tokens**: often a whole word, sometimes only part of one. It takes account of much more than the last word. It can use whole pages that came before.\n\nYour version today will look back at just **one** word, and it will learn from a single silly sentence. The question it answers is the same: what probably comes next?',
      },
      { id: 'three-tools', stage: 'understand', type: 'matching', prompt: 'Three tools, three ways of working. Match each to what it does.', pairs: [{ left: 'Search engine', right: 'Finds existing pages that match your words' }, { left: 'Language model', right: 'Produces new text, one likely piece at a time' }, { left: 'Your quiz program', right: 'Compares a reply with a stored answer' }], explanation: 'Some products join the first two: they search, then have a language model write a summary. The writing step still works by prediction, so the sources are worth opening.', hints: ['Which one points you to something a person has already published?'] },
      {
        id: 'followers', stage: 'experiment', type: 'python', title: 'Who follows “the”?',
        instructions: '`.split()` cuts a string at its spaces and gives you a list of words.\n\nCollect every word that comes straight after `"the"`. Go through the positions, and when `words[i]` is `"the"`, append the **next** word to `followers`. Then print the list.\n\nThe loop stops one short of the end, because the last word has nothing after it.',
        starterCode: `text = "the goat ate the yam then the goat ate the rope so the goat slept"
words = text.split()
followers = []

for i in range(len(words) - 1):
    print(words[i])

`,
        solution: `text = "the goat ate the yam then the goat ate the rope so the goat slept"
words = text.split()
followers = []

for i in range(len(words) - 1):
    if words[i] == "the":
        followers.append(words[i + 1])

print(followers)
print("goat:", followers.count("goat"))
`,
        tests: [
          { kind: 'expression', expression: 'followers', equals: "['goat', 'yam', 'goat', 'rope', 'goat']", label: 'Every follower of “the” is collected, in order' },
          { kind: 'output', contains: ["'yam'"], label: 'The list is printed' },
        ],
        explanation: 'That list is everything the program “knows” about the word “the”. Goat came up three times out of five, so this tiny model would give goat a 60% chance.',
        hints: ['If this word is at position i, where is its neighbour on the right?', 'Print the list after the loop, not inside it.'],
      },
      {
        id: 'babble', stage: 'create', type: 'python', title: 'Make it write',
        instructions: 'The function `next_word` returns the most common follower of a word. Use it to generate text.\n\n1. Start with `word = "the"` and `output = ["the"]`.\n2. **Six** times: replace `word` with `next_word(word)`, then append it to `output`.\n3. Print the result with `print(" ".join(output))`, which joins a list into one string.\n\nAfter the checks pass, change `text` to sentences of your own and see what comes out.',
        starterCode: `text = "the goat ate the yam then the goat ate the rope so the goat slept"
words = text.split()

def next_word(word):
    followers = []
    for i in range(len(words) - 1):
        if words[i] == word:
            followers.append(words[i + 1])
    best = "the"
    for f in followers:
        if followers.count(f) > followers.count(best):
            best = f
    return best

word = "the"
output = ["the"]

`,
        solution: `text = "the goat ate the yam then the goat ate the rope so the goat slept"
words = text.split()

def next_word(word):
    followers = []
    for i in range(len(words) - 1):
        if words[i] == word:
            followers.append(words[i + 1])
    best = "the"
    for f in followers:
        if followers.count(f) > followers.count(best):
            best = f
    return best

word = "the"
output = ["the"]
for n in range(6):
    word = next_word(word)
    output.append(word)
print(" ".join(output))
`,
        tests: [
          { kind: 'expression', expression: 'output', equals: "['the', 'goat', 'ate', 'the', 'goat', 'ate', 'the']", label: 'Six words were generated after the first' },
          { kind: 'output', contains: ['the goat ate the goat ate the'], label: 'The text is printed as a sentence' },
          { kind: 'source', pattern: '^(for|while)\\b[\\s\\S]*next_word\\(', label: 'A loop calls next_word' },
        ],
        explanation: '“The goat ate the goat” never appears in the training sentence. Each step was likely, yet the whole is nonsense, and false. Your model also went round in a circle, because it always took the top choice. Large models usually add some randomness, which is one reason why the same prompt can give different answers.',
        hints: ['Two things happen on every trip: predict, then append.', 'The word you have just predicted becomes the starting point for the next trip.'],
      },
      { id: 'fluent-false', stage: 'create', type: 'richText', body: 'Your goat sentence shows something that is true of the giants too. The process aims for text that is **likely**, and likely is not the same as true.\n\nLarge models are far better at this than your counter. Their text often is correct, because true statements are common in what they were trained on. But when they produce a wrong date or a book that does not exist, it comes out in the same smooth style. Smoothness is not evidence. For anything that matters, check a source.' },
      { id: 'explain-it', stage: 'reflect', type: 'reflection', question: 'A younger cousin says, “The chatbot knows everything, because it always answers.” What would you say? Use your goat program in the explanation.', starters: ['It always answers because…'], minWords: 15 },
      { id: 'predict-me', stage: 'reflect', type: 'parentDiscussion', question: 'Take turns to start a sentence and stop before the last word. How often can the other person guess it, and which sentences are the hardest?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'What is a language model trained to do?', options: [{ id: 'a', text: 'Look up facts in a list that has been checked' }, { id: 'b', text: 'Understand sentences as people do' }, { id: 'c', text: 'Predict which piece of text is likely to come next' }, { id: 'd', text: 'Copy whole pages from websites' }], answer: 'c', explanation: 'Prediction is the basic training task. Some products connect a model to a search tool, but the sentences are still produced piece by piece.', hints: ['What question did your small program answer about the word “the”?'] },
      { id: 'q2', type: 'multipleChoice', question: 'In a training text, “rice” is followed by “and” 6 times, “is” 3 times and “farm” once. What chance would a counting model give to “is”?', options: [{ id: 'a', text: '30%' }, { id: 'b', text: '3%' }, { id: 'c', text: '60%' }], answer: 'a', explanation: 'There are 10 followers in all, and 3 of them are “is”. 3 out of 10 is 30%. The 60% belongs to “and”.', hints: ['How many followers are there altogether?'] },
      { id: 'q3', type: 'trueFalse', statement: 'If an answer from a language model is well written and sounds sure, it has been checked for truth.', answer: false, explanation: 'Style and truth come apart. The same process produces right and wrong statements, and both are fluent.', hints: ['Did the goat program check anything before it wrote?'] },
      { id: 'q4', type: 'multipleChoice', question: 'Your counter was trained only on recipes. Which sentence would it be worst at continuing?', options: [{ id: 'a', text: '“Add a pinch of…”' }, { id: 'b', text: '“The goalkeeper dived to his…”' }, { id: 'c', text: '“Stir until the sauce is…”' }], answer: 'b', explanation: 'A model can only pick up patterns that are in its training text. Recipes contain few goalkeepers, so it has almost nothing to count.', hints: ['Which words would hardly ever turn up in a cookery book?'] },
    ],
    parentQuestion: 'How does a language model choose its next word, and why can its answer sound right but be wrong?',
  },
  {
    number: 73,
    description: 'Plan your Level 3 project and build its core: a helper that finds notes and answers commands.',
    objectives: ['Plan an app from what its user needs', 'Look up information in matching lists with a function', 'Say honestly whether an app is AI or ordinary software'],
    skills: ['python', 'logic', 'creativity'], projectSlug: 'python-app',
    blocks: [
      {
        id: 'night-before', stage: 'discover', type: 'story', title: 'The night before the test',
        panels: [
          { text: 'Simi has a science test tomorrow. The light has gone. The notebook is at a friend’s house. The phone has 40% battery and no data.' },
          { speaker: 'Simi', text: 'I don’t need the whole internet. I need six definitions and someone to quiz me.' },
          { text: 'Big sister Yetunde, who writes Python, thinks for a moment.' },
          { speaker: 'Yetunde', text: 'Then let us write down what the app must do. After that, everything it will not do.' },
        ],
      },
      { id: 'must-do', stage: 'discover', type: 'dragDrop', prompt: 'Help them to plan. Which features belong in a small first version, and which should wait?', categories: [{ id: 'first', label: 'First version' }, { id: 'later', label: 'Later, or never' }], items: [{ id: 'a', text: 'Show the note for a topic', category: 'first' }, { id: 'b', text: 'Animated dancing textbook', category: 'later' }, { id: 'c', text: 'List the topics it has', category: 'first' }, { id: 'd', text: 'Say something helpful if the topic is unknown', category: 'first' }, { id: 'e', text: 'Collect the phone numbers of everyone in the class', category: 'later' }], explanation: 'Simi needs definitions tonight. A small version that works beats a grand one that does not. The phone numbers are of no use to a study app, so it has no business asking for them.', hints: ['Which ones would help Simi within the next hour?'] },
      {
        id: 'is-this-ai', stage: 'understand', type: 'richText',
        body: 'Your project is called a **Python Study Assistant**. The name sounds like AI, so let us be exact: **this app is ordinary software**.\n\nIt is made of lists, functions and `if` statements. You write every note and every reply. It learns nothing from its user, and it cannot answer a question that you did not prepare for. An AI assistant would contain a model trained on data.\n\nThat is no weakness. Your app works without the internet, never invents a fact that you did not put in, and can be explained line by line. When you show it to people, tell them what it is.',
      },
      {
        id: 'design', stage: 'understand', type: 'richText',
        body: 'The design has three layers, and you will build them in order:\n\n1. **Data**: `topics` and `notes`, two lists whose positions match.\n2. **Helpers**: functions that each do one job, such as `find_note(topic)`.\n3. **Conversation**: the part that reads what the user types and decides which helper to call.\n\nKeep `input` and `print` out of the helpers. A helper that takes a value and returns a value can be tested in one line. You will do the first two layers now, and the full conversation in the next lesson.',
      },
      {
        id: 'find-note', stage: 'experiment', type: 'python', title: 'The note finder',
        instructions: 'Finish `find_note(topic)`.\n\n- If the topic is in the list, return the matching note. Forgive capital letters and spaces at the ends.\n- If it is not there, return `No note on that yet.`\n\nUse the position `i` to go from a topic to its note. The `notes` list is spread over several lines only to make it easier to read on a small screen.',
        starterCode: `topics = ["evaporation", "fraction", "noun"]
notes = [
    "Liquid turning into gas, like a puddle drying.",
    "A part of a whole, such as 3/4.",
    "A word that names a person, place or thing.",
]

def find_note(topic):
    return notes[0]

print(find_note("noun"))
print(find_note("volcano"))
`,
        solution: `topics = ["evaporation", "fraction", "noun"]
notes = [
    "Liquid turning into gas, like a puddle drying.",
    "A part of a whole, such as 3/4.",
    "A word that names a person, place or thing.",
]

def find_note(topic):
    topic = topic.strip().lower()
    for i in range(len(topics)):
        if topics[i] == topic:
            return notes[i]
    return "No note on that yet."

print(find_note("noun"))
print(find_note("volcano"))
`,
        tests: [
          { kind: 'expression', expression: "find_note('fraction') == notes[1] and find_note('noun') == notes[2]", equals: 'True', label: 'Each topic finds its own note' },
          { kind: 'expression', expression: "find_note(' Noun ') == notes[2]", equals: 'True', label: 'Capitals and outer spaces are forgiven' },
          { kind: 'expression', expression: "find_note('volcano')", equals: "'No note on that yet.'", label: 'An unknown topic gets an honest reply' },
        ],
        explanation: 'The final return runs only if the loop finishes without finding a match. “No note on that yet” is a better answer than a wrong note, and better than a crash.',
        hints: ['Tidy the topic once, before the loop.', 'Where should the “not found” line go, so that every topic is checked first?'],
      },
      {
        id: 'reply', stage: 'create', type: 'python', title: 'The command reader',
        instructions: 'Write `reply(command)`, which returns a string. Choose your own style of speaking, but follow this plan:\n\n- `list` returns a string with **all** the topics in it. `", ".join(topics)` will help.\n- `help` returns a sentence that mentions both `list` and `help`.\n- Anything else is treated as a topic and handed to `find_note`.\n\nReplace the topics and notes with at least **three** of your own.',
        starterCode: `topics = ["noun"]
notes = ["A word that names a person, place or thing."]

def find_note(topic):
    topic = topic.strip().lower()
    for i in range(len(topics)):
        if topics[i] == topic:
            return notes[i]
    return "No note on that yet."

def reply(command):
    return "I do not know how to do that."

print(reply("help"))
`,
        solution: `topics = ["noun", "verb", "adjective"]
notes = [
    "A word that names a person, place or thing.",
    "A doing or being word.",
    "A word that describes a noun.",
]

def find_note(topic):
    topic = topic.strip().lower()
    for i in range(len(topics)):
        if topics[i] == topic:
            return notes[i]
    return "No note on that yet."

def reply(command):
    if command == "list":
        return "I have notes on: " + ", ".join(topics)
    elif command == "help":
        return "Type list to see the topics, help for this message, or the name of a topic."
    else:
        return find_note(command)

print(reply("help"))
print(reply("list"))
print(reply("verb"))
`,
        tests: [
          { kind: 'expression', expression: 'len(topics) >= 3 and len(topics) == len(notes)', equals: 'True', label: 'Three or more topics, each with a note' },
          { kind: 'expression', expression: "all(t in reply('list') for t in topics)", equals: 'True', label: 'list names every topic' },
          { kind: 'expression', expression: "'list' in reply('help').lower() and 'help' in reply('help').lower()", equals: 'True', label: 'help explains the commands' },
          { kind: 'expression', expression: 'all(reply(topics[i]) == notes[i] for i in range(len(topics)))', equals: 'True', label: 'Typing a topic gives its note' },
        ],
        explanation: 'reply decides, and find_note fetches. Since each does one job, you can improve one without touching the other. If a topic is not found, check that it is stored in small letters: the finder turns the user’s words into small letters before it compares.',
        hints: ['Three cases, with exactly one of them running. You know a structure for that.', 'The last case needs no new searching code. Return whatever find_note gives you.', 'Keep your topics in small letters, because find_note makes the user’s topic small.'],
      },
      { id: 'start-project', stage: 'create', type: 'projectTask', projectSlug: 'python-app', instructions: 'Move your work into the project workspace, where you will finish it over the next two lessons. Pick a subject you are studying at the moment, and check each note against your own book.', steps: ['Open the Python app project and give it a title', 'Copy in your topics, your notes and your two functions', 'Add two more topics, with notes in your own words', 'Run it, and print the reply to help, to list and to one topic'] },
      { id: 'honest-label', stage: 'reflect', type: 'reflection', question: 'Write the two sentences you would put on the first screen to tell users what your assistant is and what it cannot do.', starters: ['This app…', 'It cannot…'], minWords: 12 },
      { id: 'notes-talk', stage: 'reflect', type: 'parentDiscussion', question: 'Read three of my notes. Is each one correct, and would it make sense to somebody who missed the class?', tip: 'The app will repeat whatever it is given, so checking the notes is checking the app.' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'Which sentence describes your study assistant honestly?', options: [{ id: 'a', text: 'It is an AI that has studied science' }, { id: 'b', text: 'It is a program that looks up notes I wrote and follows my rules' }, { id: 'c', text: 'It understands questions, but only about school' }], answer: 'b', explanation: 'There is no model and no training. It compares strings and returns stored text. Calling it AI would give users a wrong idea of what it can do.', hints: ['Is any part of it learned from data?'] },
      { id: 'q2', type: 'trueFalse', statement: 'If you add a topic but forget its note, every pair that came before it still matches.', answer: true, explanation: 'Positions are counted from the front, so the earlier pairs are unharmed if the new topic went on the end. Asking for the new topic, though, would cause an IndexError.', hints: ['The topic was added at the end. Which positions changed?'] },
      { id: 'q3', type: 'multipleChoice', question: 'In find_note, someone puts return "No note on that yet." in an else inside the loop. What goes wrong?', options: [{ id: 'a', text: 'Nothing' }, { id: 'b', text: 'The loop never ends' }, { id: 'c', text: 'Every topic gets two replies' }, { id: 'd', text: 'Only the first topic can ever be found' }], answer: 'd', explanation: 'On the first trip, either the topic matches or the else returns. A return ends the function, so positions 1, 2 and beyond are never checked.', hints: ['What does return do to the rest of the loop?'] },
      { id: 'q4', type: 'ordering', prompt: 'Put the stages of building an app in a sensible order.', items: ['Find out what the user needs', 'Choose a small set of features', 'Write and test one function', 'Join the functions into a working app', 'Ask somebody else to try it'], explanation: 'Each stage feeds the next. Testing one function before joining them means that a fault has fewer places to hide.', hints: ['You cannot choose features for a user you know nothing about.'] },
    ],
    parentQuestion: 'Is your Python Study Assistant AI? How would you explain that to somebody?',
  },
  {
    number: 74,
    description: 'Join your functions into an app that keeps running, survives strange answers, and says goodbye properly.',
    objectives: ['Write a main loop that runs until the user quits', 'Guard against input that would crash the program', 'Test an app with a written list of cases'],
    skills: ['python', 'logic'], projectSlug: 'python-app',
    blocks: [
      { id: 'code-art', stage: 'discover', type: 'image', src: 'art:code-screen', alt: 'Lines of code on a screen', caption: 'It works when I use it. Will it work when you do?' },
      { id: 'crash-hunt', stage: 'discover', type: 'dragDrop', prompt: 'An app runs int(input("How many questions do you want? ")). Five testers type five different things. Which ones crash it?', categories: [{ id: 'ok', label: 'Works' }, { id: 'crash', label: 'Crashes' }], items: [{ id: 'a', text: '5', category: 'ok' }, { id: 'b', text: 'five', category: 'crash' }, { id: 'c', text: 'Nothing: they only press Enter', category: 'crash' }, { id: 'd', text: '5 please', category: 'crash' }, { id: 'e', text: '005', category: 'ok' }], explanation: 'int reads 005 as 5. It cannot read words, a mixture of digits and words, or an empty answer. None of those testers did anything foolish, so the program has to be ready for them.', hints: ['int can read a string made of digits. Which of these are only digits?'] },
      {
        id: 'guard', stage: 'understand', type: 'richText',
        body: 'You can check a string before you convert it. `.isdigit()` gives `True` when a string is made only of digits and is not empty:\n\n- `"12".isdigit()` is `True`\n- `"twelve".isdigit()` is `False`\n- `"".isdigit()` is `False`\n\nNow put it together with a loop. While the answer is not made of digits, explain the problem and ask again. This is called **validating** input. The message matters as much as the check: “Please type digits only, such as 5” helps people, and “Error” does not.',
      },
      {
        id: 'main-loop', stage: 'understand', type: 'richText',
        body: 'Most apps that wait for you have a **main loop** at their heart. Yours will follow this pattern:\n\n1. Ask for a command.\n2. If it is `quit`, leave the loop.\n3. Otherwise, work out a reply and print it.\n4. Go back to step 1.\n\nOne way to write it uses a variable, `running = True`, with `while running:`. When the user types `quit`, set `running = False`. The condition is checked at the top of the next trip, and the loop ends. Whatever comes after the loop, such as a goodbye, then runs once.',
      },
      {
        id: 'safe-number', stage: 'experiment', type: 'python', title: 'A question that cannot be broken',
        instructions: 'Improve this program so that it keeps asking until it gets a whole number in digits. Only then should it convert the answer and store it in `count`.\n\nPrint a helpful message after each unusable answer.',
        starterCode: `answer = input("How many questions? ")
count = int(answer)
print(f"Here come {count} questions.")
`,
        solution: `answer = input("How many questions? ")
while not answer.isdigit():
    print("Please type digits only, such as 5.")
    answer = input("How many questions? ")
count = int(answer)
print(f"Here come {count} questions.")
`,
        sampleInputs: ['five', '5'],
        tests: [
          { kind: 'expression', inputs: ['8'], expression: 'count', equals: '8', label: 'A good answer works first time' },
          { kind: 'expression', inputs: ['lots', '', '6'], expression: 'count', equals: '6', label: 'Words and empty answers are survived' },
        ],
        explanation: 'int is reached only when the string is known to be safe. The same shape guards any input: while the answer is unacceptable, explain and ask again.',
        hints: ['You need a loop that runs for as long as the answer is not digits.', 'The loop must ask again inside it. Otherwise answer never changes and it runs for ever.'],
      },
      {
        id: 'study-app', stage: 'create', type: 'python', title: 'The whole assistant',
        instructions: 'Add the conversation layer.\n\n1. Set `running = True` and `asked = 0` before the loop.\n2. Each time round, read a `command`.\n3. If it is `quit`, set `running` to `False`. Otherwise print `reply(command)` and add 1 to `asked`.\n4. After the loop, print a goodbye that says how many things were looked up.\n\nAccept `QUIT` and `Quit` as well.',
        starterCode: `topics = ["noun", "verb"]
notes = ["A word that names a person, place or thing.", "A doing or being word."]

def reply(command):
    command = command.strip().lower()
    if command == "list":
        return ", ".join(topics)
    for i in range(len(topics)):
        if topics[i] == command:
            return notes[i]
    return "No note on that yet. Type list to see my topics."

`,
        solution: `topics = ["noun", "verb"]
notes = ["A word that names a person, place or thing.", "A doing or being word."]

def reply(command):
    command = command.strip().lower()
    if command == "list":
        return ", ".join(topics)
    for i in range(len(topics)):
        if topics[i] == command:
            return notes[i]
    return "No note on that yet. Type list to see my topics."

running = True
asked = 0
print("I look up notes. Type a topic, list, or quit.")
while running:
    command = input("> ")
    if command.strip().lower() == "quit":
        running = False
    else:
        print(reply(command))
        asked = asked + 1
print(f"Goodbye. You looked up {asked} things.")
`,
        sampleInputs: ['list', 'verb', 'quit'],
        tests: [
          { kind: 'output', inputs: ['verb', 'quit'], contains: ['A doing or being word.'], label: 'It answers a topic' },
          { kind: 'expression', inputs: ['noun', 'dragon', 'list', 'quit'], expression: 'asked', equals: '3', label: 'It counts what was asked, without counting quit' },
          { kind: 'expression', inputs: ['QUIT'], expression: '(asked, running)', equals: '(0, False)', label: 'QUIT in capitals works' },
          { kind: 'source', pattern: '^\\s*while\\b', label: 'A while loop keeps the app alive' },
        ],
        explanation: 'This is a complete application: data, helpers, and a conversation that lasts as long as the user wants. The same pattern sits behind cash machines and phone menus.',
        hints: ['Get the loop and quit working first, with no replies. Then add the reply line.', 'Which branch should contain the line that adds to asked?'],
      },
      { id: 'finish-project', stage: 'create', type: 'projectTask', projectSlug: 'python-app', instructions: 'Build this into your project, using your own topics. Then test it like someone who wants to break it. Before each test, write down what should happen. Only then compare.', steps: ['Add the main loop and a goodbye message to your project', 'Add one more feature: a quiz question, a random study tip or a countdown', 'Test a known topic, an unknown topic, an empty answer and quit', 'Fix what you find, then run it once more from start to finish', 'Explain in 15 words or more what it does, and say that it follows written rules'] },
      { id: 'break-it', stage: 'reflect', type: 'reflection', question: 'Which test surprised you the most, and what did you change because of it?', starters: ['I expected… but…'], minWords: 10 },
      { id: 'watch-user', stage: 'reflect', type: 'parentDiscussion', question: 'Use my assistant for three minutes while I stay silent. What did you want to type that it could not handle?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'The main loop is while running:, but nothing in the program ever sets running to False. What will the user notice?', options: [{ id: 'a', text: 'The app will not start' }, { id: 'b', text: 'The app closes after one command' }, { id: 'c', text: 'The app keeps asking, whatever they type' }], answer: 'c', explanation: 'The condition stays True, so every trip is followed by another. Typing quit is treated like any other command.', hints: ['What has to happen for a while loop to end?'] },
      { id: 'q2', type: 'matching', prompt: 'What does .isdigit() give for each string?', pairs: [{ left: '"42"', right: 'True: only digits' }, { left: '"4.2"', right: 'False: a full stop is not a digit' }, { left: '""', right: 'False: there is nothing in it' }], explanation: 'Every character must be a digit, and there must be at least one. That suits whole numbers, but it turns away decimals and minus signs.', hints: ['Check each character, including punctuation.'] },
      { id: 'q3', type: 'multipleChoice', question: 'Before testing, why write down what you expect to happen?', options: [{ id: 'a', text: 'So that a wrong result stands out, instead of being accepted because it looks reasonable' }, { id: 'b', text: 'Because Python reads the list' }, { id: 'c', text: 'So that testing takes longer' }, { id: 'd', text: 'It is needed only for games' }], answer: 'a', explanation: 'It is easy to look at an output and decide that it is probably fine. A prediction made beforehand keeps you honest.', hints: ['Think about the average program that was wrong without saying so.'] },
      { id: 'q4', type: 'trueFalse', statement: 'If a user types something unexpected and your app crashes, the fault is the user’s.', answer: false, explanation: 'People make slips and read questions in different ways. Expecting that is part of building software.', hints: ['Who can change the program so that it copes?'] },
    ],
    parentQuestion: 'How does your app behave when somebody types something it did not expect?',
  },
  {
    number: 75,
    description: 'Show what you can do: read code, repair code, judge a learning system, and present your finished assistant.',
    objectives: ['Combine lists, loops, functions and decisions in one program', 'Judge a learning system’s results with care', 'Present a finished project clearly and honestly'],
    skills: ['python', 'critical-thinking', 'data'], projectSlug: 'python-app', durationMinutes: 25,
    blocks: [
      { id: 'brief', stage: 'discover', type: 'richText', body: 'Twenty-four lessons ago, one line of `print` was new. Today there are four stations, and no new Python at all.\n\n- **Station 1**: read a program without running it.\n- **Station 2**: repair a program that nobody tested.\n- **Station 3**: judge a system that learned from data.\n- **Station 4**: finish and present your study assistant.\n\nIf a station sticks, that is useful news. It tells you which earlier lesson to open again.' },
      { id: 'station-one', stage: 'discover', type: 'multipleChoice', question: 'Station 1. nums = [4, 9, 2, 7] and x = 0. The loop is for n in nums: and inside it, if n > x: has x = n indented below. What is x at the end?', options: [{ id: 'sum', text: '22' }, { id: 'last', text: '7' }, { id: 'max', text: '9' }, { id: 'zero', text: '0' }], answer: 'max', explanation: 'x is replaced only by something larger. It goes 0, 4, 9, and then neither 2 nor 7 beats 9. This is the champion pattern, finding the largest value.', hints: ['Keep a small table on paper: one row for each trip, with n and x.', 'Does x change when n is 2?'] },
      { id: 'three-families', stage: 'understand', type: 'richText', body: 'Three families of error are behind nearly every repair:\n\n- Python **cannot read** the code. Look for colons, brackets, quote marks and indents.\n- Python **stops halfway**. Look at types, misspelt names and list positions.\n- Python finishes, but the answer is **wrong**. Work one small case by hand and compare.\n\nThe third needs the most care, because nothing turns red. Station 2 belongs to that family. Before you change anything, work out by hand what the right answers are.' },
      { id: 'skill-map', stage: 'understand', type: 'matching', prompt: 'A new task arrives. Which tool would you reach for first?', pairs: [{ left: 'Keep asking until the answer makes sense', right: 'while' }, { left: 'Visit every mark in a register', right: 'for' }, { left: 'Use the same calculation in six places', right: 'def' }, { left: 'Choose between four messages', right: 'if / elif / else' }], explanation: 'Each tool answers a different need: repeat until, repeat for each, name and reuse, choose one. Most real programs use all four.', hints: ['Which one is about repeating with no known end?', 'Which one saves you from copying code?'] },
      {
        id: 'station-two', stage: 'experiment', type: 'python', title: 'Station 2: the report that lied',
        instructions: 'This function should take a list of marks and return how many are **passes**. A pass is `50` or more. It runs without any message, and it is wrong in **two** ways.\n\nWork out the right answer for the list by hand. Then find both faults.',
        starterCode: `def count_passes(marks):
    passes = 0
    for i in range(1, len(marks)):
        if marks[i] > 50:
            passes = passes + 1
    return passes

print(count_passes([72, 50, 38, 91]))
`,
        solution: `def count_passes(marks):
    passes = 0
    for i in range(len(marks)):
        if marks[i] >= 50:
            passes = passes + 1
    return passes

print(count_passes([72, 50, 38, 91]))
`,
        tests: [
          { kind: 'expression', expression: 'count_passes([72, 50, 38, 91])', equals: '3', label: 'Three of the four marks are passes' },
          { kind: 'expression', expression: 'count_passes([60])', equals: '1', label: 'The first mark is counted' },
          { kind: 'expression', expression: 'count_passes([49, 50, 51])', equals: '2', label: 'Exactly 50 is a pass' },
          { kind: 'expression', expression: 'count_passes([])', equals: '0', label: 'An empty list gives 0' },
        ],
        explanation: 'The loop began at index 1, so it ignored the first pupil. The comparison left out 50 itself. Together they gave 1 when the answer is 3, and a small list worked out by hand made that plain.',
        hints: ['Print the marks that the loop visits. Is anyone missing?', 'One mark in the list sits exactly on the edge. What happens to it?'],
      },
      {
        id: 'station-three', stage: 'experiment', type: 'python', title: 'Station 3: do not trust one number',
        instructions: 'A system looks at ten maize plants and says `"ok"` or `"sick"`. Its maker is proud of it: “80% accurate”. Look more closely.\n\n1. Set `accuracy` to the share of guesses that match the truth.\n2. Set `sick_total` to the number of plants that are really sick.\n3. Set `found` to the number of sick plants that the system also called sick.\n4. Print all three.',
        starterCode: `truth = ["ok", "ok", "sick", "ok", "ok", "ok", "sick", "ok", "ok", "ok"]
guess = ["ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok"]

right = 0
found = 0

`,
        solution: `truth = ["ok", "ok", "sick", "ok", "ok", "ok", "sick", "ok", "ok", "ok"]
guess = ["ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok"]

right = 0
found = 0
for i in range(len(truth)):
    if truth[i] == guess[i]:
        right = right + 1
    if truth[i] == "sick" and guess[i] == "sick":
        found = found + 1
accuracy = right / len(truth)
sick_total = truth.count("sick")
print("Accuracy:", accuracy)
print("Found", found, "of", sick_total, "sick plants")
`,
        tests: [
          { kind: 'expression', expression: 'accuracy == 0.8', equals: 'True', label: 'The accuracy is worked out' },
          { kind: 'expression', expression: '(found, sick_total)', equals: '(0, 2)', label: 'The sick plants are checked separately' },
          { kind: 'source', pattern: '^\\s*(for|while)\\b', label: 'A loop compares the lists' },
        ],
        explanation: 'The claim of 80% is true, and the system is useless. It says “ok” every time, and most plants are ok. It found none of the sick ones, which was the whole point. When one group is rare, always ask how the system does on that group.',
        hints: ['You have worked out accuracy before, with the mangoes.', 'For found, two things must both be true at the same position.'],
      },
      { id: 'station-four', stage: 'create', type: 'projectTask', projectSlug: 'python-app', instructions: 'Station 4. Bring your Python Study Assistant to a finish that you would be glad to show.\n\nIn the explanation box, say who the app is for, how it works and one thing that it cannot do. Be exact about the kind of program it is: **ordinary software that follows your rules, not AI**.', steps: ['Run the app with a friend’s eyes: is the first message clear?', 'Tidy the names, and remove leftover test prints', 'Add a comment at the top saying what the app does', 'Check every note once more against a book', 'Write your explanation, in 15 words or more', 'Run it one last time without errors, and save'] },
      { id: 'looking-back', stage: 'reflect', type: 'reflection', question: 'Which program from this level are you proudest of, and which idea would you most like to go back to? Say why.', starters: ['I am proud of…', 'I still find it hard to…'], minWords: 15 },
      { id: 'demo', stage: 'reflect', type: 'parentDiscussion', question: 'I will demonstrate my study assistant and explain one function line by line. What would you like it to do next?', tip: 'Ask “how does it know that?” The honest answer is that somebody typed it in.' },
    ],
    quiz: [
      { id: 'q1', type: 'dragDrop', prompt: 'Ordinary software, or a system that learned from data?', categories: [{ id: 'soft', label: 'Ordinary software' }, { id: 'learn', label: 'Learned from data' }], items: [{ id: 'a', text: 'Your study assistant', category: 'soft' }, { id: 'b', text: 'A leaf checker trained on labelled photos', category: 'learn' }, { id: 'c', text: 'The loop that found the best humidity limit from ten mornings', category: 'learn' }, { id: 'd', text: 'A program that adds up fares', category: 'soft' }], explanation: 'The humidity program is tiny, but its limit came from examples, so it learned in the machine-learning sense. Size is not what separates the two.', hints: ['For each one, ask where its rule or its numbers came from.'] },
      { id: 'q2', type: 'multipleChoice', question: 'total = 0. The loop is for p in [200, 300]: and its indented line is total = p. After the loop, print(total). What appears, and what was probably intended?', options: [{ id: 'a', text: '500 appears, as intended' }, { id: 'b', text: '300 appears, but 500 was intended' }, { id: 'c', text: '200 appears, but 300 was intended' }, { id: 'd', text: 'An error appears' }], answer: 'b', explanation: 'Each trip replaces total, so only the last price is left. To build a sum, the line must add p to the total so far.', hints: ['What is total after the first trip, and after the second?'] },
      { id: 'q3', type: 'multipleChoice', question: 'A crack detector says “no crack” for all 100 bridges. 3 of them really have cracks. Which statement is true?', options: [{ id: 'a', text: 'It is 97% accurate and it is safe to rely on' }, { id: 'b', text: 'It is 3% accurate' }, { id: 'c', text: 'It is 97% accurate, and it missed every cracked bridge' }], answer: 'c', explanation: 'It was right about 97 bridges. On the three that matter, it failed completely. One overall number can hide the most important failure.', hints: ['What did Station 3 teach you to ask?'] },
      { id: 'q4', type: 'trueFalse', statement: 'A program that uses variables and functions well, but learns nothing from data, can still be excellent software.', answer: true, explanation: 'Most of the software people depend on follows rules that were written by hand. Learning from data is one technique, to be used when rules are hard to write.', hints: ['Think of a calculator, a timer, or the app you have just finished.'] },
    ],
    parentQuestion: 'What does your Python Study Assistant do, and why is it ordinary software and not AI?',
  },
];
