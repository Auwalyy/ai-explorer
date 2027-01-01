import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  // ------------------------------------------------------------------ 81
  {
    number: 81,
    description: "To a computer, a photo is a grid of numbers. Find out why matching square by square breaks so easily, then code the small sliding filter that vision networks use instead.",
    objectives: ["Explain how a picture becomes numbers", "Show why comparing fixed positions fails when a shape moves", "Write a sliding filter in Python that finds an edge"],
    skills: ['ai-literacy', 'python', 'data'],
    blocks: [
      { id: 'mystery-row', stage: 'discover', type: 'richText', body: "Here is one thin strip from a photo taken in Kano. Each number is the brightness of one tiny square: 0 is black and 9 is white.\n\n`8 8 8 8 1 1 8 8 8`\n\nThe strip crosses a white wall." },
      { id: 'strip-guess', stage: 'discover', type: 'multipleChoice', question: "What is the strip most likely to be crossing in the middle?", options: [
        { id: 'a', text: "A lamp shining very brightly" }, { id: 'b', text: "Nothing, the wall is the same all along" }, { id: 'c', text: "Something dark and narrow, such as a pole" },
      ], answer: 'c', explanation: "The brightness drops from 8 to 1 for two squares and then returns. You found an object without seeing a picture, by noticing where the numbers suddenly change. That sudden change is called an edge.", hints: ["Which way do the numbers go in the middle: lighter or darker?", "How many squares wide is the change?"] },
      { id: 'pixels', stage: 'understand', type: 'richText', body: "**Computer vision** is the part of AI that works with images. The squares are called **pixels**. A grey photo needs one number for each pixel. A colour photo usually needs three: how much red, green and blue.\n\nA phone photo has millions of pixels, so the computer starts with an enormous table of numbers. Nothing in that table says ‘goat’.\n\nHere is a tempting idea: store a perfect goat picture and compare each new photo with it, square by square. Try that idea in the next activity before you trust it." },
      { id: 'shift-lab', stage: 'experiment', type: 'simulation', title: 'Move the letter', instructions: "This prepared demo compares your drawing with stored examples, square by square.\n\n1. First paint the capital L **one column to the right** of where you would expect. Read the match score.\n2. Then paint it so that it matches the stored L at 90% or more.", setup: { simulation: 'image-recognition', config: {
        templates: [
          { name: 'Letter L', grid: ['#....', '#....', '#....', '#....', '####.'] },
          { name: 'Letter T', grid: ['#####', '..#..', '..#..', '..#..', '..#..'] },
          { name: 'Letter U', grid: ['#...#', '#...#', '#...#', '#...#', '#####'] },
        ], target: 'Letter L', minConfidence: 0.9 } }, takeaway: "To you, a shifted L is still an L. To a square-by-square comparison, most of its strokes are in the wrong place. A useful vision system must find a pattern wherever it appears.", hints: ["The stored letter hugs one side of the grid.", "Four squares along the bottom, not five."] },
      { id: 'sliding', stage: 'experiment', type: 'python', title: 'Slide a filter along a strip', instructions: "A **filter** is a short list of weights. Place it over the first few pixels, multiply each pair, add them up, write down the total, then slide along one place and repeat.\n\nThe filter `[-1, 1]` means ‘right pixel minus left pixel’, so it gives 0 wherever nothing changes. Finish `slide` so it works for a filter of **any length**.", starterCode: `def slide(row, filt):
    results = []
    for start in range(len(row) - len(filt) + 1):
        total = 0
        # Loop over the filter: add each filter number
        # times the pixel underneath it.
        results.append(total)
    return results

wall = [8, 8, 8, 8, 1, 1, 8, 8, 8]
print(slide(wall, [-1, 1]))
`, solution: `def slide(row, filt):
    results = []
    for start in range(len(row) - len(filt) + 1):
        total = 0
        for i in range(len(filt)):
            total = total + filt[i] * row[start + i]
        results.append(total)
    return results

wall = [8, 8, 8, 8, 1, 1, 8, 8, 8]
print(slide(wall, [-1, 1]))
`, tests: [
        { kind: 'expression', expression: 'slide([1, 1, 9, 9], [-1, 1])', equals: '[0, 8, 0]', label: 'Finds one edge going from dark to light' }, { kind: 'expression', expression: 'slide([5, 5, 5], [-1, 1])', equals: '[0, 0]', label: 'Stays at zero where nothing changes' }, { kind: 'expression', expression: 'slide([1, 2, 3, 4], [1, 1, 1])', equals: '[6, 9]', label: 'Works with a filter of length three' }, { kind: 'output', contains: ['-7', '7'], label: 'Finds both sides of the dark pole' },
      ], explanation: "The result has two spikes: -7 where the wall turns dark and 7 where it turns light again. Move the pole and the spikes move with it. The same two weights work at every position.", hints: ["If the filter starts at position `start`, which pixel lies under filter number i?", "You need a second loop inside the first. How many numbers does it have to visit?"] },
      { id: 'conv', stage: 'create', type: 'richText', body: "That sliding step is called **convolution**. In a real *convolutional neural network*, filters are small squares, often 3 by 3, that slide across the whole image. Each layer has many filters, and here is the key point: **nobody designs them**. Their numbers are weights, learned by the same loss-and-nudge loop you coded earlier.\n\nLater layers slide filters over the results of earlier ones, so edges can build up into shapes. It is not the only design. Some newer models cut an image into patches and compare the patches with each other instead." },
      { id: 'filter-match', stage: 'create', type: 'matching', prompt: "You are choosing filters for a strip of pixels. Match each filter to the job it does.", pairs: [
        { left: '[-1, 1]', right: "Gives a large positive number where dark turns to light" }, { left: '[1, -1]', right: "Gives a large positive number where light turns to dark" }, { left: '[0, 1, 0]', right: "Copies the middle pixel without changing it" }, { left: '[1, 1, 1]', right: "Adds up the brightness of three neighbours" },
      ], explanation: "Test each filter on a short strip such as 1 9. Swapping the signs swaps which kind of edge scores high. A zero weight means that pixel is ignored.", hints: ["Try the first two on the strip 1 9 and then on 9 1.", "In the third filter, which pixels are multiplied by zero?"] },
      { id: 'fooled', stage: 'reflect', type: 'reflection', question: "A vision model learned ‘boat’ from photos in which every boat was on blue water. What might it do with a boat being repaired on dry sand, and why?", starters: ["It might…", "Its filters may have learned…"], minWords: 15 },
      { id: 'look-around', stage: 'reflect', type: 'parentDiscussion', question: "Choose one object in the room. How would you recognise it with half of it hidden? What would a computer need to have learned to do the same?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "What does the filter [-1, 1] give when it slides along the strip 4 4 4 4?", options: [
        { id: 'a', text: '4, 4, 4, 4' }, { id: 'b', text: '0, 0, 0' }, { id: 'c', text: '8, 8, 8' }, { id: 'd', text: '-4, 0, 4' },
      ], answer: 'b', explanation: "At each place it works out 4 − 4 = 0. A flat strip has no edges. There are three results because a filter of length two fits in three places.", hints: ["Do the sum for the first two pixels only."] },
      { id: 'q2', type: 'trueFalse', statement: "In a trained vision network, engineers choose the numbers in each filter by hand.", answer: false, explanation: "Engineers choose how many filters there are and how big. The numbers are learned from examples. You wrote one by hand only to see how it works.", hints: ["Filter numbers are weights. How are weights usually found?"] },
      { id: 'q3', type: 'multipleChoice', question: "Why is a sliding filter better than comparing with one stored picture?", options: [
        { id: 'a', text: "It can find the same pattern in different places" }, { id: 'b', text: "It uses colours that people cannot see" }, { id: 'c', text: "It never makes mistakes" }, { id: 'd', text: "It keeps every photo it has ever been shown" },
      ], answer: 'a', explanation: "The same weights are used at every position, so a pattern can be picked up wherever it lies. Mistakes are still possible.", hints: ["What went wrong when you moved the letter?"] },
      { id: 'q4', type: 'ordering', prompt: "Follow a photo through a simple convolutional network.", items: ["The photo is stored as a grid of numbers", "Filters slide over the grid and mark edges", "Later layers combine edges into larger shapes", "The last layer gives a score for each possible label"], explanation: "Numbers come first, simple patterns next, bigger patterns after that, and a scored guess at the end.", hints: ["Which step can happen only when nothing has been found yet?"] },
    ],
    parentQuestion: "Why does comparing photos square by square fail, and what does a sliding filter do differently?",
  },
  // ------------------------------------------------------------------ 82
  {
    number: 82,
    description: "How does a sentence get into a machine that only handles numbers? Follow words as they become tokens, places on a map of meaning, and then context.",
    objectives: ["Explain what tokens are and why text is split into them", "Describe how a model can place words with related uses near each other", "Give an example in which context changes what a word refers to"],
    skills: ['ai-literacy', 'data', 'critical-thinking'],
    blocks: [
      { id: 'it-one', stage: 'discover', type: 'multipleChoice', question: "‘Musa put the phone in the bag because it was ringing.’ What was ringing?", options: [{ id: 'a', text: 'The phone' }, { id: 'b', text: 'The bag' }, { id: 'c', text: 'Musa' }], answer: 'a', explanation: "Easy for you. Now change one word: ‘…because it was *waterproof*.’ Suddenly ‘it’ is probably the bag. The word ‘it’ did not change at all; its surroundings did.", hints: ["Which of the three things usually rings?"] },
      { id: 'it-two', stage: 'discover', type: 'richText', body: "You settled that in under a second, using what you know about phones and bags. A computer receives only a row of characters.\n\n**Natural language processing**, or NLP, is the part of AI that works with human language: translating, summarising, sorting messages, answering questions." },
      { id: 'tokens', stage: 'understand', type: 'richText', body: "**Step 1: cut the text into pieces.** The pieces are called **tokens**. Common words are often one token. Rarer words are split, so a long word might become ‘un’, ‘believ’, ‘able’. Different models cut differently.\n\n**Step 2: give every token a number.** The model has a fixed list, and each token has its own place in it. From here on, the model handles numbers and never sees letters.\n\nThis explains some odd mistakes. If ‘strawberry’ arrives as two or three chunks, counting its letters is not simple. It also means that languages with little text in the training data, which includes many African languages, may be cut into more and smaller pieces." },
      { id: 'token-check', stage: 'understand', type: 'trueFalse', statement: "A language model reads a sentence letter by letter, just as you would spell it aloud.", answer: false, explanation: "Most of today's language models work with tokens, which are usually chunks of several letters. Spelling puzzles can therefore trip up a model that writes good paragraphs.", hints: ["What is the size of the pieces in step 1?"] },
      { id: 'map', stage: 'understand', type: 'richText', body: "**Step 3: turn each number into a position.** Token number 5021 is only a label. So the model learns a long list of numbers for each token, called an **embedding**. Think of it as an address on a map of meaning. Words used in similar ways end up near each other: ‘yam’ close to ‘plantain’, both far from ‘engine’.\n\nReal maps of this kind have hundreds of directions or more, and most have no simple name. The next activity shrinks the idea to two." },
      { id: 'word-map', stage: 'experiment', type: 'simulation', title: 'Neighbours on the map of meaning', instructions: "Each word has two numbers: how often it appears near **cooking** words and how often near **road** words. The positions are made up for this demo.\n\nChoose at most 3 example words. The program then gives each test word the label of its nearest example. Get every test word right.", setup: { simulation: 'training', config: {
        featureX: 'Seen near cooking words', featureY: 'Seen near road words', labels: ['Food word', 'Transport word'], maxExamples: 3, targetAccuracy: 1, pool: [
          { name: 'garri', x: 9, y: 1, label: 0 }, { name: 'pepper', x: 8, y: 2, label: 0 }, { name: 'roadside corn', x: 5, y: 7, label: 0 }, { name: 'danfo', x: 1, y: 9, label: 1 }, { name: 'bridge', x: 1, y: 6, label: 1 }, { name: 'fuel', x: 5, y: 5, label: 1 }, { name: 'driver', x: 2, y: 8, label: 1 },
        ], tests: [
          { name: 'amala', x: 9, y: 2, label: 0 }, { name: 'mortar', x: 6, y: 3, label: 0 }, { name: 'ferry', x: 1, y: 7, label: 1 }, { name: 'puncture', x: 3, y: 7, label: 1 }, { name: 'kettle', x: 7, y: 1, label: 0 }, { name: 'traffic', x: 4, y: 8, label: 1 },
        ] } }, takeaway: "The program never learned what food is. It only used closeness. Unusual examples such as ‘roadside corn’ and ‘fuel’ sit on the border and pull their neighbours the wrong way, much as odd training text can.", hints: ["Which words are typical of their group, and which sit near the border?", "Both labels need at least one example."] },
      { id: 'attention', stage: 'create', type: 'richText', body: "**Step 4: let words look at each other.** A single address is not enough, because ‘bank’ beside ‘river’ and ‘bank’ beside ‘money’ need different meanings. Many modern models use a method called **attention**: for each token, the model calculates how much every other token should influence it. In the phone sentence, ‘ringing’ helps to connect ‘it’ with ‘phone’.\n\nDespite the name, nothing is concentrating. Attention is more weighing and adding." },
      { id: 'own-twist', stage: 'create', type: 'reflection', question: "Write your own pair of sentences like the phone and the bag. They must be identical except for one word near the end, and that word must change what ‘it’ or ‘they’ refers to.", starters: ["Sentence 1: … because it was…", "Sentence 2: … because it was…"], minWords: 16 },
      { id: 'steps-order', stage: 'create', type: 'ordering', prompt: "A friend asks how a sentence gets into a language model. Order the steps for your explanation.", items: ["Split the sentence into tokens", "Swap each token for its number in the list", "Look up the embedding for each number", "Adjust each meaning using the tokens around it"], explanation: "Every step needs the one before: no number without a token, no embedding without a number, and nothing to adjust until each token has an embedding.", hints: ["Which step can be done with scissors?", "Context comes in only when every piece already has a rough meaning."] },
      { id: 'language-gap', stage: 'reflect', type: 'reflection', question: "Choose a language or slang you know well. What would a model trained mostly on other people's writing get wrong about it?", starters: ["It might misread the word…", "People use… to mean…"], minWords: 12 },
      { id: 'jokes', stage: 'reflect', type: 'parentDiscussion', question: "Tell each other a joke or proverb that depends on a word with two meanings. What would a computer need to know to follow it?", tip: "Proverbs that make no sense when translated word for word are perfect for this." },
    ],
    quiz: [
      { id: 'q1', type: 'matching', prompt: "Match each term to what it is.", pairs: [
        { left: 'Token', right: "A piece of text the model treats as one unit" }, { left: 'Embedding', right: "A list of numbers that places a token on a map of meaning" }, { left: 'Attention', right: "A way of weighing how much other tokens matter" }, { left: 'NLP', right: "The area of AI concerned with human language" },
      ], explanation: "Tokens are the pieces, embeddings give them positions, attention mixes in context, and NLP is the name of the whole field.", hints: ["One of these names a whole field, not a step."] },
      { id: 'q2', type: 'multipleChoice', question: "In a trained model, ‘okra’ and ‘spinach’ have similar embeddings. What is the best explanation?", options: [
        { id: 'a', text: "They are spelled in similar ways" }, { id: 'b', text: "The model has tasted both" }, { id: 'c', text: "A programmer typed in a rule that both are vegetables" }, { id: 'd', text: "They turned up in similar sentences in training" },
      ], answer: 'd', explanation: "Embeddings are learned from how words are used. Both turn up near words such as soup, cook and wash. Their spelling has little in common.", hints: ["What evidence about words does a model actually receive?"] },
      { id: 'q3', type: 'multipleChoice', question: "‘The goat did not cross the road because it was too wide.’ Which word best tells a reader what ‘it’ means?", options: [
        { id: 'a', text: 'cross' }, { id: 'b', text: 'wide' }, { id: 'c', text: 'because' },
      ], answer: 'b', explanation: "Roads are wide in a way that stops a crossing. If the last word were ‘tired’, then ‘it’ would be the goat.", hints: ["Swap the last word for ‘tired’. What happens to ‘it’?"] },
      { id: 'q4', type: 'trueFalse', statement: "A model that writes good English will automatically be just as good in Tiv or Kanuri.", answer: false, explanation: "Skill depends on the training text. Languages with less written material online are usually handled less well, and that has to be measured, not assumed.", hints: ["Where does the skill come from?"] },
    ],
    parentQuestion: "How does a computer turn a sentence into numbers without losing all of its meaning?",
  },
  // ------------------------------------------------------------------ 83
  {
    number: 83,
    description: "Build a tiny language model from one sentence about rain. It is laughably small, and it shows exactly how a machine can produce text by predicting the next word.",
    objectives: ["Explain next-token prediction as the core of a language model", "Build a word-pair model in Python", "Tell generating text apart from searching for it"],
    skills: ['ai-literacy', 'python', 'creativity'],
    durationMinutes: 25,
    blocks: [
      { id: 'finish-it', stage: 'discover', type: 'story', title: 'The unfinished sentence', panels: [
        { text: "Sunday evening in Jos. Simi and her brother Danladi play a game: one starts a sentence, the other must finish it at once." },
        { speaker: 'Simi', text: "‘After the heavy rain, the road was…’" }, { speaker: 'Danladi', text: "Muddy. Or flooded. Not ‘purple’." }, { speaker: 'Simi', text: "How did you know it was not purple?" },
        { text: "Danladi has never seen that exact sentence. Still, some words felt likely and one felt absurd." },
      ] },
      { id: 'next', stage: 'understand', type: 'richText', body: "**Generative AI** makes new content: text, images, sound, code. For text, the heart of it is Danladi's game.\n\nA language model takes the tokens so far and calculates a probability for *every* token in its list being the next one. Perhaps ‘muddy’ 30%, ‘flooded’ 22%, ‘purple’ almost 0%. One is picked, added to the end, and the whole thing runs again. A long answer is that single step, repeated hundreds of times.\n\nIt learned the probabilities by playing the game over a huge amount of text: hide the next token, guess, measure the loss, nudge the weights." },
      { id: 'search-or-make', stage: 'understand', type: 'dragDrop', prompt: "Sort each description.", categories: [{ id: 'gen', label: 'Text generator' }, { id: 'search', label: 'Search engine' }], items: [
        { id: 'a', text: "Points you to pages that already exist", category: 'search' }, { id: 'b', text: "Builds a sentence that may never have been written before", category: 'gen' }, { id: 'c', text: "Ranks links by how well they match your words", category: 'search' }, { id: 'd', text: "Can produce two different replies to the same question", category: 'gen' }, { id: 'e', text: "Picks one likely piece at a time", category: 'gen' },
      ], explanation: "A search engine finds, and a generator makes. Many products combine the two: they search first, then generate a summary of what was found. The summary still needs checking.", hints: ["Did the text exist before you asked?"] },
      { id: 'tiny-model', stage: 'experiment', type: 'python', title: 'A language model in twenty-odd lines', instructions: "This model learns which word follows which. It is called a **bigram** model, because it looks at pairs.\n\nFinish `followers(word)`. It should go through `words` and collect every word that comes **straight after** the given one. Everything else is ready. The model then writes by always taking the most common follower.", starterCode: `text = "the rain fell and the rain stopped and the sun came out"
words = text.split()   # a list of words

def followers(word):
    found = []
    for i in range(len(words) - 1):
        pass  # if words[i] is our word, keep the word after it
    return found

def most_common(options):
    best = options[0]
    for option in options:
        if options.count(option) > options.count(best):
            best = option
    return best

word = "the"
story = word
for step in range(7):
    options = followers(word)
    if len(options) == 0:
        break
    word = most_common(options)
    story = story + " " + word
print(story)
`, solution: `text = "the rain fell and the rain stopped and the sun came out"
words = text.split()   # a list of words

def followers(word):
    found = []
    for i in range(len(words) - 1):
        if words[i] == word:
            found.append(words[i + 1])
    return found

def most_common(options):
    best = options[0]
    for option in options:
        if options.count(option) > options.count(best):
            best = option
    return best

word = "the"
story = word
for step in range(7):
    options = followers(word)
    if len(options) == 0:
        break
    word = most_common(options)
    story = story + " " + word
print(story)
`, tests: [
        { kind: 'expression', expression: "followers('the')", equals: "['rain', 'rain', 'sun']", label: "‘the’ is followed by rain twice and sun once" }, { kind: 'expression', expression: "followers('out')", equals: '[]', label: 'The last word has no followers' }, { kind: 'output', contains: ['the rain fell and the rain fell'], label: 'The model writes a line of its own' },
      ], explanation: "The line it writes never appears in the training sentence, so this really is generation. It is also stuck in a circle. The model sees only one word back, and it always takes the top choice. Large models look back over thousands of tokens or more, and they often add some chance.", hints: ["Compare words[i] with the word you were given.", "If the match is at position i, where is the word that follows it?"] },
      { id: 'why-loop', stage: 'experiment', type: 'multipleChoice', question: "Your model repeats itself for ever. Which change would let it sometimes reach ‘the sun came out’?", options: [
        { id: 'a', text: "Run the same loop for a much larger number of steps" }, { id: 'b', text: "Spell the words with capital letters" }, { id: 'c', text: "Pick followers by chance, favouring common ones" }, { id: 'd', text: "Remove ‘sun’ from the text" },
      ], answer: 'c', explanation: "Always choosing the most common follower means ‘sun’ never wins against ‘rain’. A weighted lucky dip gives it about one chance in three. More steps would only repeat the same circle.", hints: ["Why does ‘sun’ never get picked at the moment?"] },
      { id: 'temperature', stage: 'create', type: 'richText', body: "Many text generators have a setting for this, called **temperature**. Low temperature: nearly always take the likeliest token, so answers are steady and sometimes dull. High temperature: give unlikely tokens more of a chance, so answers are surprising and sometimes nonsense.\n\nThat is one reason the same question can get two different answers. Notice what is missing from the whole recipe: no step asks ‘Is this true?’" },
      { id: 'be-the-model', stage: 'create', type: 'reflection', question: "Be the model. Write the start of a sentence about your area, then list three possible next words with percentages that add up to 100. Finish the sentence twice: once with your likeliest word and once with your least likely.", starters: ["Start: …", "Next words: … %, … %, … %", "Low temperature: …", "High temperature: …"], minWords: 25 },
      { id: 'whose', stage: 'reflect', type: 'reflection', question: "Your tiny model could write only about rain and sun. What does that tell you about a large model and the text it was trained on?", starters: ["It can only…", "If the training text leaves out…"], minWords: 12 },
      { id: 'game-night', stage: 'reflect', type: 'parentDiscussion', question: "Play the finish-the-sentence game for five rounds. When did you both say the same word, and when were you far apart?", tip: "Sayings from your own family are easy for you and nearly impossible for a stranger. That is what training data does." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "What does a language model work out at each step of writing?", options: [
        { id: 'a', text: "Which web page contains the answer" }, { id: 'b', text: "How likely each possible next token is" }, { id: 'c', text: "Whether the sentence so far is true" }, { id: 'd', text: "What the reader is feeling" },
      ], answer: 'b', explanation: "Next-token probabilities are the core calculation. Truth is not measured anywhere in that step, although true sentences are often likely ones.", hints: ["Think of Danladi's game."] },
      { id: 'q2', type: 'multipleChoice', question: "In the text ‘we eat rice and we eat beans and we sing’, which list is followers of ‘we’?", options: [
        { id: 'a', text: 'eat, eat, sing' }, { id: 'b', text: 'eat, sing' }, { id: 'c', text: 'rice, beans, sing' },
      ], answer: 'a', explanation: "The program keeps repeats, and the repeats matter because they are what makes ‘eat’ more likely than ‘sing’.", hints: ["Find each ‘we’ and look one word to the right. Keep every one."] },
      { id: 'q3', type: 'dragDrop', prompt: "Which temperature suits each job?", categories: [{ id: 'low', label: 'Low temperature' }, { id: 'high', label: 'Higher temperature' }], items: [
        { id: 'a', text: "Rewriting a bus timetable as full sentences", category: 'low' }, { id: 'b', text: "Thinking up twenty odd names for a cartoon goat", category: 'high' }, { id: 'c', text: "Putting a science definition into plainer words", category: 'low' }, { id: 'd', text: "Brainstorming strange openings for a story", category: 'high' },
      ], explanation: "Use steady output when the meaning must not drift, and more variety when surprise is the point. A low temperature does not guarantee the truth; it only makes the output more predictable.", hints: ["Where would a surprise be welcome?"] },
      { id: 'q4', type: 'trueFalse', statement: "Because a text generator was trained on written sentences, everything it writes is copied from one of them.", answer: false, explanation: "Your model wrote a line that was not in its text. Large models mostly produce new combinations too, though they can sometimes repeat training text closely, which matters for copyright and privacy.", hints: ["Did ‘the rain fell and the rain fell’ appear in the training sentence?"] },
    ],
    parentQuestion: "How can a program write a sentence nobody has ever written, using only the text it was trained on?",
  },
  // ------------------------------------------------------------------ 84
  {
    number: 84,
    description: "Many AI image makers begin with pure static, like a television with no signal, and clean it up step by step. Learn why removing noise can create a picture that never existed.",
    objectives: ["Explain how a diffusion model learns by removing noise", "Order the steps from a text prompt to a finished image", "Code one noise-removal step on a tiny strip of pixels"],
    skills: ['ai-literacy', 'creativity', 'python'],
    blocks: [
      { id: 'dusty', stage: 'discover', type: 'richText', body: "In January, harmattan dust settles on every window in Maiduguri. Somebody has drawn on the dusty glass, and more dust has blown over the drawing.\n\nHere is what is left. A `#` is a clear square and a `.` is dust.\n\n- `#.#.#`\n- `.#...`\n- `#####`\n- `.#...`\n- `..#.#`" },
      { id: 'dusty-guess', stage: 'discover', type: 'multipleChoice', question: "One of these was drawn before the dust blew in. Which is the best guess?", options: [
        { id: 'a', text: "A solid block that fills the whole pane" }, { id: 'b', text: "A line across the middle, with other marks around it" }, { id: 'c', text: "An empty pane, where the wind alone has moved the dust about" },
      ], answer: 'b', explanation: "The full middle row is unlikely to be an accident, so you kept it and doubted the scattered squares. You cannot be certain, though: several drawings could leave these marks. You used what you know about drawings to fill the gaps.", hints: ["Which row looks least like an accident?"] },
      { id: 'noise', stage: 'understand', type: 'richText', body: "A **diffusion model** learns this skill of seeing through dust.\n\n**Training:** take a real picture and add random speckle, called **noise**. Sometimes add a little, sometimes so much that only static remains. Show the model the noisy version and ask: *which part of this is noise?* We know the answer, because we added it. So we can measure the loss and nudge the weights. Do this for a vast number of pictures.\n\nNobody ever tells it ‘draw a lamp’. It just becomes very good at guessing what to remove." },
      { id: 'from-static', stage: 'understand', type: 'richText', body: "**Creating:** now play a trick. Give the trained model *pure* static, with no picture underneath. It still guesses what to remove. Take away a part of that guess, ask again, take away a bit more. Over many small steps, shapes settle out of the static.\n\nYour text prompt steers every step: the words are turned into numbers and the model is nudged towards pictures that go with them. Different starting static gives a different picture, even for the same prompt.\n\nThis is simplified, and diffusion is not the only way. Some systems build images piece by piece, rather as a language model builds sentences." },
      { id: 'image-order', stage: 'understand', type: 'ordering', prompt: "A trained diffusion model is asked for ‘a blue lantern on a wooden table’. Put the steps in order.", items: ["The words of the prompt are turned into numbers", "The model predicts which part of the static is noise, guided by the prompt numbers", "A portion of that predicted noise is removed", "After many repeats, the finished image is shown"], explanation: "The prompt has to be in number form before it can guide anything. Predict and remove then repeat many times, and only the result of the last round is the picture you see.", hints: ["Which step can the model not do without?", "Can noise be removed before it has been predicted?"] },
      { id: 'denoise-code', stage: 'experiment', type: 'python', title: 'Clean a strip of pixels', instructions: "`picture` is a strip of four pixels full of static. `pretend_model` stands in for a trained network. **It cheats:** it already knows the clean strip, while a real network has to learn what clean pictures look like.\n\nFinish `clean_step`. For each pixel, take away `amount` times the predicted noise, and return the new list.", starterCode: `target = [10, 0, 10, 0]

def pretend_model(picture):
    noise = []
    for i in range(len(picture)):
        noise.append(picture[i] - target[i])
    return noise

def clean_step(picture, noise, amount):
    new_picture = []
    for i in range(len(picture)):
        new_picture.append(picture[i])  # remove some noise here
    return new_picture

picture = [3, 7, 6, 4]
for step in range(10):
    noise = pretend_model(picture)
    picture = clean_step(picture, noise, 0.5)
    shown = []
    for p in picture:
        shown.append(round(p, 1))
    print("Step", step + 1, shown)
`, solution: `target = [10, 0, 10, 0]

def pretend_model(picture):
    noise = []
    for i in range(len(picture)):
        noise.append(picture[i] - target[i])
    return noise

def clean_step(picture, noise, amount):
    new_picture = []
    for i in range(len(picture)):
        new_picture.append(picture[i] - amount * noise[i])
    return new_picture

picture = [3, 7, 6, 4]
for step in range(10):
    noise = pretend_model(picture)
    picture = clean_step(picture, noise, 0.5)
    shown = []
    for p in picture:
        shown.append(round(p, 1))
    print("Step", step + 1, shown)
`, tests: [
        { kind: 'expression', expression: 'clean_step([10, 4], [4, -2], 0.5)', equals: '[8.0, 5.0]', label: 'Removes half of the predicted noise' }, { kind: 'expression', expression: 'clean_step([6], [2], 0)', equals: '[6]', label: 'An amount of 0 changes nothing' }, { kind: 'expression', expression: '[round(p) for p in picture]', equals: '[10, 0, 10, 0]', label: 'After ten steps the pattern is clear' },
      ], explanation: "The first steps make big changes and the later ones only polish. Real image makers behave in a similar way: rough layout early, fine detail late. The part we skipped, learning to predict noise for any picture, is where all the training goes.", hints: ["Each pixel has a matching noise value at the same position.", "If the noise is negative, should the pixel go up or down? Does your line do that?"] },
      { id: 'image-brief', stage: 'create', type: 'promptBuilder', instructions: "Write a brief for a picture that could not be photographed. You will not generate it here. Aim for words that give the model something to steer by.", fields: [
        { id: 'subject', label: 'Main subject', options: ['a kite made of woven raffia', 'a lantern shaped like a baobab', 'a tortoise reading a map'] }, { id: 'place', label: 'Place', options: ['above a night market', 'on a quiet river at dawn', 'inside a giant calabash'] }, { id: 'light', label: 'Light', options: ['warm lamplight from the left', 'pale dusty sunlight', 'moonlight on wet ground'] }, { id: 'style', label: 'Style', options: ['a paper-cut collage', 'a pencil sketch', 'a block-print poster in two colours'] }, { id: 'avoid', label: 'Leave out', options: ['any words or lettering', 'people', 'crowded backgrounds'] },
      ], template: "Create an image of {subject}, {place}. Lighting: {light}. Style: {style}. Leave out: {avoid}.", checklist: ["Somebody else could sketch it from your words", "The style describes materials or technique, not a living artist's name", "It contains no real person"] },
      { id: 'camera', stage: 'reflect', type: 'trueFalse', statement: "A realistic AI image proves that a similar scene happened somewhere.", answer: false, explanation: "The model aims for pixels that look plausible. It has no record of an event behind them. Realistic is a style, not evidence, so ask where a picture came from.", hints: ["What did the image start as?"] },
      { id: 'hands', stage: 'reflect', type: 'reflection', question: "Image makers have often struggled with things like written signs or the number of fingers on a hand. Using what you know about noise removal, why might that be?", starters: ["The model aims for…, not…", "A small mistake in a hand…"], minWords: 15 },
      { id: 'picture-talk', stage: 'reflect', type: 'parentDiscussion', question: "When you see a surprising picture online, what would each of you check before you believed it or shared it?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "During training, what is a diffusion model asked to predict?", options: [
        { id: 'a', text: "The name of the person who took the picture" }, { id: 'b', text: "The next word of the caption" }, { id: 'c', text: "The noise that was added to a picture" },
      ], answer: 'c', explanation: "We add the noise ourselves, so the right answer is known. That is what makes it possible to measure the loss.", hints: ["Which of these did the trainers put there on purpose?"] },
      { id: 'q2', type: 'trueFalse', statement: "The same prompt can lead to different pictures because the starting static can be different.", answer: true, explanation: "The random start shapes what settles out of it. If the same model, settings and starting noise are used again, the result is normally the same or very nearly so.", hints: ["What does the model begin with, and is it always identical?"] },
      { id: 'q3', type: 'multipleChoice', question: "In your Python strip, pixel 1 is 6, the predicted noise is -4 and the amount is 0.5. What is the new pixel?", options: [
        { id: 'a', text: '4' }, { id: 'b', text: '10' }, { id: 'c', text: '2' }, { id: 'd', text: '8' },
      ], answer: 'd', explanation: "6 − 0.5 × (−4) = 6 + 2 = 8. The noise had made the pixel too dark, so cleaning raises it. An answer of 4 comes from losing the minus sign.", hints: ["Taking away a negative number moves which way?"] },
      { id: 'q4', type: 'multipleChoice', question: "Why is a diffusion model not simply pasting together stored photos?", options: [
        { id: 'a', text: "It keeps every photo but hides them from its users" }, { id: 'b', text: "It stores learned weights and uses them to shape noise" }, { id: 'c', text: "It has artists who draw each request" },
      ], answer: 'b', explanation: "What is kept after training is numbers, not an album. Even so, models can sometimes reproduce pictures that are very close to training images, which is one reason people argue about their use.", hints: ["What does training change inside any model?"] },
    ],
    parentQuestion: "How can taking noise away create a picture that never existed before?",
  },
  // ------------------------------------------------------------------ 85
  {
    number: 85,
    description: "A pupil quotes a book that does not exist, and the AI that suggested it sounded completely sure. Find out why language models invent things and how to catch them.",
    objectives: ["Explain why a language model can produce false statements that sound confident", "Pick out the details that most need checking", "Write a request and a checking plan that reduce the risk"],
    skills: ['critical-thinking', 'ai-literacy', 'safety'],
    blocks: [
      { id: 'missing-book', stage: 'discover', type: 'story', title: 'The book nobody could find', panels: [
        { text: "Ebuka's report on weaver birds is nearly finished. An AI helper has given him a perfect source: a title, an author, a year and a page number." },
        { speaker: 'Librarian', text: "I have looked in the catalogue twice. There is no such book. I cannot find that author either." },
        { speaker: 'Ebuka', text: "But it gave me the page number." },
        { speaker: 'Librarian', text: "Yes. That is what worries me." },
      ] },
      { id: 'page-guess', stage: 'discover', type: 'multipleChoice', question: "What is the most likely reason the AI gave a page number for a book that does not exist?", options: [
        { id: 'a', text: "It wanted to trick Ebuka" }, { id: 'b', text: "The book was real once, but every copy has been lost" }, { id: 'c', text: "A librarian deleted the record before Ebuka arrived" }, { id: 'd', text: "References usually have page numbers, so one fitted the pattern" },
      ], answer: 'd', explanation: "It produced text shaped like a reference. Titles, authors, years and page numbers normally appear together, so it supplied all four. Wanting to trick someone needs intentions, and a model has none.", hints: ["Remember what a language model calculates at each step.", "What do real references nearly always look like?"] },
      { id: 'why-invent', stage: 'understand', type: 'richText', body: "An invented statement that an AI presents as fact is called a **hallucination**. The word is borrowed from medicine and is not a perfect fit, since the model does not see or imagine anything. Some people prefer ‘confabulation’, or simply ‘making things up’.\n\nIt grows out of next-token prediction. The model continues text in a *likely* way. When it has met a fact many times, the likely continuation is usually true. When the fact is rare, missing or recent, the model can still find a likely-sounding continuation. The sentences look just as smooth either way." },
      { id: 'tone', stage: 'understand', type: 'trueFalse', statement: "You can usually spot an invented detail because the AI's writing becomes hesitant there.", answer: false, explanation: "Smooth writing comes from the same process whether the content is true or not. Some systems are trained to say when they are unsure, and that helps, but a confident tone is never proof.", hints: ["Did Ebuka's source sound unsure?"] },
      { id: 'help', stage: 'understand', type: 'richText', body: "Can it be fixed? It can be **reduced**, though not switched off.\n\n- Letting the system look up trusted documents before answering helps. It can still misread them.\n- Training a model to say ‘I don't know’ helps. It will not always say it when it should.\n- Asking for sources helps only if you **open** them. A source can be invented too.\n\nRisk is highest for exact details: names, dates, numbers, quotations, references, and anything about small places or recent events." },
      { id: 'river', stage: 'experiment', type: 'simulation', title: 'Check the river report', instructions: "Here is a prepared answer that mixes true statements with invented ones. Flag **every invented sentence** and leave the true ones alone. Use an atlas or a geography book if you have one, and look for details that seem oddly exact.", setup: { simulation: 'hallucination', config: {
        question: "Tell me about the place where the River Niger and the River Benue meet.", sentences: [
          { text: "The two rivers meet at Lokoja, in Kogi State.", invented: false, check: "True. Any map of Nigeria shows this meeting point." },
          { text: "The meeting point was first mapped in 1791 by a fisherman named Tunde Okpara-Lawal.", invented: true, check: "Invented. A full name and an exact year look convincing, but no source supports them." },
          { text: "From there, the river flows south towards the sea through the Niger Delta.", invented: false, check: "True. An atlas shows the river reaching the Gulf of Guinea through the delta." },
          { text: "Before reaching Nigeria, the Niger passes through other countries, including Mali and Niger.", invented: false, check: "True. You can trace it on a map of West Africa." },
          { text: "The ‘West African Rivers Handbook’, page 212, says the water there changes colour every forty days.", invented: true, check: "Invented. The book, the page and the forty days were all made up for this exercise." },
          { text: "A place where two rivers join is called a confluence.", invented: false, check: "True. A dictionary confirms it." },
        ] } }, takeaway: "The invented sentences were the most precise ones. Exact details feel like proof, but they are only claims until you find them somewhere independent.", hints: ["Which sentences could you confirm with nothing but a map or a dictionary?", "Be careful with details that would be very hard for anybody to have recorded."] },
      { id: 'sort-risk', stage: 'experiment', type: 'dragDrop', prompt: "You asked an AI to help with a school talk. Which parts must be checked against another source before you use them?", categories: [{ id: 'check', label: 'Check before using' }, { id: 'ownjudge', label: 'Judge it yourself' }], items: [
        { id: 'a', text: "A quotation from a named scientist", category: 'check' }, { id: 'b', text: "Three possible titles for your talk", category: 'ownjudge' }, { id: 'c', text: "The year a bridge was opened", category: 'check' }, { id: 'd', text: "A suggestion to begin with a question", category: 'ownjudge' }, { id: 'e', text: "How much of a medicine is safe", category: 'check' }, { id: 'f', text: "A funnier way to say your last sentence", category: 'ownjudge' },
      ], explanation: "Facts can be wrong, so they need a source. Titles, structure and style are choices, and you are the judge. For medicine, the check must be a health worker or the official leaflet, never another chatbot.", hints: ["Could this item be false, or only good or bad?"] },
      { id: 'safer-prompt', stage: 'create', type: 'promptBuilder', instructions: "Build a request that leaves less room for invention, then use the checklist to plan what you would do with the answer.", fields: [
        { id: 'topic', label: 'Topic', options: ['how weaver birds build nests', 'why harmattan is dusty', 'how a suspension bridge stays up'] }, { id: 'source', label: 'Material you supply', options: ['the textbook page I paste below', 'my class notes below', 'the two articles below'] }, { id: 'unsure', label: 'If the answer is not there', options: ['say that the text does not cover it', 'list it as a question for me to look up'] },
      ], template: "Explain {topic}, using only {source}. After each point, quote the words that support it. If something is not in the text, {unsure}.", checklist: ["I will compare each quoted line with the original text", "I know which other source I would use for a second check", "I will not use any fact I could not confirm"] },
      { id: 'ebuka-next', stage: 'reflect', type: 'reflection', question: "Ebuka's report is due tomorrow and the source is not real. What should he do, and what should he write if he cannot confirm a fact in time?", starters: ["First he should…", "If he cannot confirm it…"], minWords: 18 },
      { id: 'confident', stage: 'reflect', type: 'parentDiscussion', question: "Have either of you believed something because it was said with great confidence? What gave it away in the end?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "Which question is a language model most at risk of answering with something invented?", options: [
        { id: 'a', text: "Who was the head teacher of a small village school in 1974?" }, { id: 'b', text: "What is the capital city of France, and which river runs through it?" }, { id: 'c', text: "What do plants need to grow?" },
      ], answer: 'a', explanation: "Rare, local and exact: there is probably little or nothing about it in the training text, yet a name is easy to generate. The other two facts appear in countless texts.", hints: ["Which fact would have been written about least?"] },
      { id: 'q2', type: 'trueFalse', statement: "If an AI gives a web link or a book title with its answer, the answer has been verified.", answer: false, explanation: "The source may not exist, or may say something different. It counts as verified only after you have opened it and found the claim.", hints: ["What did the librarian find?"] },
      { id: 'q3', type: 'multipleChoice', question: "A tool now searches trusted documents before it answers. What is the fairest statement?", options: [
        { id: 'a', text: "Its answers no longer need checking, since documents are facts" }, { id: 'b', text: "Searching makes no difference" }, { id: 'c', text: "It should invent less, but can still misread what it found" }, { id: 'd', text: "It has stopped being a language model" },
      ], answer: 'c', explanation: "Grounding answers in documents reduces mistakes without removing them. The writing step is still prediction.", hints: ["Look for the answer between ‘useless’ and ‘perfect’."] },
      { id: 'q4', type: 'ordering', prompt: "Put this checking routine in order.", items: ["Pick out the exact claims in the answer", "Look for each claim in an independent source", "Compare what the source says with the AI's wording", "Correct or remove whatever you could not confirm"], explanation: "You need to know the claims before you search, find a source before you compare, and compare before you decide what stays.", hints: ["What do you need before you can search for anything?"] },
    ],
    parentQuestion: "Why can an AI sound completely sure about something it has made up?",
  },
];
