import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  // ------------------------------------------------------------------ 36
  {
    number: 36,
    description: "Learn to ask questions that open a topic up, and spot the ones that push for the answer you already want.",
    objectives: [
      "Tell open, closed and leading questions apart",
      "Rewrite a leading question so that it is fair",
      "Use a follow-up question to go deeper",
    ],
    skills: ['prompting', 'critical-thinking'],
    blocks: [
      {
        id: 'interview', stage: 'discover', type: 'story', title: "The shortest interview in Aba",
        panels: [
          { text: "Obinna is interviewing a shoemaker for the class newspaper." },
          { speaker: 'Obinna', text: "Do you like making shoes?" },
          { speaker: 'Shoemaker', text: "Yes." },
          { speaker: 'Obinna', text: "Is it hard?" },
          { speaker: 'Shoemaker', text: "Sometimes." },
          { text: "Obinna looks at his notebook. He has two words and a whole page to fill." },
        ],
      },
      {
        id: 'rescue', stage: 'discover', type: 'multipleChoice',
        question: "Which question would fill the most of Obinna's page?",
        options: [
          { id: 'years', text: "Have you been doing this for long?" },
          { id: 'worst', text: "What happened on the day a shoe went most badly wrong?" },
          { id: 'leather', text: "Is this leather?" },
        ],
        answer: 'worst',
        explanation: "It cannot be answered with one word. It asks for a story, and only the shoemaker can tell it.",
        hints: ["Answer each one aloud as the shoemaker. Which answer is longest?"],
      },
      { id: 'kinds', stage: 'understand', type: 'richText', body: "A **closed question** has a short, fixed answer: *How many bones are in an adult's hand?* Use one when you need a single fact.\n\nAn **open question** invites explanation: *How do the bones in a hand work together when we write?* It often begins with how, why or what.\n\nNeither kind is better. They are different tools, like a needle and a shovel. Trouble starts when you pick the wrong one. Ask an AI tool “Is exercise good?” and you may get little more than yes. Ask “What changes in the body during ten minutes of skipping?” and there is something to learn from." },
      { id: 'closed-use', stage: 'understand', type: 'trueFalse', statement: "Closed questions are always bad questions.", answer: false, explanation: "“What time does the bus leave?” is closed, and a long explanation would only make you miss the bus.", hints: ["Can you think of a moment when you want a one-word answer?"] },
      { id: 'leading', stage: 'understand', type: 'richText', body: "A **leading question** hides an opinion inside it. “*Why are cats better than dogs?*” has already decided.\n\nPeople often notice and argue. AI tools often go along with it, because text that follows such a question usually agrees with it. You get a tidy list of reasons, and it is easy to think you have proved something. Ask the opposite question and you may get an equally tidy list for dogs.\n\nTo be fair, take the opinion out: “*How do cats and dogs compare as pets for a small flat?*” You can also ask for the other side: “*What would someone who disagrees say?*”" },
      {
        id: 'label-q', stage: 'experiment', type: 'simulation', title: "Question inspector",
        instructions: "Label each question. Look for a hidden opinion first. If there is none, ask whether a word or a number would be enough to answer it.",
        setup: {
          simulation: 'data-labelling',
          config: {
            question: "What kind of question is this?",
            labels: ["Open", "Closed", "Leading"],
            items: [
              { text: "How does a seed know which way is up?", label: "Open", why: "The answer needs an explanation, and no opinion is hidden in it." },
              { text: "Why is football the only sport worth playing?", label: "Leading", why: "It has already decided that other sports are not worth playing." },
              { text: "In which state is Zuma Rock?", label: "Closed", why: "One name answers it." },
              { text: "Don't you agree that homework is useless?", label: "Leading", why: "“Don't you agree” pushes you towards yes." },
              { text: "What might a city do with its old tyres?", label: "Open", why: "There are many possible answers." },
              { text: "Is a whale a fish?", label: "Closed", why: "It can be answered with one word: no." },
            ],
            targetAccuracy: 0.83,
          },
        },
        takeaway: "A leading question may start with “why”, just like an open one. The first word is a clue, and the hidden opinion is the proof.",
        hints: ["Could someone who disagrees answer the question without first objecting to it?"],
      },
      {
        id: 'make-fair', stage: 'experiment', type: 'matching', prompt: "Match each leading question to its fair version.",
        pairs: [
          { left: "Why is village life boring?", right: "What do people enjoy and dislike about living in a village?" },
          { left: "Why should phones be banned in school?", right: "What are the arguments for and against phones in school?" },
          { left: "How badly does sugar ruin your life?", right: "What does eating a lot of sugar do to the body?" },
        ],
        explanation: "The fair versions keep the topic and remove the verdict. They leave room for an answer you did not expect.",
        hints: ["Match the topics, then see which judging words have gone."],
      },
      {
        id: 'question-kit', stage: 'create', type: 'promptBuilder',
        instructions: "Build a pair: an open question and the follow-up you would send next. A follow-up should dig into the first answer, not change the subject.",
        fields: [
          { id: 'start', label: "How will you open?", options: ["What would change if we lost", "What is surprising about", "What do people often get wrong about"] },
          { id: 'topic', label: "What are you curious about?", options: ["the moon", "a beehive", "a city's water supply", "an old language"] },
          { id: 'follow', label: "Your follow-up", options: ["Which part of that are experts still unsure about?", "Can you give me one real example of that?", "What would someone who disagrees say?"] },
        ],
        template: "First: {start} {topic}?\nThen: {follow}",
        checklist: ["The first question cannot be answered with yes or no", "There is no hidden opinion", "The follow-up would take me deeper"],
      },
      { id: 'curious', stage: 'reflect', type: 'reflection', question: "Write one question you have wondered about for a long time. Is it open, closed or leading?", starters: ["I have always wondered…"], minWords: 10 },
      { id: 'talk', stage: 'reflect', type: 'parentDiscussion', question: "Interview a parent about their life at your age, using only open questions. What did you learn that was new?", tip: "If an answer is short, try “What was that like?”" },
    ],
    quiz: [
      { id: 'q1', type: 'matching', prompt: "Match each kind of question to an example.", pairs: [{ left: "Open", right: "How do bridges carry heavy lorries?" }, { left: "Closed", right: "How long is this bridge in metres?" }, { left: "Leading", right: "Why are bridges a waste of money?" }], explanation: "Two of these start with “how”, but one needs an explanation and the other only a number.", hints: ["Which one contains a judgement?"] },
      { id: 'q2', type: 'multipleChoice', question: "An AI tool gives you five reasons why mornings are the best time to study. You had asked, “Why are mornings the best time to study?” What should you conclude?", options: [{ id: 'a', text: "Mornings are proved to be best" }, { id: 'b', text: "The tool prefers mornings" }, { id: 'c', text: "My question asked for one side, so I should ask for the other too" }], answer: 'c', explanation: "The question had already decided. A tool has no favourite time, and a list of reasons for one side is not proof.", hints: ["What would it have said if you had asked about evenings?"] },
      { id: 'q3', type: 'multipleChoice', question: "You need to know the boiling point of water at sea level in degrees Celsius. Which question suits the job?", options: [{ id: 'a', text: "At sea level, at what temperature in Celsius does water boil?" }, { id: 'b', text: "What are your thoughts about hot water?" }, { id: 'c', text: "Why is boiling water so amazing?" }], answer: 'a', explanation: "You want one number, so a precise closed question is the right tool.", hints: ["Needle or shovel?"] },
      { id: 'q4', type: 'trueFalse', statement: "“What would someone who disagrees say?” is a useful follow-up when you want a fair picture.", answer: true, explanation: "It asks for the side that your first question may have left out.", hints: ["Which questions bring out only one side?"] },
    ],
    parentQuestion: "Can you turn “Why is rice better than yam?” into a fair question?",
  },

  // ------------------------------------------------------------------ 37
  {
    number: 37,
    description: "Put a smooth, confident answer on trial, and find the sentences that were made up.",
    objectives: [
      "Explain why AI tools can state invented facts",
      "Pick out the claims in an answer that need checking",
      "Compare claims with trusted sources",
    ],
    skills: ['critical-thinking', 'ai-literacy'],
    blocks: [
      {
        id: 'which-made-up', stage: 'discover', type: 'multipleChoice',
        question: "One of these was made up for this lesson. Which do you think it is?",
        options: [
          { id: 'octopus', text: "An octopus has three hearts" },
          { id: 'goats', text: "In 1962, Professor Adaeze Flint showed that goats can read road signs" },
          { id: 'honeycomb', text: "Bees build honeycomb out of six-sided cells" },
        ],
        answer: 'goats',
        explanation: "The invented one has a year, a title and a full name. Details like these make a claim sound checked, even when nobody checked it.",
        hints: ["An exact date is not the same as proof.", "Which one would be hardest to find in a science book?"],
      },
      { id: 'halluc', stage: 'understand', type: 'richText', body: "When an AI tool states something false or invented as if it were a fact, people call it a **hallucination**.\n\nIt is not lying. Lying means knowing the truth and hiding it. A generative AI tool predicts words that fit well together, and “In 1962, Professor…” fits very well in a sentence about research. Fitting is not the same as being true.\n\nThe tool uses the same smooth voice for right and wrong answers. So **how sure it sounds tells you nothing about whether it is correct**." },
      { id: 'sure', stage: 'understand', type: 'trueFalse', statement: "If an answer includes exact dates and names, you can skip checking it.", answer: false, explanation: "Exact details are often the very things that are invented. They are also the easiest to check, so start with them.", hints: ["Think about Professor Flint."] },
      { id: 'steps', stage: 'understand', type: 'richText', body: "A fact checker works like this:\n\n1. **Split** the answer into single claims.\n2. **Underline** names, numbers, dates and words like “first”, “only” and “longest”.\n3. **Look up** each one somewhere that did not come from the same AI tool: a textbook, an atlas, an encyclopedia, a teacher.\n4. **Use two sources** when it matters.\n\nAsking the same tool “Are you sure?” is not a check. It may say sorry and change a correct answer, or repeat a wrong one." },
      { id: 'shelf', stage: 'experiment', type: 'richText', body: "**Your reference shelf.** Use these notes for the trial below.\n\n- *From an atlas:* The River Niger rises in the highlands of Guinea. It flows through Mali, Niger and Nigeria, and forms part of the border of Benin. It meets the River Benue at Lokoja and reaches the sea through the Niger Delta.\n- *From an encyclopedia:* Africa's longest river is the Nile. The Congo is second and the Niger is third. Part of the Niger spreads out into a huge inland delta in Mali." },
      {
        id: 'trial', stage: 'experiment', type: 'simulation', title: "The answer on trial",
        instructions: "Here is a **prepared** answer to a question about the River Niger. Compare every sentence with your reference shelf. Flag the ones that are wrong or that nothing on the shelf supports.",
        setup: {
          simulation: 'hallucination',
          config: {
            question: "Tell me about the River Niger.",
            sentences: [
              { text: "The River Niger begins in the highlands of Guinea.", invented: false, check: "The atlas says the river rises there." },
              { text: "It is the longest river in Africa.", invented: true, check: "The encyclopedia puts the Nile first and the Niger third." },
              { text: "It meets the River Benue at Lokoja.", invented: false, check: "The atlas names Lokoja as the meeting point." },
              { text: "A fisherman called Captain Boro Waters drew the first map of it in 1790.", invented: true, check: "We made him up. Nothing on the shelf mentions him, and a name with a date needs a source." },
              { text: "In Mali, the river spreads out into an inland delta.", invented: false, check: "The encyclopedia describes this delta." },
              { text: "It flows into the sea through the Niger Delta.", invented: false, check: "The atlas confirms it." },
            ],
          },
        },
        takeaway: "You found two different faults. One claim was contradicted by a source. The other had no source at all, and that is a reason not to repeat it.",
        hints: ["Start with “longest”, and with any name that is new to you.", "An unusual sentence may still be true. Look for it on the shelf."],
      },
      {
        id: 'where-check', stage: 'experiment', type: 'dragDrop', prompt: "You want to check an AI answer about a historical event. Which of these would count as a real check?",
        categories: [{ id: 'good', label: "A real check" }, { id: 'weak', label: "Not a real check" }],
        items: [
          { id: 'a', text: "Looking it up in a history textbook", category: 'good' },
          { id: 'b', text: "Asking the same AI tool whether it is sure", category: 'weak' },
          { id: 'c', text: "Asking a history teacher where to look", category: 'good' },
          { id: 'd', text: "Noticing that the answer is well written", category: 'weak' },
          { id: 'e', text: "Finding the same date in a museum guide", category: 'good' },
          { id: 'f', text: "Seeing that a friend copied the same answer", category: 'weak' },
        ],
        explanation: "A real check brings in evidence from somewhere else. Your friend's copy came from the same answer, so it adds nothing new.",
        hints: ["Is the evidence independent of the first answer?"],
      },
      { id: 'report', stage: 'create', type: 'reflection', question: "Write a short note to the person who used the River Niger answer. Tell them what to remove and how you know.", starters: ["Please remove the sentence about…", "I checked it in…"], minWords: 15 },
      { id: 'habit', stage: 'reflect', type: 'reflection', question: "When is it worth spending five minutes checking, and when is a quick answer enough?", starters: ["I would always check…"], minWords: 10 },
      { id: 'talk', stage: 'reflect', type: 'parentDiscussion', question: "Has anyone in the family ever passed on a message that turned out to be false? What would have given it away?", tip: "Share one of your own, so that it is not embarrassing." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "Why do generative AI tools sometimes produce invented facts?", options: [{ id: 'a', text: "They enjoy tricking people" }, { id: 'b', text: "They predict words that fit, and words that fit can be false" }, { id: 'c', text: "They are always out of battery" }, { id: 'd', text: "They only work at night" }], answer: 'b', explanation: "Nothing in word prediction guarantees truth. The tool has no wish to trick anyone.", hints: ["What is the tool really doing when it writes?"] },
      { id: 'q2', type: 'multipleChoice', question: "Which claim should you check first before putting it in a report?", options: [{ id: 'a', text: "“Birds are interesting.”" }, { id: 'b', text: "“Many people like watching birds.”" }, { id: 'c', text: "“Some birds sing in the morning.”" }, { id: 'd', text: "“In 1911 a parrot crossed the Atlantic in nine days.”" }], answer: 'd', explanation: "It has a date, a number and a surprising event. All three can be checked, and all three would look bad if they were wrong.", hints: ["Look for the things a fact checker underlines."] },
      { id: 'q3', type: 'trueFalse', statement: "A hallucination is the same as a lie.", answer: false, explanation: "A liar knows the truth. An AI tool does not know that what it wrote is false.", hints: ["What must someone know in order to lie?"] },
      { id: 'q4', type: 'ordering', prompt: "Put the fact checker's work in order.", items: ["Split the answer into single claims", "Underline names, numbers and dates", "Look them up in another source", "Remove or correct what failed"], explanation: "You cannot correct a claim until you have found it and looked it up.", hints: ["What do you need before you can look anything up?"] },
    ],
    parentQuestion: "How can an answer sound completely sure and still be wrong?",
  },

  // ------------------------------------------------------------------ 38
  {
    number: 38,
    description: "Collect, read and question a small table of data, and find the entry that cannot be right.",
    objectives: [
      "Read rows, columns and values in a table",
      "Tell number data from category data",
      "Spot errors and unfair samples",
    ],
    skills: ['data', 'critical-thinking'],
    blocks: [
      { id: 'snack-table', stage: 'discover', type: 'richText', body: "Simi sells snacks at break and keeps a notebook.\n\n- **Monday:** sunny, puff-puff, 42 sold\n- **Tuesday:** rainy, puff-puff, 15 sold\n- **Wednesday:** sunny, chin chin, 38 sold\n- **Thursday:** rainy, chin chin, 12 sold\n- **Friday:** sunny, puff-puff, 400 sold\n\nThere are 120 pupils at her school." },
      {
        id: 'odd-entry', stage: 'discover', type: 'multipleChoice', question: "Which entry would you ask Simi about first?",
        options: [
          { id: 'tue', text: "Tuesday, because 15 is a small number" },
          { id: 'wed', text: "Wednesday, because the snack changed" },
          { id: 'fri', text: "Friday, because of the number sold" },
        ],
        answer: 'fri',
        explanation: "400 snacks for 120 pupils would be more than three each, when a good day is about 40. Perhaps she meant 40 and wrote one zero too many. We cannot be sure until we ask her.",
        hints: ["Compare the numbers with each other, then with the size of the school."],
      },
      { id: 'what-data', stage: 'understand', type: 'richText', body: "**Data** is recorded information: numbers, words, pictures, sounds. Simi's notebook is data because she wrote down the same things in the same way each day.\n\nIn a table, each **row** is one thing you recorded, here one day. Each **column** is one fact about it: weather, snack, number sold. One single box holds a **value**.\n\nColumns come in two main kinds. **Number data** can be measured or counted, such as 42 sold. **Category data** puts things into groups, such as sunny or rainy. You can add up numbers. You cannot add up weather, but you can count how many days were rainy." },
      {
        id: 'num-cat', stage: 'understand', type: 'dragDrop', prompt: "Number data or category data? One of these is a trap.",
        categories: [{ id: 'num', label: "Number data" }, { id: 'cat', label: "Category data" }],
        items: [
          { id: 'a', text: "Height of a maize plant in centimetres", category: 'num' },
          { id: 'b', text: "Colour of a keke", category: 'cat' },
          { id: 'c', text: "Minutes spent waiting for a bus", category: 'num' },
          { id: 'd', text: "The number on a footballer's shirt", category: 'cat' },
          { id: 'e', text: "Favourite fruit", category: 'cat' },
          { id: 'f', text: "Goals scored in a match", category: 'num' },
        ],
        explanation: "The shirt number is the trap. It uses digits, but it is only a label. Adding shirt 7 to shirt 10 does not give you anything.",
        hints: ["Would it make sense to add two of them together?"],
      },
      { id: 'sample', stage: 'understand', type: 'richText', body: "Data can be recorded perfectly and still mislead you.\n\nSuppose you ask the football club which sport the whole school likes best. Football wins by miles. Every answer is honest, yet the result is wrong for the school, because you asked only one kind of person. The people you ask are called a **sample**, and a fair sample is mixed like the whole group.\n\nThis matters for AI. Machine learning finds patterns in data. If the data has mistakes in it or leaves people out, the patterns will carry the same faults." },
      {
        id: 'fair-sample', stage: 'experiment', type: 'multipleChoice', question: "You want to know how pupils across a school of 300 travel in the morning. Whom should you ask?",
        options: [
          { id: 'bus', text: "Everyone standing at the bus stop" },
          { id: 'mix', text: "Five pupils picked by lucky dip from every class" },
          { id: 'friends', text: "Your six closest friends" },
          { id: 'early', text: "The first twenty pupils through the gate" },
        ],
        answer: 'mix',
        explanation: "A lucky dip in every class gives walkers, riders, early birds and latecomers a chance to be chosen. The bus stop would leave out everyone who walks.",
        hints: ["For each group, ask who is missing."],
      },
      {
        id: 'vocab', stage: 'experiment', type: 'matching', prompt: "Use Simi's notebook. Match each word to its example.",
        pairs: [
          { left: "A row", right: "Everything recorded about Tuesday" },
          { left: "A column", right: "The weather on all five days" },
          { left: "A value", right: "The 38 written for Wednesday" },
          { left: "A possible error", right: "400 sold in a school of 120" },
        ],
        explanation: "A row follows one day across. A column follows one fact through every day.",
        hints: ["Which one is about a single day? Which covers every day?"],
      },
      {
        id: 'conclude', stage: 'experiment', type: 'multipleChoice', question: "Leave Friday out. What do the other four days really show?",
        options: [
          { id: 'less', text: "On these days, Simi sold fewer snacks when it rained" },
          { id: 'hate', text: "Pupils hate snacks when it rains" },
          { id: 'always', text: "Rain will always cut her sales to 15 or less" },
        ],
        answer: 'less',
        explanation: "Sunny days had 42 and 38, rainy days 15 and 12. That is all we know. The data does not say what pupils feel, and four days cannot tell us about “always”.",
        hints: ["Which sentence says only what the numbers say?"],
      },
      { id: 'plan-survey', stage: 'create', type: 'reflection', question: "Plan a small survey. Write your question, two columns you would record, and how you would make your sample fair. Do not collect names.", starters: ["I want to find out…", "My columns would be…", "To be fair, I would ask…"], minWords: 20 },
      { id: 'numbers-hide', stage: 'reflect', type: 'reflection', question: "Think of something important about your day that a table of numbers would miss. Could you record it in another way?", starters: ["A table would not show…"], minWords: 10 },
      { id: 'talk', stage: 'reflect', type: 'parentDiscussion', question: "Count something together for five minutes, such as the colours of passing vehicles. Would the same count at midnight look the same?", tip: "Keep a tally with four strokes and a line through them." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "A table lists 20 books, with title, pages and topic for each. What is one row?", options: [{ id: 'a', text: "All the facts about one book" }, { id: 'b', text: "The pages of every book" }, { id: 'c', text: "The word “topic”" }], answer: 'a', explanation: "Each row records one thing, here one book. The pages of every book would be a column.", hints: ["What was one row in Simi's notebook?"] },
      { id: 'q2', type: 'trueFalse', statement: "A house number is written in digits, but it works as a label rather than an amount.", answer: true, explanation: "House 12 is not twice as much house as house 6.", hints: ["Remember the footballer's shirt."] },
      { id: 'q3', type: 'multipleChoice', question: "A weather table for Sokoto shows 34, 36, 35, 3 and 37 degrees. What is the best first step?", options: [{ id: 'a', text: "Delete the whole table" }, { id: 'b', text: "Write that it was freezing on day four" }, { id: 'c', text: "Mark the 3 and ask whoever recorded it" }, { id: 'd', text: "Change it to 35 and tell nobody" }], answer: 'c', explanation: "It is probably a slip, but you do not know the real value. Quietly inventing one would be a new mistake.", hints: ["Do you know for certain what the value should be?"] },
      { id: 'q4', type: 'multipleChoice', question: "A voice tool was trained mostly on recordings of adults. What problem would you expect?", options: [{ id: 'a', text: "It will refuse to switch on" }, { id: 'b', text: "It may make more mistakes with children's voices" }, { id: 'c', text: "It will speak more quietly" }], answer: 'b', explanation: "Its sample left children out, so it had few examples of voices like theirs.", hints: ["Who was missing from the sample?"] },
    ],
    parentQuestion: "Why would asking only the football club give a wrong answer about the whole school?",
  },

  // ------------------------------------------------------------------ 39
  {
    number: 39,
    description: "Sort, group and filter a jumble until the answer you need is easy to see.",
    objectives: [
      "Choose between sorting, grouping and filtering",
      "Organise the same items in more than one way",
      "See why a dividing line can leave a few items on the wrong side",
    ],
    skills: ['data', 'logic'],
    blocks: [
      {
        id: 'spare-parts', stage: 'discover', type: 'story', title: "Four hundred little drawers",
        panels: [
          { text: "Alhaji Garba sells spare parts from a wall of small drawers in Kaduna. A customer asks for an 8 mm bolt. He has it in five seconds." },
          { text: "One night his nephew “tidies” the shop. The drawers now look beautiful, arranged by colour." },
          { text: "In the morning a customer asks for an 8 mm bolt. Twenty minutes later they are still looking." },
        ],
      },
      { id: 'what-wrong', stage: 'discover', type: 'reflection', question: "The shop was neat both times. So why did it stop working?", starters: ["Customers ask for…"], minWords: 6 },
      { id: 'three-moves', stage: 'understand', type: 'richText', body: "There are three basic ways to organise information.\n\n- **Sort**: put everything in order. Smallest to largest, A to Z, oldest to newest.\n- **Group**: put things that share something together. All the bolts here, all the washers there.\n- **Filter**: show only what matches and hide the rest for now. *Only bolts that are 8 mm.*\n\nThe nephew did group the parts. He grouped them by something nobody asks for. So begin with the question people will ask, then choose the order that answers it." },
      {
        id: 'which-move', stage: 'understand', type: 'matching', prompt: "Match each question to the move that answers it fastest.",
        pairs: [
          { left: "Who finished the race first, second and third?", right: "Sort by finishing time" },
          { left: "Which library books are about space?", right: "Filter by topic" },
          { left: "How many children chose each fruit?", right: "Group by fruit and count" },
        ],
        explanation: "Ranking needs an order. Finding matches needs a filter. Counting how many of each kind needs groups.",
        hints: ["Look for “first”, “which are” and “how many of each”."],
      },
      {
        id: 'sort-dates', stage: 'experiment', type: 'ordering', prompt: "Sort these bus departures from earliest to latest. They use the 24-hour clock.",
        items: ["06:45", "09:05", "09:50", "13:15", "18:30"],
        explanation: "Compare hours first, and look at the minutes only when the hours are equal. 09:05 and 09:50 share an hour, so the minutes decide.",
        hints: ["Two of them have the same hour. What do you compare next?"],
      },
      {
        id: 'group-two', stage: 'experiment', type: 'dragDrop', prompt: "A family is packing for a move. Group the items by the ROOM they will go into, not by what they are made of.",
        categories: [{ id: 'kitchen', label: "Kitchen" }, { id: 'bed', label: "Bedroom" }, { id: 'out', label: "Yard" }],
        items: [
          { id: 'a', text: "Metal cooking pot", category: 'kitchen' },
          { id: 'b', text: "Metal wheelbarrow", category: 'out' },
          { id: 'c', text: "Cotton bedsheet", category: 'bed' },
          { id: 'd', text: "Wooden spoon", category: 'kitchen' },
          { id: 'e', text: "Mosquito net for sleeping", category: 'bed' },
          { id: 'f', text: "Garden hoe", category: 'out' },
        ],
        explanation: "By material, the pot and the wheelbarrow would share a box. By room, they part. Both ways are correct, but only one helps people unpack.",
        hints: ["Ignore the material. Where will it be used?"],
      },
      { id: 'line', stage: 'experiment', type: 'richText', body: "Sometimes you group by drawing a line through numbers: below it goes here, above it goes there. Real things rarely split perfectly. A farmer may send big mangoes to the market and small ones for juice. Yet one big mango is bruised, so an expert sends it for juice. No line based on weight can know that.\n\nAn AI tool that sorts things may use far more than one measurement, but the lesson holds: it only knows about what was measured." },
      {
        id: 'mango-line', stage: 'experiment', type: 'simulation', title: "Draw the mango line",
        instructions: "Each mango has a weight and a label chosen by an expert. Move the line to get at least 8 of the 9 on the right side. Then find the one that no sensible line can fix.",
        setup: {
          simulation: 'classification',
          config: {
            feature: "Weight", lowLabel: "Juice", highLabel: "Market", min: 100, max: 600, unit: "g",
            items: [
              { name: "Mango A", value: 150, label: 'low' },
              { name: "Mango B", value: 190, label: 'low' },
              { name: "Mango C", value: 230, label: 'low' },
              { name: "Mango D", value: 260, label: 'low' },
              { name: "Mango E", value: 340, label: 'high' },
              { name: "Mango F", value: 390, label: 'high' },
              { name: "Mango G (bruised)", value: 430, label: 'low' },
              { name: "Mango H", value: 480, label: 'high' },
              { name: "Mango J", value: 550, label: 'high' },
            ],
            targetAccuracy: 0.88,
          },
        },
        takeaway: "Weight works for eight mangoes. The bruised one needs a second piece of information, so the farmer should record “bruised: yes or no” as well.",
        hints: ["Look for the widest empty space between the two labels.", "Moving the line to rescue the bruised mango will cost you others."],
      },
      { id: 'organise-mine', stage: 'create', type: 'reflection', question: "Choose a jumble you know, such as a toolbox, a school bag or a market stall. Say what question people ask most, and how you would sort, group or filter to answer it.", starters: ["People usually need to find…", "So I would group by…"], minWords: 18 },
      { id: 'one-more-column', stage: 'reflect', type: 'reflection', question: "The farmer needed one extra fact about each mango. What extra fact would make your own sorting better?", starters: ["I would also record…"], minWords: 8 },
      { id: 'talk', stage: 'reflect', type: 'parentDiscussion', question: "Pick one shelf or cupboard at home. What is it organised by now, and would another way suit us better?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "You have 200 contacts and want to see only those who live in Uyo. Which move do you need?", options: [{ id: 'a', text: "Sort" }, { id: 'b', text: "Delete" }, { id: 'c', text: "Filter" }], answer: 'c', explanation: "A filter hides the rest for now. Nothing is lost, unlike deleting.", hints: ["You want to hide the others without losing them."] },
      { id: 'q2', type: 'ordering', prompt: "Sort these lengths from shortest to longest.", items: ["9 mm", "2 cm", "15 cm", "1 m"], explanation: "Check the units before the numbers. 9 is greater than 2, but 9 mm is less than 2 cm, which is 20 mm.", hints: ["Change them all to millimetres."] },
      { id: 'q3', type: 'trueFalse', statement: "There is only one correct way to group any set of things.", answer: false, explanation: "The moving boxes could go by room, material or size. The best way depends on the question you need to answer.", hints: ["How many ways could you group the clothes you own?"] },
      { id: 'q4', type: 'multipleChoice', question: "A line at 50 kg sends parcels to “bike” or “van”. A 2 kg parcel that is three metres long goes to “bike”, and the rider cannot carry it. What went wrong?", options: [{ id: 'a', text: "The parcel was weighed badly" }, { id: 'b', text: "Length matters too, but only weight was recorded" }, { id: 'c', text: "The line should be at 1 kg for every parcel" }], answer: 'b', explanation: "The weight was right. The sorting had no way to know about length. A line at 1 kg would send nearly everything by van.", hints: ["This is like the bruised mango."] },
    ],
    parentQuestion: "Why did the neat shop sorted by colour work worse than the old one?",
  },

  // ------------------------------------------------------------------ 40
  {
    number: 40,
    description: "Find the rule in a list of numbers, predict the next one, and learn when not to trust your prediction.",
    objectives: [
      "Find the rule in a number pattern",
      "Use a pattern to predict",
      "Explain why a prediction is not a certainty",
    ],
    skills: ['data', 'logic'],
    blocks: [
      {
        id: 'tank', stage: 'discover', type: 'multipleChoice', question: "A water tank is read every morning: 90 litres, 80, 70, 60. What would you predict for tomorrow?",
        options: [
          { id: '60', text: "60 litres" },
          { id: '50', text: "50 litres" },
          { id: '40', text: "40 litres" },
          { id: '0', text: "0 litres" },
        ],
        answer: '50',
        explanation: "It has dropped by 10 each day. If nothing changes, 50 is the sensible prediction. Keep that “if” in mind.",
        hints: ["What happens between one reading and the next?"],
      },
      { id: 'find-rule', stage: 'understand', type: 'richText', body: "To find the rule in a list of numbers, look at the **gaps**.\n\n- 4, 7, 10, 13: the gap is always 3. The rule is *add 3*.\n- 2, 6, 18, 54: the gaps grow fast, so try multiplying. The rule is *times 3*.\n- 1, 2, 4, 7, 11: the gaps are 1, 2, 3, 4. The gaps have a pattern of their own.\n\nThen **test the rule on every number** in the list. A rule that works for the first two and fails on the third is not the rule." },
      {
        id: 'match-rule', stage: 'understand', type: 'matching', prompt: "Match each list to its rule.",
        pairs: [
          { left: "5, 10, 20, 40", right: "Double each time" },
          { left: "5, 10, 15, 20", right: "Add 5 each time" },
          { left: "5, 6, 8, 11", right: "Add 1, then 2, then 3" },
          { left: "40, 20, 10, 5", right: "Halve each time" },
        ],
        explanation: "The first two both begin 5, 10. Two numbers were not enough to tell them apart. You needed the third.",
        hints: ["Write the gaps between the numbers on paper."],
      },
      {
        id: 'number-sim', stage: 'experiment', type: 'simulation', title: "Rule hunters",
        instructions: "Choose the number that continues each list. They get harder. Check your rule against the whole list before you choose.",
        setup: {
          simulation: 'pattern',
          config: {
            sequences: [
              { items: ["12", "18", "24", "30"], options: ["32", "36", "42"], answer: "36", rule: "Add 6 each time." },
              { items: ["100", "91", "82", "73"], options: ["64", "63", "70"], answer: "64", rule: "Take away 9 each time." },
              { items: ["3", "4", "6", "9", "13"], options: ["17", "16", "18", "26"], answer: "18", rule: "The gaps grow: add 1, 2, 3, 4, then 5." },
              { items: ["1", "10", "2", "20", "3", "30"], options: ["40", "4", "31"], answer: "4", rule: "Two lists are woven together: 1, 2, 3… and 10, 20, 30…" },
            ],
          },
        },
        takeaway: "In the last list, neighbouring numbers seemed to jump about. Looking at every second number made it simple.",
        hints: ["Write down the gap between each pair.", "If the gaps look wild, try every second number."],
      },
      { id: 'certain', stage: 'experiment', type: 'richText', body: "Back to the tank. On day five the reading is 95 litres. Was the pattern wrong?\n\nNo. It rained in the night. The pattern described the days it was made from, and then the world changed.\n\nMany AI systems also predict from patterns in past data. That is useful for guessing which bus will be full or when a shop will run out of bread. But a prediction says what is **likely if things go on as before**. It is never a promise. Good forecasters say how sure they are and keep checking against what really happens." },
      {
        id: 'trust', stage: 'experiment', type: 'dragDrop', prompt: "How far can you trust each pattern?",
        categories: [{ id: 'must', label: "Must continue: it is a rule of maths" }, { id: 'may', label: "May change: it comes from the world" }],
        items: [
          { id: 'a', text: "Multiples of 5 end in 0 or 5", category: 'must' },
          { id: 'b', text: "The danfo has come at 7:10 every day this week", category: 'may' },
          { id: 'c', text: "An even number plus 2 is another even number", category: 'must' },
          { id: 'd', text: "Our team has won its last six matches", category: 'may' },
          { id: 'e', text: "A plant has grown 2 cm every week so far", category: 'may' },
        ],
        explanation: "Maths patterns follow from their rule, so they cannot surprise you. The danfo, the team and the plant depend on traffic, opponents and water.",
        hints: ["Could a storm, an illness or a traffic jam break it?"],
      },
      { id: 'six-wins', stage: 'experiment', type: 'trueFalse', statement: "If a computer predicts that the team will win, the team is certain to win.", answer: false, explanation: "The prediction uses past matches. An injury or a very good goalkeeper can still change the result.", hints: ["Did the tank do what was predicted?"] },
      { id: 'own-pattern', stage: 'create', type: 'reflection', question: "Invent a number pattern with at least five numbers, then write its rule. Try to make one where the first two numbers would fool somebody.", starters: ["My pattern: …", "The rule is…", "The first two numbers could make you think…"], minWords: 12 },
      { id: 'surprise', stage: 'reflect', type: 'reflection', question: "When were you sure that something would happen again, and then it did not? What had changed?", starters: ["I expected…", "But that day…"], minWords: 10 },
      { id: 'talk', stage: 'reflect', type: 'parentDiscussion', question: "What does our family predict from patterns, such as traffic, rain or market prices? When did a prediction let us down?", tip: "Ask what changed that the pattern did not know about." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "What comes next? 2, 5, 11, 23, …", options: [{ id: 'a', text: "35" }, { id: 'b', text: "46" }, { id: 'c', text: "29" }, { id: 'd', text: "47" }], answer: 'd', explanation: "Double and add 1: 2→5, 5→11, 11→23, 23→47. The gaps 3, 6, 12 double too, so the next gap is 24.", hints: ["Look at the gaps. What is happening to them?"] },
      { id: 'q2', type: 'trueFalse', statement: "Two numbers are usually enough to be sure of a pattern.", answer: false, explanation: "5, 10 could go on to 15 or to 20. More numbers rule out more guesses.", hints: ["How did two of the lists in this lesson begin?"] },
      { id: 'q3', type: 'multipleChoice', question: "A shop sold 20, 22, 24 and 26 loaves this week. The computer predicts 28 for tomorrow, but tomorrow the road will be closed. What should the baker do?", options: [{ id: 'a', text: "Think again, because the computer's data does not include the closed road" }, { id: 'b', text: "Bake 28, because the pattern has never failed" }, { id: 'c', text: "Stop keeping records, because patterns are useless" }], answer: 'a', explanation: "The pattern is helpful, but the baker knows something the data does not. A person should use both.", hints: ["What does the baker know that the numbers do not?"] },
      { id: 'q4', type: 'matching', prompt: "Match each start to the next number.", pairs: [{ left: "7, 14, 21, …", right: "28" }, { left: "81, 27, 9, …", right: "3" }, { left: "1, 4, 9, 16, …", right: "25" }], explanation: "Add 7; divide by 3; and the square numbers, 1×1, 2×2, 3×3, 4×4, 5×5.", hints: ["In the last one, try multiplying a number by itself."] },
    ],
    parentQuestion: "Why did the water tank break its pattern, and what does that tell us about predictions?",
  },
];
