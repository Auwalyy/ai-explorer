import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 66,
    description: 'Find out why a learning system must be tested on examples it has never met, and score one yourself.',
    objectives: ['Explain why training and testing data are kept apart', 'Choose varied training examples', 'Calculate accuracy with Python'],
    skills: ['data', 'ai-literacy', 'python'],
    blocks: [
      { id: 'exam-leak', stage: 'discover', type: 'multipleChoice', question: 'Mr Danjuma gives his class ten practice sums. The next day’s test has exactly the same ten sums, and everybody scores full marks. What has he found out?', options: [{ id: 'maths', text: 'That the whole class can now do this kind of sum' }, { id: 'remember', text: 'Only that they can repeat ten answers they have seen' }, { id: 'easy', text: 'That his sums are too easy' }], answer: 'remember', explanation: 'Some pupils may have learned the method and others may have memorised ten answers. This test cannot tell them apart. New sums of the same kind would.', hints: ['Could somebody score full marks without knowing how to do the sums?'] },
      {
        id: 'two-piles', stage: 'understand', type: 'richText',
        body: 'People who build learning systems face the same problem. So before any learning begins, they split their labelled examples into two piles:\n\n- **training data**, which the system learns from\n- **testing data**, which is locked away until the end\n\nAt the test, the system sees only the features. Its answers are compared with the labels that were held back. The share it gets right is its **accuracy**: 18 right out of 20 is 0.9, or 90%.\n\nIf test examples slip into the training pile, the score goes up and means less. Engineers call that a **data leak**.',
      },
      { id: 'memory-trap', stage: 'understand', type: 'richText', body: 'A system can also learn its training examples *too* closely. Picture a pupil who decides that every sum with a 7 in it has the answer 21, because that was true in the practice set.\n\nThis is called **overfitting**. The warning sign is a gap: excellent on the training pile, poor on the testing pile. Varied examples help to prevent it. If every mango in the training pile came from one tree, what would the system make of a mango from another?' },
      {
        id: 'mango-training', stage: 'experiment', type: 'simulation', title: 'Train a mango sorter',
        instructions: 'Choose up to **four** mangoes as training examples. The sorter labels each test mango by copying the label of the nearest example you chose.\n\nThe method is real but tiny, and it runs on this page with invented mangoes. First try choosing four that are nearly alike, and see how it scores.',
        setup: { simulation: 'training', config: {
          featureX: 'Softness', featureY: 'Yellowness', labels: ['Unripe', 'Ripe'], maxExamples: 4, targetAccuracy: 0.85,
          pool: [
            { name: 'Mango A', x: 1, y: 1, label: 0 }, { name: 'Mango B', x: 1.5, y: 2, label: 0 }, { name: 'Mango C', x: 2, y: 1, label: 0 },
            { name: 'Mango D', x: 2, y: 6, label: 0 }, { name: 'Mango E', x: 4.5, y: 3, label: 0 },
            { name: 'Mango F', x: 9, y: 9, label: 1 }, { name: 'Mango G', x: 9.5, y: 8, label: 1 }, { name: 'Mango H', x: 8, y: 9.5, label: 1 },
            { name: 'Mango I', x: 7.5, y: 4, label: 1 }, { name: 'Mango J', x: 5, y: 8, label: 1 },
          ],
          tests: [
            { name: 'Test 1', x: 1, y: 3, label: 0 }, { name: 'Test 2', x: 2.5, y: 8, label: 0 }, { name: 'Test 3', x: 5, y: 2.5, label: 0 },
            { name: 'Test 4', x: 9, y: 7, label: 1 }, { name: 'Test 5', x: 7.5, y: 2, label: 1 }, { name: 'Test 6', x: 5, y: 7, label: 1 }, { name: 'Test 7', x: 3.5, y: 4.5, label: 0 },
          ],
        } },
        takeaway: 'Examples from the awkward middle taught the sorter more than several perfect ones. It was judged only on mangoes it had never seen, so the score tells you something.',
        hints: ['Which mangoes are soft but not yellow, or yellow but still hard?', 'Two examples in almost the same place on the chart teach the sorter almost the same thing.'],
      },
      {
        id: 'accuracy', stage: 'experiment', type: 'python', title: 'Mark the test',
        instructions: 'Here are a sorter’s answers for eight mangoes, next to the true labels. Write the marking program.\n\n1. Go through the positions with a loop. Each time the two lists agree, add 1 to `right`.\n2. Set `accuracy` to the share that is right, as a decimal between 0 and 1.\n3. Print the accuracy.',
        starterCode: `guesses = ["ripe", "ripe", "unripe", "ripe", "unripe", "unripe", "ripe", "ripe"]
truth = ["ripe", "unripe", "unripe", "ripe", "unripe", "ripe", "ripe", "ripe"]
right = 0

`,
        solution: `guesses = ["ripe", "ripe", "unripe", "ripe", "unripe", "unripe", "ripe", "ripe"]
truth = ["ripe", "unripe", "unripe", "ripe", "unripe", "ripe", "ripe", "ripe"]
right = 0
for i in range(len(truth)):
    if guesses[i] == truth[i]:
        right = right + 1
accuracy = right / len(truth)
print("Accuracy:", accuracy)
`,
        tests: [
          { kind: 'expression', expression: 'right', equals: '6', label: 'The matches are counted' },
          { kind: 'expression', expression: 'accuracy == 0.75', equals: 'True', label: 'accuracy is the share that is right' },
          { kind: 'output', contains: ['0.75'], label: 'It is printed' },
        ],
        explanation: 'This is the same shape as your quiz program. Marking a pupil and marking a learning system are the same job: compare each answer with the truth, and count.',
        hints: ['Your quiz also used one i to look into two lists.', 'A share is the part divided by the whole. What is the whole here?'],
      },
      {
        id: 'split', stage: 'create', type: 'python', title: 'Split the piles, and spot the trap',
        instructions: 'A slice cuts a list: `data[:3]` is everything before index 3, and `data[3:]` is everything from index 3 onwards.\n\n1. Put the first **8** labels in `train` and the rest in `test`.\n2. Print how many `"ripe"` labels are in each pile, using `.count`.\n3. Look at the counts. Something is badly wrong with this split. Below your code, add a comment saying what it is.',
        starterCode: `data = ["unripe", "unripe", "unripe", "unripe", "unripe", "unripe", "unripe", "unripe", "ripe", "ripe", "ripe", "ripe"]
train = data
`,
        solution: `data = ["unripe", "unripe", "unripe", "unripe", "unripe", "unripe", "unripe", "unripe", "ripe", "ripe", "ripe", "ripe"]
train = data[:8]
test = data[8:]
print("Ripe in train:", train.count("ripe"))
print("Ripe in test:", test.count("ripe"))
# The training pile has no ripe mangoes, so ripe could never be learned.
`,
        tests: [
          { kind: 'expression', expression: '(len(train), len(test))', equals: '(8, 4)', label: 'The piles hold 8 and 4' },
          { kind: 'expression', expression: 'train + test == data', equals: 'True', label: 'No label is lost or used twice' },
          { kind: 'source', pattern: '\\.count\\(', label: 'The ripe labels are counted' },
          { kind: 'source', pattern: '#\\s*\\w+(\\W+\\w+){3}', label: 'A comment explains the trap' },
        ],
        explanation: 'The list was sorted, so the cut put every ripe mango in the testing pile. A system trained on the first pile would never have met the word ripe. That is why examples are usually shuffled before they are split.',
        hints: ['The same number appears in both slices, on different sides of the colon.', 'Read the two counts aloud. What has the training pile never seen?'],
      },
      { id: 'honest-score', stage: 'reflect', type: 'reflection', question: 'A company says its app is “99% accurate”. What two questions would you ask before believing that it will work for you?', starters: ['What was it tested on…', 'Were there examples like…'], minWords: 10 },
      { id: 'practice-talk', stage: 'reflect', type: 'parentDiscussion', question: 'How can you tell whether somebody has learned a skill or only memorised the answers?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'When should the testing data be used?', options: [{ id: 'a', text: 'During training, so the system learns faster' }, { id: 'b', text: 'Before anyone has collected labels' }, { id: 'c', text: 'After training, to check the system on examples it has not seen' }], answer: 'c', explanation: 'If the system learns from the test examples, the test can no longer show how it handles new ones.', hints: ['When does a fair teacher show the class the exam paper?'] },
      { id: 'q2', type: 'multipleChoice', question: 'A bird-call recogniser scores 99% on its training recordings and 54% on new ones. What is the likeliest explanation?', options: [{ id: 'a', text: 'It has overfitted: it fits its own recordings too closely' }, { id: 'b', text: 'It is ready to use, because 99% is excellent' }, { id: 'c', text: 'The birds changed their calls on purpose' }, { id: 'd', text: 'The new recordings must have been labelled wrongly' }], answer: 'a', explanation: 'The large gap is the sign. It may have picked up on background noise or other details that new recordings do not share. Wrong labels are possible, but would be a less common reason for so big a drop.', hints: ['Compare the two scores. What sort of pupil does that remind you of?'] },
      { id: 'q3', type: 'trueFalse', statement: 'A system that gets 45 out of 50 test examples right has an accuracy of 90%.', answer: true, explanation: '45 divided by 50 is 0.9, which is 90%.', hints: ['Divide the part by the whole.'] },
      { id: 'q4', type: 'dragDrop', prompt: 'Is each situation a fair test or an unfair one?', categories: [{ id: 'fair', label: 'Fair test' }, { id: 'unfair', label: 'Unfair test' }], items: [{ id: 'a', text: 'Testing on photos that were also in the training pile', category: 'unfair' }, { id: 'b', text: 'Shuffling the examples, then locking away a fifth of them', category: 'fair' }, { id: 'c', text: 'Removing the hard test examples, so the score looks better', category: 'unfair' }, { id: 'd', text: 'Testing on new photos from the places where it will be used', category: 'fair' }], explanation: 'A fair test uses unseen examples that resemble real use, and keeps the awkward ones in. Anything else makes the number look better without making the system better.', hints: ['Does the score tell you how it will do in real life?'] },
    ],
    parentQuestion: 'Why must a learning system be tested on examples it did not train on?',
  },
  {
    number: 67,
    description: 'See how a computer turns “these look alike” into a distance it can measure, and when a pattern is only chance.',
    objectives: ['Continue patterns by finding the rule', 'Explain similarity as a small distance between numbers', 'Recognise that some patterns are coincidences'],
    skills: ['ai-literacy', 'data', 'python'],
    blocks: [
      { id: 'adire-cloth', stage: 'discover', type: 'image', src: 'art:pattern-cloth', alt: 'Indigo cloth with a repeating design', caption: 'You see the repeat at once. What would a computer see?' },
      { id: 'cloth-question', stage: 'discover', type: 'richText', body: 'Hold two pieces of patterned cloth side by side and you can tell in a moment whether they came from the same dyer. Now try to explain **how** you knew, to somebody who has never seen cloth.\n\nIt is oddly difficult. People recognise patterns without noticing that they are doing it. A computer gets no such gift. Everything has to become numbers first, and “alike” has to become a calculation.' },
      {
        id: 'pattern-sim', stage: 'discover', type: 'simulation', title: 'Find the rule',
        instructions: 'Four sequences, four different kinds of rule. Before you choose, say the rule in words. If you cannot say it, you are guessing.\n\nThe last one is a record of whether a street’s lights were on, hour by hour.',
        setup: { simulation: 'pattern', config: { sequences: [
          { items: ['3', '6', '12', '24'], options: ['30', '36', '48'], answer: '48', rule: 'Each number is double the one before.' },
          { items: ['50', '47', '44', '41'], options: ['38', '39', '40'], answer: '38', rule: 'Each number is 3 less than the one before.' },
          { items: ['1', '4', '9', '16'], options: ['20', '23', '25'], answer: '25', rule: 'Square numbers: 1 × 1, 2 × 2, 3 × 3, 4 × 4, 5 × 5. The gaps grow by 2 each time.' },
          { items: ['on', 'on', 'off', 'on', 'on', 'off', 'on'], options: ['on', 'off'], answer: 'on', rule: 'A group of three repeats: on, on, off.' },
        ] } },
        takeaway: 'You compared neighbours, made up a rule and tested it against every item. Learning systems also search for regularities that fit their examples, but by calculation, often over thousands of numbers at once.',
        hints: ['Write down the gap between each pair of neighbours. Is the gap steady, or is it growing?', 'For the last one, look for a small group that repeats.'],
      },
      {
        id: 'distance', stage: 'understand', type: 'richText',
        body: 'So how does a machine decide that a *new* thing is like an old one? One simple way is to measure **distance**.\n\nSay one groundnut pod is 30 mm long and another is 33 mm. The distance between them is 3. A 58 mm pod is 25 further on. Small distance, strong likeness.\n\nPython’s `abs` removes a minus sign, so `abs(30 - 33)` is `3` whichever way round you subtract. With several features, a system combines the distances. Image, voice and text systems turn their input into long lists of numbers and compare those.',
      },
      {
        id: 'closest', stage: 'experiment', type: 'python', title: 'Which drum is it?',
        instructions: 'A microphone measures how many times a second each drum skin vibrates. Three drums are known. A mystery sound comes in at `205`.\n\nThe loop should find the drum with the **smallest** distance from the mystery. At the moment it forgets to compare, so the last drum always wins. Add the missing check.',
        starterCode: `names = ["big drum", "talking drum", "small drum"]
pitches = [90, 210, 320]
mystery = 205

best = "none"
best_gap = 9999
for i in range(len(names)):
    gap = abs(pitches[i] - mystery)
    print(names[i], "is", gap, "away")
    best = names[i]
    best_gap = gap

print("Closest match:", best)
`,
        solution: `names = ["big drum", "talking drum", "small drum"]
pitches = [90, 210, 320]
mystery = 205

best = "none"
best_gap = 9999
for i in range(len(names)):
    gap = abs(pitches[i] - mystery)
    print(names[i], "is", gap, "away")
    if gap < best_gap:
        best = names[i]
        best_gap = gap

print("Closest match:", best)
`,
        tests: [
          { kind: 'expression', expression: 'best', equals: "'talking drum'", label: 'The closest drum is chosen' },
          { kind: 'expression', expression: 'best_gap', equals: '5', label: 'The smallest distance is remembered' },
          { kind: 'source', pattern: '^\\s*if\\b.*(<|>)', label: 'The program compares distances' },
        ],
        explanation: 'best_gap starts absurdly large, so that the first drum always beats it. After that, a drum replaces the champion only by being closer. Notice, too, that the program always names a drum, even if the mystery was a car horn.',
        hints: ['When should the champion be replaced? Say it as a sentence that begins with “if”.', 'Two lines depend on that check, so both need to be indented.'],
      },
      { id: 'coincidence', stage: 'create', type: 'multipleChoice', question: 'On the last three days that Uche wore green socks, his team won. He writes a program that predicts a win whenever the socks are green. What is the best criticism?', options: [{ id: 'more', text: 'He should add other colours of sock' }, { id: 'three', text: 'Three matches are too few, and nothing suggests that socks affect the score' }, { id: 'code', text: 'Python cannot store colours' }, { id: 'sure', text: 'None. Three out of three is a perfect record' }], answer: 'three', explanation: 'In a small set of data you can nearly always find something that fits by chance. A pattern earns trust by holding up on many new examples, and by making sense.', hints: ['How surprising would three wins in a row be for an ordinary team?'] },
      {
        id: 'own-matcher', stage: 'create', type: 'python', title: 'A matcher of your own',
        instructions: 'Use the same idea for something you choose: fish by length, songs by speed, villages by number of wells.\n\n1. Fill `names` with at least **three** names, and `sizes` with one number for each.\n2. Write a function `closest(value)` that returns the **name** whose number is nearest.\n3. Print the result for two different values.',
        starterCode: `names = ["sardine", "tilapia"]
sizes = [15, 30]

def closest(value):
    return names[0]
`,
        solution: `names = ["sardine", "tilapia", "catfish"]
sizes = [15, 30, 70]

def closest(value):
    best = names[0]
    best_gap = abs(sizes[0] - value)
    for i in range(len(names)):
        gap = abs(sizes[i] - value)
        if gap < best_gap:
            best = names[i]
            best_gap = gap
    return best

print(closest(18))
print(closest(61))
`,
        tests: [
          { kind: 'expression', expression: 'len(names) >= 3 and len(names) == len(sizes)', equals: 'True', label: 'Three or more names, each with a number' },
          { kind: 'expression', expression: 'all(sizes[names.index(closest(s))] == s for s in sizes)', equals: 'True', label: 'Each known number finds its own name' },
          { kind: 'expression', expression: 'sizes[names.index(closest(max(sizes) + 50))] == max(sizes)', equals: 'True', label: 'A huge value finds the largest one' },
          { kind: 'source', pattern: 'closest\\([\\s\\S]*closest\\([\\s\\S]*closest\\(', label: 'The function is used twice' },
        ],
        explanation: 'This is a nearest-neighbour method, one of the oldest and simplest ways to recognise a pattern. Give it better examples and it makes better matches, with no change to the code.',
        hints: ['Almost everything you need is in the drum program. The value comes in as a parameter.', 'Be careful where return goes. If it sits inside the loop, the search stops after one trip.'],
      },
      { id: 'why-after', stage: 'reflect', type: 'reflection', question: 'The drum program will name a drum even when it hears a car horn. How could you change it so that it can answer “none of these”?', starters: ['If the distance is…'], minWords: 10 },
      { id: 'pattern-talk', stage: 'reflect', type: 'parentDiscussion', question: 'What is something many people believe causes good or bad luck? How could we test whether the pattern is real?', tip: 'Count the misses as well as the hits. People tend to remember only the hits.' },
    ],
    optional: ['own-matcher'],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'Known shoe lengths are 20, 25 and 30 cm. A new shoe is 26 cm. Which known shoe does a nearest-match program choose?', options: [{ id: 'a', text: '20 cm' }, { id: 'b', text: '25 cm' }, { id: 'c', text: '30 cm' }, { id: 'd', text: 'None of them, as no length is equal' }], answer: 'b', explanation: 'The distances are 6, 1 and 4. The smallest wins, even though nothing matches exactly.', hints: ['Work out all three distances.'] },
      { id: 'q2', type: 'trueFalse', statement: 'A program that always picks the nearest match can still be wrong about something it has never seen before.', answer: true, explanation: 'It can only choose among the examples it has. The nearest of several bad matches is still a bad match.', hints: ['What did the drum program do with the car horn?'] },
      { id: 'q3', type: 'multipleChoice', question: 'Why does the program use abs when it subtracts?', options: [{ id: 'a', text: 'To make the numbers larger' }, { id: 'b', text: 'To round the result' }, { id: 'c', text: 'So that “5 below” and “5 above” count as equally far' }], answer: 'c', explanation: 'Without abs, a pitch below the mystery gives a negative gap. Negative numbers are smaller than every positive one, so a distant drum could win by mistake.', hints: ['Compare 90 - 205 with 210 - 205.'] },
      { id: 'q4', type: 'dragDrop', prompt: 'Is each pattern likely to be useful, or likely to be chance?', categories: [{ id: 'useful', label: 'Likely useful' }, { id: 'chance', label: 'Likely chance' }], items: [{ id: 'a', text: 'For ten years, umbrella sales have risen in the rainy season', category: 'useful' }, { id: 'b', text: 'Twice, the lights went out just after the cat sneezed', category: 'chance' }, { id: 'c', text: 'Over hundreds of trips, journeys at 8 am take longer than at noon', category: 'useful' }, { id: 'd', text: 'The last four visitors all had names starting with A', category: 'chance' }], explanation: 'The useful ones rest on many observations and have a sensible reason behind them. The others rest on two or four events, with nothing to connect them.', hints: ['How many observations are there? Can you think of a reason for it?'] },
    ],
    parentQuestion: 'How can a computer measure whether two things are alike?',
  },
  {
    number: 68,
    description: 'Separate two kinds of question: “which kind is it?” and “how much will it be?” Build a small program for each.',
    objectives: ['Tell classification from predicting a number', 'Place a dividing line and accept some mistakes', 'Write one Python function for each kind of question'],
    skills: ['ai-literacy', 'data', 'python'],
    blocks: [
      {
        id: 'fish-farm', stage: 'discover', type: 'story', title: 'Two questions at the fish farm',
        panels: [
          { text: 'Every morning Ebiere walks round her uncle’s fish ponds near Yenagoa with a notebook.' },
          { speaker: 'Uncle Tonye', text: 'First question. Is this pond healthy, or does it need attention?' },
          { text: 'She looks at the water and writes: needs attention.' },
          { speaker: 'Uncle Tonye', text: 'Second question. How many kilos of feed will we use next week?' },
          { text: 'She turns back through the notebook, then writes: about 140.' },
        ],
      },
      { id: 'spot-difference', stage: 'discover', type: 'multipleChoice', question: 'How do Ebiere’s two answers differ?', options: [{ id: 'hard', text: 'One is difficult and the other is easy' }, { id: 'kind', text: 'One picks from a short list of groups, and the other is an amount that could be any number' }, { id: 'true', text: 'One is certain and the other is a guess' }], answer: 'kind', explanation: 'Healthy or needs attention: a choice between named groups. Feed in kilos: a number on a scale. Both are judgements, and either could turn out to be wrong.', hints: ['List every answer she could possibly have given to each question.'] },
      {
        id: 'two-kinds', stage: 'understand', type: 'richText',
        body: 'Machine learning makes the same distinction.\n\n- **Classification** puts something into a group: ripe or unripe, spam or not spam, one of ten digits.\n- **Regression** estimates a number: a price, a temperature, minutes until the bus arrives.\n\nBoth produce **predictions**. In everyday speech, predicting means talking about the future. Here it means giving an answer that has not been confirmed. A system that labels a photo from last year is still predicting.\n\nThe kind of question decides how you judge the answer. A class is right or wrong. A number can be close.',
      },
      { id: 'sort-questions', stage: 'understand', type: 'dragDrop', prompt: 'Classification or a number?', categories: [{ id: 'class', label: 'Which group?' }, { id: 'number', label: 'How much?' }], items: [{ id: 'a', text: 'Is this banknote torn or whole?', category: 'class' }, { id: 'b', text: 'How many passengers will board at Ojota?', category: 'number' }, { id: 'c', text: 'Which of four languages is this recording in?', category: 'class' }, { id: 'd', text: 'How long will this battery last?', category: 'number' }, { id: 'e', text: 'Will it rain tomorrow, yes or no?', category: 'class' }, { id: 'f', text: 'How many millimetres of rain will fall?', category: 'number' }], explanation: 'The two rain questions show that the topic does not decide it. The form of the answer does.', hints: ['Could the answer be 12.5? Or must it come from a list of names?'] },
      {
        id: 'bus-line', stage: 'experiment', type: 'simulation', title: 'Draw the line',
        instructions: 'These buses are either **express** or **local**. Move the line along the number of stops to separate them.\n\nTry for a perfect score first. After a few attempts, work out why you cannot get one.',
        setup: { simulation: 'classification', config: { feature: 'Number of stops', lowLabel: 'Express', highLabel: 'Local', min: 0, max: 24, unit: 'stops', targetAccuracy: 0.8, items: [
          { name: 'Dawn bus', value: 2, label: 'low' }, { name: 'Blue bus', value: 4, label: 'low' }, { name: 'Airport bus', value: 5, label: 'low' }, { name: 'Market-day bus', value: 11, label: 'low' },
          { name: 'School bus', value: 8, label: 'high' }, { name: 'Hill bus', value: 12, label: 'high' }, { name: 'Ring bus', value: 14, label: 'high' }, { name: 'Lagoon bus', value: 17, label: 'high' }, { name: 'Night bus', value: 19, label: 'high' }, { name: 'Old town bus', value: 21, label: 'high' },
        ] } },
        takeaway: 'An express bus with 11 stops and a local one with 8 overlap, so no single line can be perfect. Adding a second feature, such as journey time, might pull them apart. So might accepting a few mistakes.',
        hints: ['Start with the line halfway between the two groups.', 'Two buses sit on the “wrong” side of each other. Which one will you give up?'],
      },
      {
        id: 'both-functions', stage: 'experiment', type: 'python', title: 'One class, one number',
        instructions: 'Write both kinds of predictor for the fish farm.\n\n1. `classify(oxygen)` returns `"needs attention"` when the reading is **below** `5`, and `"healthy"` otherwise.\n2. `next_feed(past)` takes a list of weekly amounts and returns their average, as an estimate for next week.\n\nThe limit of 5 is only for this exercise.',
        starterCode: `def classify(oxygen):
    return "healthy"

def next_feed(past):
    return past[0]

print(classify(3.8))
print(next_feed([130, 140, 150]))
`,
        solution: `def classify(oxygen):
    if oxygen < 5:
        return "needs attention"
    return "healthy"

def next_feed(past):
    total = 0
    for amount in past:
        total = total + amount
    return total / len(past)

print(classify(3.8))
print(next_feed([130, 140, 150]))
`,
        tests: [
          { kind: 'expression', expression: 'classify(3.8)', equals: "'needs attention'", label: 'A low reading is noticed' },
          { kind: 'expression', expression: '(classify(5), classify(7.2))', equals: "('healthy', 'healthy')", label: 'Readings of 5 and above are healthy' },
          { kind: 'expression', expression: 'next_feed([130, 140, 150]) == 140 and next_feed([100, 200]) == 150', equals: 'True', label: 'next_feed gives the average' },
        ],
        explanation: 'The limit in classify was chosen by a person, so that function is a hand-written rule. next_feed takes its answer from past data. It is a very simple estimate, and a useful one to beat: if a complicated system cannot do better than an average, it is not worth its cost.',
        hints: ['Each function should hand back one value.', 'You have already built an average, in the lesson on fixing errors.'],
      },
      { id: 'how-wrong', stage: 'create', type: 'reflection', question: 'Invent a prediction that could help a clinic, a farm or a bus park. Say whether it is a class or a number, and what would happen if it were wrong.', starters: ['It would predict…', 'The answer is a…', 'If it were wrong…'], minWords: 20 },
      { id: 'two-mistakes', stage: 'reflect', type: 'trueFalse', statement: 'Calling a sick pond healthy and calling a healthy pond sick are equally serious mistakes.', answer: false, explanation: 'The first could cost a whole pond of fish. The second costs a short walk to check. Accuracy counts both as one mistake, so people also have to ask which mistakes matter most.', hints: ['What would Uncle Tonye lose in each case?'] },
      { id: 'predict-talk', stage: 'reflect', type: 'parentDiscussion', question: 'Before we next go out, let each of us predict two things: whether we will be late, and by how many minutes. Who was closer?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'Which of these is a regression question?', options: [{ id: 'a', text: 'Is this leaf from a mango tree or a neem tree?' }, { id: 'b', text: 'Is this message urgent?' }, { id: 'c', text: 'Which pupil drew this picture?' }, { id: 'd', text: 'How many bags will this field produce?' }], answer: 'd', explanation: 'A number of bags is an amount on a scale. The others pick from named groups, even if one of those groups is “not urgent”.', hints: ['Which answer could go up or down by a little?'] },
      { id: 'q2', type: 'trueFalse', statement: 'In machine learning, a prediction is always about something in the future.', answer: false, explanation: 'Naming the animal in an old photo also counts. The system is giving an answer that it has not been told.', hints: ['Think about sorting last year’s photos.'] },
      { id: 'q3', type: 'multipleChoice', question: 'The true waiting time was 20 minutes. App A predicted 22 and App B predicted 45. What is the fairest comparison?', options: [{ id: 'a', text: 'Both were wrong, so they are equally bad' }, { id: 'b', text: 'A was 2 minutes out and B was 25 minutes out, so A did better this time' }, { id: 'c', text: 'B is better, because nobody will be late' }], answer: 'b', explanation: 'With numbers, the size of the error matters. One journey is still too little evidence to say which app is better in general.', hints: ['How far was each one from the truth?'] },
      { id: 'q4', type: 'multipleChoice', question: 'Light and heavy yams overlap in length, so one dividing line always makes some mistakes. What is most likely to help?', options: [{ id: 'a', text: 'Measuring a second feature, such as how thick they are' }, { id: 'b', text: 'Moving the same line back and forth until it is perfect' }, { id: 'c', text: 'Hiding the yams that it gets wrong' }], answer: 'a', explanation: 'When groups overlap on one feature, no position of the line can separate them. More information might. Hiding the mistakes only improves the score on paper.', hints: ['Why could you not get a perfect score with the buses?'] },
    ],
    parentQuestion: 'What is the difference between predicting a group and predicting a number?',
  },
  {
    number: 69,
    description: 'Write a very small learner: a program that finds its own rule by trying many and keeping the one with the fewest mistakes.',
    objectives: ['Compare a hand-written rule with a learned one', 'Describe learning as reducing mistakes on examples', 'Run a loop that searches for the best rule'],
    skills: ['ai-literacy', 'python', 'data'],
    blocks: [
      { id: 'who-chose', stage: 'discover', type: 'richText', body: 'In the last lesson your pond checker used the limit 5. Who chose it? A person typed it in.\n\nNow think of a rain predictor. It reads the humidity, which is how damp the air is, from 0 to 100. Above some limit, it says “rain”. Should the limit be 50? 60? 73? You could argue about it all day.\n\nOr you could write down the humidity on many mornings, note whether it rained, and **let the program find the limit that fits best**. That change, from typing in the rule to finding it in examples, is the heart of machine learning.' },
      { id: 'rule-or-learned', stage: 'discover', type: 'dragDrop', prompt: 'Did a person write the rule, or was it found from examples?', categories: [{ id: 'hand', label: 'Hand-written rule' }, { id: 'learned', label: 'Found from examples' }], items: [{ id: 'a', text: 'A door that opens when a card number is on a list', category: 'hand' }, { id: 'b', text: 'A filter adjusted by thousands of emails that people marked as spam', category: 'learned' }, { id: 'c', text: 'A phone alarm that rings at 5:30', category: 'hand' }, { id: 'd', text: 'A program that estimates house prices from past sales', category: 'learned' }], explanation: 'Look for the examples. If you could remove the past data and the rule would still be there, somebody wrote it. Both kinds are useful, and many products use the two together.', hints: ['Which ones needed a pile of past cases before they could work?'] },
      {
        id: 'learning-loop', stage: 'understand', type: 'richText',
        body: 'A **model** is the part that turns an input into a prediction. Ours has one adjustable number, the limit. An adjustable number inside a model is called a **parameter**. It shares its name with the blanks in your functions, but the idea is different. Large models can have billions of them.\n\n**Training** means adjusting those numbers so that the mistakes on the examples get smaller. That is what “learn” means here. No one is being taught, in the human sense, and the program has no idea what rain is. It has a score to improve.',
      },
      { id: 'recipe', stage: 'understand', type: 'ordering', prompt: 'Put the training recipe in order.', items: ['Collect examples with labels', 'Start with some value for the limit', 'Count the mistakes it makes on the examples', 'Try other values and keep the best one', 'Check the result on examples that were set aside'], explanation: 'The middle steps repeat many times. The last one uses unseen examples, because a good score on the training data could be overfitting.', hints: ['You cannot count mistakes without a limit to try.', 'What did we say should stay locked away until the end?'] },
      {
        id: 'count-mistakes', stage: 'experiment', type: 'python', title: 'Step 1: score one rule',
        instructions: 'The lists hold ten invented mornings. The rule says it will rain when the humidity is **above** the limit.\n\nFinish `mistakes(limit)`, so that it returns how many mornings the rule gets wrong. Then try a few limits by hand, and see which looks best.',
        starterCode: `humidity = [35, 42, 48, 55, 60, 64, 70, 76, 83, 90]
rained = [False, False, False, False, True, False, True, True, True, True]

def mistakes(limit):
    wrong = 0
    for i in range(len(humidity)):
        guess = humidity[i] > limit

    return wrong

print(mistakes(50))
`,
        solution: `humidity = [35, 42, 48, 55, 60, 64, 70, 76, 83, 90]
rained = [False, False, False, False, True, False, True, True, True, True]

def mistakes(limit):
    wrong = 0
    for i in range(len(humidity)):
        guess = humidity[i] > limit
        if guess != rained[i]:
            wrong = wrong + 1
    return wrong

print(mistakes(50))
`,
        tests: [
          { kind: 'expression', expression: 'mistakes(50)', equals: '2', label: 'A limit of 50 makes 2 mistakes' },
          { kind: 'expression', expression: 'mistakes(100)', equals: '5', label: 'A limit of 100 never predicts rain, so it misses every rainy day' },
          { kind: 'expression', expression: 'mistakes(0)', equals: '5', label: 'A limit of 0 predicts rain every day' },
        ],
        explanation: 'guess is already True or False, because a comparison gives one of those. Setting it against what really happened tells you whether the rule was wrong that morning.',
        hints: ['A mistake is when the guess and the truth are not the same. Which sign asks that?', 'Each trip may add 1 to wrong. Look at where that line should sit.'],
      },
      {
        id: 'find-best', stage: 'create', type: 'python', title: 'Step 2: let the program choose',
        instructions: 'Now make it learn. Try every limit from `0` to `100`, and keep the one with the fewest mistakes.\n\n1. Before the loop, set `best_limit = 0` and `fewest = 999`.\n2. For each limit, call `mistakes`. If the result beats `fewest`, update **both** variables.\n3. Print the winner.\n\nYou have met this champion pattern before, in the drum matcher.',
        starterCode: `humidity = [35, 42, 48, 55, 60, 64, 70, 76, 83, 90]
rained = [False, False, False, False, True, False, True, True, True, True]

def mistakes(limit):
    wrong = 0
    for i in range(len(humidity)):
        if (humidity[i] > limit) != rained[i]:
            wrong = wrong + 1
    return wrong

best_limit = 0
fewest = 999

`,
        solution: `humidity = [35, 42, 48, 55, 60, 64, 70, 76, 83, 90]
rained = [False, False, False, False, True, False, True, True, True, True]

def mistakes(limit):
    wrong = 0
    for i in range(len(humidity)):
        if (humidity[i] > limit) != rained[i]:
            wrong = wrong + 1
    return wrong

best_limit = 0
fewest = 999
for limit in range(0, 101):
    m = mistakes(limit)
    if m < fewest:
        fewest = m
        best_limit = limit
print("Best limit:", best_limit, "with", fewest, "mistakes")
`,
        tests: [
          { kind: 'expression', expression: 'fewest', equals: '1', label: 'The fewest possible mistakes is found' },
          { kind: 'expression', expression: 'mistakes(best_limit)', equals: '1', label: 'best_limit really is that good' },
          { kind: 'source', pattern: '^\\s*(for|while)\\b[\\s\\S]*^\\s*(for|while)\\b', label: 'A loop tries many limits' },
        ],
        explanation: 'Nobody typed the limit in. The program found it in the examples, and with other examples it would find another. One damp morning stayed dry, so even the best limit makes a mistake. Big systems cannot try every value, so they improve step by step, but the aim is the same.',
        hints: ['Keep the result of mistakes in a variable, so that you call it once on each trip.', 'If best_limit is still 0 at the end, check what your if compares.'],
      },
      { id: 'change-data', stage: 'reflect', type: 'reflection', question: 'Suppose all ten mornings came from the dry season in Sokoto. What might go wrong when people in Port Harcourt use the program?', starters: ['The limit it found…'], minWords: 12 },
      { id: 'learn-talk', stage: 'reflect', type: 'parentDiscussion', question: 'How do you judge when rice is cooked, or when it is about to rain? Did somebody give you a rule, or did you learn it from many tries?' },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: 'In the rain program, what did the computer learn?', options: [{ id: 'a', text: 'What rain feels like' }, { id: 'b', text: 'How to write Python' }, { id: 'c', text: 'A value for the limit that makes few mistakes on the examples' }], answer: 'c', explanation: 'Only one number was adjusted. Everything else, including the idea of using humidity at all, came from people.', hints: ['What was different at the end from at the beginning?'] },
      { id: 'q2', type: 'trueFalse', statement: 'If you ran the same learner on different examples, it could end up with a different limit.', answer: true, explanation: 'The limit is taken from the data. That is why the choice of examples matters so much.', hints: ['Where did the limit come from?'] },
      { id: 'q3', type: 'matching', prompt: 'Systems can learn in several ways. Match each description to its example.', pairs: [{ left: 'Learning from examples with labels', right: 'Photos marked “cat” or “dog” are used to train a sorter' }, { left: 'Finding groups with no labels given', right: 'Shoppers are grouped by similar baskets' }, { left: 'Learning by trial and reward', right: 'A game player improves by trying moves and getting points' }], explanation: 'These are called supervised, unsupervised and reinforcement learning. Your rain program was the first kind, because each morning had a label.', hints: ['Which example mentions marks made by people? Which one mentions points?'] },
      { id: 'q4', type: 'multipleChoice', question: 'A school must ring a bell at 8:00 and at 14:00. Should it use machine learning?', options: [{ id: 'a', text: 'No. The rule is simple and known, so a timer does the job' }, { id: 'b', text: 'Yes, because learned systems are always better' }, { id: 'c', text: 'Yes, as long as it has enough recordings of bells' }], answer: 'a', explanation: 'Learning is useful when the rule is hard to write down. When you already know the exact rule, learning it from examples only adds cost and mistakes.', hints: ['Is anybody unsure about when the bell should ring?'] },
    ],
    parentQuestion: 'What does it mean to say that a computer program “learned” a rule?',
  },
  {
    number: 70,
    description: 'Explore what a prediction’s confidence score means, when to trust it, and when to call a person.',
    objectives: ['Explain a probability in plain words', 'Show that high confidence can still be wrong', 'Use a confidence limit to decide who should act'],
    skills: ['ai-literacy', 'critical-thinking', 'python'],
    blocks: [
      { id: 'weather-art', stage: 'discover', type: 'image', src: 'art:weather', alt: 'Clouds and sun over rooftops', caption: 'The forecast says: 70% chance of rain.' },
      { id: 'seventy', stage: 'discover', type: 'multipleChoice', question: 'The forecast gave a 70% chance of rain. It stayed dry. Was the forecast wrong?', options: [{ id: 'yes', text: 'Yes. It said rain and there was none' }, { id: 'cant', text: 'You cannot tell from one day. It also gave a 30% chance of staying dry' }, { id: 'always', text: 'No. A forecast can never be wrong' }], answer: 'cant', explanation: 'To judge it, gather many days that were given 70%. If it rained on about 7 in every 10 of them, the forecaster is doing well. If it rained on only 2 in 10, something is off.', hints: ['What did the forecast say about the chance of a dry day?'] },
      {
        id: 'where-from', stage: 'understand', type: 'richText',
        body: 'Most predictive systems do not simply answer “ripe”. They give a score to every possible answer, such as ripe 0.82 and unripe 0.18, and report the top one. That score is often called **confidence**.\n\nWhere might a number like that come from? Here is one simple method. Find the five past examples most like the new one. If four of them were ripe, answer *ripe* with a confidence of 4 out of 5, or 80%.\n\nThe number describes the examples and the calculation. It is not a feeling. The system is not nervous at 51% or proud at 99%.',
      },
      { id: 'votes', stage: 'experiment', type: 'python', title: 'Turn votes into confidence', instructions: 'These are the labels of the five past days most like today. `yes` is the number of days that had rain.\n\n1. Set `confidence` to the share of `"rain"` days, as a percentage from 0 to 100.\n2. Print a sentence with the prediction and the confidence.\n\nThen change one `"rain"` to `"dry"` to see the number move. Put it back before you check.', starterCode: `nearest = ["rain", "rain", "dry", "rain", "rain"]
yes = nearest.count("rain")
confidence = yes
print(f"Rain: {confidence}%")
`, solution: `nearest = ["rain", "rain", "dry", "rain", "rain"]
yes = nearest.count("rain")
confidence = yes / len(nearest) * 100
print(f"Rain: {confidence}%")
`, tests: [
        { kind: 'expression', expression: 'round(confidence) == 80', equals: 'True', label: 'The confidence is a percentage of all the votes' },
        { kind: 'output', contains: ['80'], label: 'It is printed' },
        { kind: 'source', pattern: 'len\\(', label: 'It uses the length of the list, so it works for any number of votes' },
      ], explanation: 'The confidence came from counting, and nothing more. If the five past days were recorded badly, it would still say 80%, and it would still be misleading.', hints: ['First find the share, which is between 0 and 1. Then make it a percentage.', 'What should you divide by, if the list might grow to nine days?'] },
      { id: 'confident-wrong', stage: 'experiment', type: 'richText', body: 'Confidence is not correctness. A system trained only on goats and sheep may look at a dog and answer *goat, 97%*. “Dog” was never one of its choices, so the score had to go somewhere.\n\nPeople therefore set a **threshold**. Above it, the system may act alone. Below it, a person takes a look. Where should the line go? Too low, and mistakes slip through. Too high, and the staff check almost everything, so the system is saving nobody any time.' },
      {
        id: 'parcel-threshold', stage: 'experiment', type: 'simulation', title: 'Parcels at the sorting office',
        instructions: 'A system reads the handwritten town on each parcel. You choose how confident it must be to send a parcel without asking anyone.\n\nYour goal: **no more than one** parcel sent to the wrong town, and **no more than three** for the staff to check. The results are prepared.',
        setup: { simulation: 'confidence', config: { scenario: 'Reading handwritten towns on parcels', maxMistakes: 1, maxReviews: 3, items: [
          { text: 'Neat capital letters', prediction: 'Kano', confidence: 98, correct: true },
          { text: 'Blue pen, clear', prediction: 'Uyo', confidence: 93, correct: true },
          { text: 'Looks like Owerri, but says Owo', prediction: 'Owerri', confidence: 91, correct: false },
          { text: 'Slightly smudged', prediction: 'Jos', confidence: 84, correct: true },
          { text: 'Slanted writing', prediction: 'Calabar', confidence: 77, correct: true },
          { text: 'Wet label', prediction: 'Ilorin', confidence: 62, correct: false },
          { text: 'Half the word torn off', prediction: 'Gombe', confidence: 48, correct: false },
          { text: 'Faint pencil', prediction: 'Lokoja', confidence: 55, correct: true },
        ] } },
        takeaway: 'One wrong parcel scored 91%. To catch it you would have to check parcels that were perfectly fine. No threshold removes every mistake, so people choose which cost they can live with, and keep a way to put things right.',
        hints: ['Look at the scores of the three wrong ones. Which of them can you catch cheaply?', 'If the staff are checking too many, which way should the line move?'],
      },
      {
        id: 'who-decides', stage: 'create', type: 'python', title: 'Act, or ask?',
        instructions: 'Write a function `decide(label, confidence, limit)` that returns a **string**.\n\n- If `confidence` is at least `limit`, return the label itself.\n- Otherwise return `ask a person`.\n\nThen invent a situation in a comment, and call your function twice with a limit that suits it. A limit for choosing a song and one for choosing a medicine should not be the same.',
        starterCode: `# My situation:

def decide(label, confidence, limit):
    return label
`,
        solution: `# My situation: sorting library books onto shelves, where a mistake is easy to fix
def decide(label, confidence, limit):
    if confidence >= limit:
        return label
    return "ask a person"

print(decide("science", 88, 70))
print(decide("history", 52, 70))
`,
        tests: [
          { kind: 'expression', expression: "decide('goat', 90, 80)", equals: "'goat'", label: 'It acts when the confidence is high enough' },
          { kind: 'expression', expression: "decide('goat', 80, 80)", equals: "'goat'", label: 'Exactly at the limit still counts' },
          { kind: 'expression', expression: "decide('goat', 79, 80).lower()", equals: "'ask a person'", label: 'Below the limit, a person is asked' },
          { kind: 'source', pattern: 'decide\\([\\s\\S]*decide\\([\\s\\S]*decide\\(', label: 'You call it twice yourself' },
        ],
        explanation: 'The function is an ordinary rule wrapped around a prediction. Many real systems are built this way: a learned part that estimates, and hand-written rules that decide what may be done with the estimate.',
        hints: ['“At least” includes the limit itself. Which sign is that?', 'Nothing after a return runs, so the second case can simply come after the if.'],
      },
      { id: 'my-limit', stage: 'reflect', type: 'reflection', question: 'For which decision should a system never act alone, even at 99% confidence? Explain why.', starters: ['Even at 99%…', 'Out of 1000 decisions…'], minWords: 12 },
      { id: 'sure-talk', stage: 'reflect', type: 'parentDiscussion', question: 'Ask me three quiz questions, and have me say how sure I am of each answer, as a percentage. Was I right more often when I felt more sure?', tip: 'Then swap places. Most of us are surprised by the result.' },
    ],
    quiz: [
      { id: 'q1', type: 'trueFalse', statement: 'A prediction with 95% confidence is guaranteed to be right.', answer: false, explanation: 'Even if the scores are well matched to reality, about 1 in 20 predictions at that level would be wrong. If they are badly matched, it could be far more.', hints: ['What is left over when you take 95 from 100?'] },
      { id: 'q2', type: 'multipleChoice', question: 'Out of 10 similar past days, 6 had rain. What is a fair prediction from that data alone?', options: [{ id: 'a', text: 'Rain is certain' }, { id: 'b', text: 'Rain is a little more likely than not, at about 60%' }, { id: 'c', text: 'It will stay dry' }, { id: 'd', text: 'There is a 6% chance of rain' }], answer: 'b', explanation: '6 out of 10 is 60%. That leans towards rain, but with plenty of room for a dry day.', hints: ['Turn 6 out of 10 into a percentage.'] },
      { id: 'q3', type: 'multipleChoice', question: 'A plant app that knows only maize and cassava is shown a photo of a tyre. It answers “maize, 88%”. Why?', options: [{ id: 'a', text: 'It must choose from the labels it knows, and maize scored highest' }, { id: 'b', text: 'The tyre was made from maize' }, { id: 'c', text: 'It was joking' }], answer: 'a', explanation: 'A high score means “more like this than like my other choices”. It does not mean that the thing is one of the choices at all.', hints: ['Which answers was it able to give?'] },
      { id: 'q4', type: 'multipleChoice', question: 'A clinic finds that too many wrong results are going out without being checked. What should it do with the confidence limit?', options: [{ id: 'a', text: 'Lower it, so that the system handles more by itself' }, { id: 'b', text: 'Remove it' }, { id: 'c', text: 'Raise it, so that more results go to a person, and plan for the extra work' }], answer: 'c', explanation: 'A higher limit sends more cases to people. It costs time, and in a clinic that is often worth paying. Some confident mistakes will still get through, so other checks matter too.', hints: ['Which cases does a person see: those above the limit, or those below it?'] },
    ],
    parentQuestion: 'If an AI system says it is 90% confident, what does that tell us, and what does it not tell us?',
  },
];
