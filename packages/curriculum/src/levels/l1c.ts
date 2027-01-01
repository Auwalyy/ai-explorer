import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 11,
    description: 'The word “bank” can hold money or water. See how the words nearby help a computer work out which.',
    objectives: ['Explain that computers turn words into numbers', 'Use nearby words to choose the right meaning', 'Describe how a language program predicts the next word'],
    skills: ['ai-literacy', 'logic'],
    blocks: [
      {
        id: 'bank-mix-up', stage: 'discover', type: 'multipleChoice',
        question: 'Doubara sends a message: “I left my slippers on the bank and the water took them.” Where were the slippers?',
        options: [{ id: 'a', text: 'Inside a building that keeps money' }, { id: 'b', text: 'At the edge of a river' }, { id: 'c', text: 'It is impossible to tell' }],
        answer: 'b',
        explanation: 'You used the word “water” to choose the meaning of “bank”. You probably did it so fast that you did not notice.',
        hints: ['Which other word in the message gives it away?'],
      },
      {
        id: 'words-to-numbers', stage: 'understand', type: 'richText',
        body: 'A computer cannot read the way you do. Letters mean nothing to it until they are turned into **numbers**.\n\nA language program first cuts writing into small pieces. A piece may be a whole word, or part of one. “Replaying” might become “re”, “play” and “ing”. Each piece gets its own number, and the program works with those numbers.\n\nAfter training on a great deal of writing, it has patterns for which pieces often appear near each other. “River”, “canoe” and “fish” turn up together a lot. “River” and “calculator” hardly ever do.',
      },
      {
        id: 'tiny-library', stage: 'understand', type: 'richText',
        body: 'Here is a library with only five sentences in it.\n\n- The goat ate the grass.\n- The goat ate the yam.\n- The goat slept.\n- The goat ate my homework.\n- The hen ate the grass.\n\nA very simple program could count what comes after “goat”, and then predict the next word in a new sentence. Count them yourself before you answer.',
      },
      {
        id: 'after-goat', stage: 'understand', type: 'multipleChoice',
        question: 'Using only that library, which word would the program predict after “The goat…”?',
        options: [{ id: 'slept', text: 'slept' }, { id: 'grass', text: 'grass' }, { id: 'hen', text: 'hen' }, { id: 'ate', text: 'ate' }],
        answer: 'ate',
        explanation: '“Ate” follows “goat” three times and “slept” follows it once. “Grass” is in the library, but never straight after “goat”. Modern language programs look at far more than one word, but predicting what comes next is still at their heart.',
        hints: ['Put a finger on each “goat” and look at the word to its right.'],
      },
      {
        id: 'which-meaning', stage: 'experiment', type: 'simulation', title: 'Meaning detective',
        instructions: 'Each sentence has a word in CAPITALS with more than one meaning. Use the **other** words to decide what kind of thing it is talking about.',
        setup: {
          simulation: 'data-labelling',
          config: {
            question: 'What is the word in capitals about?',
            labels: ['Nature', 'Object', 'Action'],
            items: [
              { text: 'We sat on the river BANK and watched the canoes.', label: 'Nature', why: '“River” and “canoes” tell you this is the land beside water.' },
              { text: 'A BAT flew out of the cave at sunset.', label: 'Nature', why: '“Flew” and “cave” point to the animal.' },
              { text: 'She hit the ball hard with a wooden BAT.', label: 'Object', why: '“Hit”, “ball” and “wooden” point to sports equipment.' },
              { text: 'Please WATCH the baby while I cook.', label: 'Action', why: 'Somebody is being asked to do something: to look after the baby.' },
              { text: 'The strap of my WATCH has broken.', label: 'Object', why: 'A strap belongs to something you wear on your wrist.' },
              { text: 'The LEAVES turned brown in the harmattan.', label: 'Nature', why: '“Brown” and “harmattan” suggest a tree.' },
              { text: 'The bus LEAVES Lokoja at noon.', label: 'Action', why: 'A bus and a time tell you that it is setting off.' },
            ],
            targetAccuracy: 0.85,
          },
        },
        takeaway: 'The word in capitals was no help alone. The words around it, called the context, did the work. Language programs use context too, by comparing patterns instead of picturing a river.',
        hints: ['Cover the word in capitals. What is the rest of the sentence about?', 'Is somebody doing it, holding it, or finding it outdoors?'],
      },
      {
        id: 'two-meanings', stage: 'create', type: 'reflection',
        question: 'Choose a word with two meanings, such as light, ring, park, match or nail. Write two sentences that use different meanings. Put a clear clue word in each one.',
        starters: ['In my first sentence…', 'In my second sentence…', 'The clue words are…'], minWords: 16,
      },
      {
        id: 'pidgin-clue', stage: 'reflect', type: 'reflection',
        question: 'Which word from your home language or local slang might confuse a computer? What would you need to tell it?',
        starters: ['The word…', 'It could think…', 'I would explain…'], minWords: 8,
      },
      {
        id: 'joke-time', stage: 'reflect', type: 'parentDiscussion',
        question: 'Share a joke or proverb that depends on a double meaning. Why would a computer find it hard?',
        tip: 'Proverbs from any language work well, because the words say one thing and mean another.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What does a language program do with a sentence first?',
        options: [{ id: 'a', text: 'Breaks it into pieces and turns them into numbers' }, { id: 'b', text: 'Imagines the scene' }, { id: 'c', text: 'Looks up who wrote it' }],
        answer: 'a', explanation: 'Computers work with numbers, so the words must be changed into numbers before any patterns can be used.', hints: ['What kind of information can a computer work with?'],
      },
      {
        id: 'q2', type: 'matching', prompt: 'Which nearby word helps with each meaning of “ring”?',
        pairs: [{ left: 'ring: a piece of jewellery', right: 'finger' }, { left: 'ring: the sound of a phone', right: 'caller' }, { left: 'ring: where boxers fight', right: 'gloves' }],
        explanation: 'Each clue word is often found near one meaning and seldom near the others.', hints: ['Boxers wear something on their hands that is not jewellery.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A tiny library says: “rain falls”, “rain falls”, “rain stops”, “night falls”. What would a counting program predict after “rain”?',
        options: [{ id: 'a', text: 'night' }, { id: 'b', text: 'stops' }, { id: 'c', text: 'falls' }, { id: 'd', text: 'umbrella' }],
        answer: 'c', explanation: '“Falls” comes after “rain” twice and “stops” comes once. “Umbrella” makes sense to you, but it is not in the library.', hints: ['Count only the words that come straight after “rain”.'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'If a program chooses the right meaning of “bank”, it must have seen a river.', answer: false,
        explanation: 'It can choose correctly from word patterns such as “bank” near “canoe”. It has never stood beside any water.', hints: ['What was the program trained on?'],
      },
    ],
    parentQuestion: 'How can you tell which “bank” somebody is talking about?',
  },
  {
    number: 12,
    description: 'An app is 95% sure and completely wrong. Decide when a machine should act and when a person should check.',
    objectives: ['Give three reasons why AI makes mistakes', 'Explain that a high confidence score is not a promise', 'Choose when a person should check a prediction'],
    skills: ['critical-thinking', 'safety'],
    blocks: [
      {
        id: 'snake-alarm', stage: 'discover', type: 'story', title: 'Snake in the store room!',
        panels: [
          { text: 'Aisha’s uncle keeps grain near Kano. A camera in the store room sends a message: “SNAKE. 95% sure.”' },
          { text: 'Uncle runs out. Three neighbours come with torches. Somebody brings a very long stick.' },
          { text: 'They open the door slowly. On the floor, in a lazy curve, lies a piece of old rope.' },
          { speaker: 'Aisha', text: 'How can it be 95% sure about a rope?' },
        ],
      },
      {
        id: 'ninety-five', stage: 'discover', type: 'multipleChoice',
        question: 'What does “95% sure” tell us about the camera?',
        options: [{ id: 'a', text: 'A snake was there and then turned into rope' }, { id: 'b', text: 'The camera was telling a lie' }, { id: 'c', text: 'The camera checked the floor 95 times' }, { id: 'd', text: 'The picture was a strong match for the snake patterns it had learned' }],
        answer: 'd',
        explanation: 'The score says how well the picture fits a pattern. Long, thin and curved fits “snake” very well. It also fits rope. To lie, the camera would have to know the truth, and it does not.',
        hints: ['What do a rope and a snake have in common in a dark photo?'],
      },
      {
        id: 'why-wrong', stage: 'understand', type: 'richText',
        body: 'AI gets things wrong for ordinary reasons. Here are three.\n\n- **Missing examples.** If the camera was never shown rope, it has no “rope” answer to give.\n- **Unclear input.** Darkness, noise or a blurry photo can hide the important part.\n- **Look-alikes.** Some things truly are hard to tell apart, even for people.\n\nIt can also go wrong if people gave it bad labels, or asked it to do a job it was not built for.\n\nA **confidence score** is the machine’s own measure of how strong the match is. It is useful, but it is not a promise.',
      },
      {
        id: 'match-cause', stage: 'understand', type: 'matching',
        prompt: 'Match each mistake to its most likely cause.',
        pairs: [
          { left: 'A plant app has never seen ugu, so it says “spinach”', right: 'Missing examples' },
          { left: 'A voice app mishears you beside a running generator', right: 'Unclear input' },
          { left: 'A photo app mixes up two identical twins', right: 'Look-alikes' },
        ],
        explanation: 'Knowing the cause tells you what to fix: add examples, get a clearer recording, or bring in a person who knows the twins.',
        hints: ['Where is the noise? Where is something new to the app?'],
      },
      {
        id: 'set-the-bar', stage: 'experiment', type: 'simulation', title: 'Set the alarm level',
        instructions: 'You run the store room camera. Pick how sure it must be before it acts **alone**. Anything below your level goes to Uncle to check.\n\nYour goal: no more than **1** mistake gets through, and no more than **3** pictures for Uncle. He has a farm to run.',
        setup: {
          simulation: 'confidence',
          config: {
            scenario: 'A store room camera labels pictures taken at night.',
            items: [
              { text: 'Small animal near a sack', prediction: 'Rat', confidence: 99, correct: true },
              { text: 'Person holding a lamp', prediction: 'Person', confidence: 97, correct: true },
              { text: 'Long curved shape on the floor', prediction: 'Snake', confidence: 95, correct: false },
              { text: 'Two bright eyes on a shelf', prediction: 'Cat', confidence: 90, correct: true },
              { text: 'Wings near the window', prediction: 'Bird', confidence: 84, correct: true },
              { text: 'Dark lump in a corner', prediction: 'Cat', confidence: 71, correct: false },
              { text: 'Blurry shape by the door', prediction: 'Goat', confidence: 64, correct: true },
              { text: 'Shadow on the wall', prediction: 'Person', confidence: 52, correct: false },
            ],
            maxMistakes: 1, maxReviews: 3,
          },
        },
        takeaway: 'The rope still got through, because the camera was very sure about it. To catch it you would need a level above 95, and then Uncle would be checking most of the pictures. There is always a trade between mistakes and work.',
        hints: ['Try a very low level and then a very high one. What gets worse each time?', 'Count how many pictures fall below your level.'],
      },
      {
        id: 'when-check', stage: 'experiment', type: 'dragDrop',
        prompt: 'In which of these jobs must a person check before anything happens?',
        categories: [{ id: 'check', label: 'A person should check first' }, { id: 'fine', label: 'A mistake would be small' }],
        items: [
          { id: 'song', text: 'Choosing the next song', category: 'fine' },
          { id: 'medicine', text: 'Choosing how much medicine to give', category: 'check' },
          { id: 'photos', text: 'Grouping holiday photos by colour', category: 'fine' },
          { id: 'bridge', text: 'Saying that a cracked bridge is safe', category: 'check' },
          { id: 'exam', text: 'Accusing a pupil of cheating', category: 'check' },
        ],
        explanation: 'Ask what happens if it is wrong. A bad song lasts three minutes. Wrong medicine, an unsafe bridge or an unfair accusation can hurt someone.',
        hints: ['Finish this for each one: “If this is wrong, then…”'],
      },
      {
        id: 'mistake-report', stage: 'create', type: 'promptBuilder',
        instructions: 'Good teams write down mistakes so they can fix them. Build a report about an invented AI mistake.',
        fields: [
          { id: 'app', label: 'The app or machine', options: ['A plant-naming app', 'A voice typing app', 'A parcel-sorting robot'] },
          { id: 'mistake', label: 'What it got wrong', options: ['called a pawpaw leaf a cassava leaf', 'wrote “sheep” instead of “ship”', 'put a round parcel in the box for balls'] },
          { id: 'cause', label: 'Likely cause', options: ['it had too few examples of this', 'the input was unclear', 'two things look or sound alike'] },
          { id: 'fix', label: 'What to do next', options: ['add more varied examples', 'try again with a clearer photo or sound', 'let a person decide the hard cases'] },
        ],
        template: 'MISTAKE REPORT\nWhat happened: {app} {mistake}.\nLikely cause: {cause}.\nNext step: {fix}.',
        checklist: ['The cause explains this mistake', 'The next step would help with that cause', 'Nobody is blamed or insulted'],
      },
      {
        id: 'own-mistake', stage: 'reflect', type: 'reflection',
        question: 'Tell about a time when you felt very sure and turned out to be wrong. What tricked you?',
        starters: ['I was sure that…', 'I was tricked by…'], minWords: 10,
      },
      {
        id: 'trust-levels', stage: 'reflect', type: 'parentDiscussion',
        question: 'Which decisions in our family always need a second person to check them?',
        tip: 'Money transfers, medicine and crossing busy roads are useful places to begin.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'trueFalse', statement: 'An AI that is 99% confident can still be wrong.', answer: true,
        explanation: 'Confidence measures how strongly something matches learned patterns. The rope matched “snake” strongly, and it was still a rope.', hints: ['What was lying on the store room floor?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'A cough app was trained only on recordings of adults. It keeps getting children wrong. What is the best fix?',
        options: [{ id: 'a', text: 'Ask children to cough louder' }, { id: 'b', text: 'Train and test it with children’s recordings too, collected with permission' }, { id: 'c', text: 'Make the confidence score look bigger' }],
        answer: 'b', explanation: 'The cause is missing examples, so the fix is better examples. A bigger number on the screen would hide the problem.', hints: ['Which of the three causes is this?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'If you raise the level of confidence needed before a machine acts alone, what usually happens?',
        options: [{ id: 'a', text: 'Fewer mistakes slip through, but people check more' }, { id: 'b', text: 'The machine learns faster' }, { id: 'c', text: 'People have nothing left to do' }, { id: 'd', text: 'All mistakes disappear' }],
        answer: 'a', explanation: 'More pictures fall below the level, so more go to a person. Some confident mistakes may still get through.', hints: ['Remember what happened to Uncle’s workload.'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'Which AI mistake would matter most?',
        options: [{ id: 'a', text: 'Suggesting a film you have already seen' }, { id: 'b', text: 'Putting a beach photo in the wrong album' }, { id: 'c', text: 'Telling a clinic that a sick baby is fine' }],
        answer: 'c', explanation: 'A wrong film wastes a moment. A baby who needs help and does not get it could be badly harmed, so a health worker must decide.', hints: ['Ask who could be hurt.'],
      },
    ],
    parentQuestion: 'If an app says it is 95% sure, what should you still do?',
  },
  {
    number: 13,
    description: 'A neat answer about the River Niger has three invented facts in it. Use an atlas card to catch them.',
    objectives: ['Say what an AI hallucination is', 'Check an answer one sentence at a time', 'Match a claim to a good source for checking it'],
    skills: ['critical-thinking', 'safety'],
    durationMinutes: 24,
    blocks: [
      {
        id: 'case-opens', stage: 'discover', type: 'story', title: 'The case of the perfect paragraph',
        panels: [
          { text: 'Mr Danjuma’s class is making a wall display about the River Niger. Seyi’s page is ready first. It is tidy, clear and has no spelling mistakes.' },
          { speaker: 'Mr Danjuma', text: 'This is beautifully written. Who was Captain Orosun Bell?' },
          { speaker: 'Seyi', text: 'I don’t know. My cousin’s AI tool wrote that part.' },
          { text: 'The librarian searches the shelves for an hour. No book mentions any Captain Orosun Bell. It seems there never was one.' },
        ],
      },
      {
        id: 'suspicion', stage: 'discover', type: 'multipleChoice',
        question: 'Why did nobody in the class notice the problem sooner?',
        options: [{ id: 'a', text: 'The page had too many spelling mistakes' }, { id: 'b', text: 'Everyone had already met the captain' }, { id: 'c', text: 'It was written so smoothly that it sounded true' }],
        answer: 'c',
        explanation: 'We often trust writing that is neat and confident. But smooth writing only shows that the words fit together well. It does not show that the facts were checked.',
        hints: ['What did Mr Danjuma praise before he asked his question?'],
      },
      {
        id: 'hallucination-meaning', stage: 'understand', type: 'richText',
        body: 'Tools that write answers work by predicting which words fit next. A name, a date or a number can *fit* the sentence perfectly and still be untrue.\n\nWhen an AI tool produces something false as if it were a fact, people call it a **hallucination**. The tool is not lying. Lying means knowing the truth and hiding it. The tool is just continuing a pattern.\n\nA search engine is different: it points you to pages that already exist. Those pages can be wrong too, but at least you can see where the information came from.',
      },
      {
        id: 'atlas-card', stage: 'understand', type: 'richText',
        body: '**Your evidence: the library’s atlas card**\n\n- The River Niger begins in the highlands of Guinea.\n- It flows through Mali and Niger, along the edge of Benin, and into Nigeria.\n- The River Benue joins it at Lokoja.\n- It is about 4,200 kilometres long.\n- It is the third-longest river in Africa, after the Nile and the Congo.\n- It ends in the Niger Delta, where it meets the Atlantic Ocean.\n\nKeep this card in mind, or scroll back to it. Detectives are allowed to look at the evidence as often as they like.',
      },
      {
        id: 'catch-them', stage: 'experiment', type: 'simulation', title: 'Question every sentence',
        instructions: 'This prepared answer is like the one on Seyi’s page. Check it **one sentence at a time** against the atlas card. Flag every sentence that is invented. Leave the true ones alone.\n\nThere is more than one invention.',
        setup: {
          simulation: 'hallucination',
          config: {
            question: 'Tell me about the River Niger.',
            sentences: [
              { text: 'The River Niger begins in the highlands of Guinea.', invented: false, check: 'The first line of the atlas card says the same thing.' },
              { text: 'It is the longest river in Africa.', invented: true, check: 'The card puts it third, after the Nile and the Congo.' },
              { text: 'It flows through Mali and Niger before it reaches Nigeria.', invented: false, check: 'The second line of the card lists these countries.' },
              { text: 'The River Benue joins it at Ibadan.', invented: true, check: 'The card says the two rivers meet at Lokoja, not Ibadan.' },
              { text: 'It is about 4,200 kilometres long.', invented: false, check: 'The length matches the card.' },
              { text: 'In 1742, Captain Orosun Bell measured every bend of it with a rope.', invented: true, check: 'The card says nothing about this, and the librarian found no record of such a person.' },
              { text: 'It ends in the Niger Delta, where it meets the Atlantic Ocean.', invented: false, check: 'This agrees with the last line of the card.' },
            ],
          },
        },
        takeaway: 'The inventions sat among true facts, and they sounded just as sure. An exact date and a full name can make an invention more convincing, not more true.',
        hints: ['Names, places, dates and “the most” claims are the first things to check.', 'Read one sentence, go back to the card, and then decide.', 'If the card does not mention something, ask what the librarian found.'],
      },
      {
        id: 'best-source', stage: 'experiment', type: 'matching',
        prompt: 'A good detective chooses the right witness. Match each claim to the best place to check it.',
        pairs: [
          { left: '“Lokoja is south of Abuja.”', right: 'A map' },
          { left: '“The word is spelt ‘necessary’.”', right: 'A dictionary' },
          { left: '“Our grandmother grew up by the sea.”', right: 'An older relative' },
          { left: '“This medicine is safe for babies.”', right: 'A health worker or pharmacist' },
        ],
        explanation: 'No source is best for everything. A dictionary cannot tell you about Grandma, and Grandma is not a pharmacist. Asking the same AI tool again is not a check, because it can repeat its mistake.',
        hints: ['Ask who or what would really know.'],
      },
      {
        id: 'detective-code', stage: 'create', type: 'promptBuilder',
        instructions: 'Write your detective’s code: a promise you could stick beside a screen.',
        fields: [
          { id: 'first', label: 'Before I believe an answer, I will…', options: ['read it one sentence at a time', 'underline the names, dates and numbers'] },
          { id: 'source', label: 'I will check important facts with…', options: ['a book or atlas', 'two different trusted sources', 'an adult who knows the subject'] },
          { id: 'unsure', label: 'If I cannot check something, I will…', options: ['leave it out', 'say that I am not sure'] },
        ],
        template: 'THE DETECTIVE’S CODE\nBefore I believe an answer, I will {first}.\nI will check important facts with {source}.\nIf I cannot check something, I will {unsure}.\nSmooth writing is not proof.',
        checklist: ['I could really do each step', 'It names a source that is not the AI tool itself', 'It says what to do when I am unsure'],
      },
      {
        id: 'hardest-catch', stage: 'reflect', type: 'reflection',
        question: 'Which invented sentence was hardest to spot, and what made it sound true?',
        starters: ['The hardest was…', 'It sounded true because…'], minWords: 8,
      },
      {
        id: 'two-truths', stage: 'reflect', type: 'parentDiscussion',
        question: 'Play “two truths and an invention”. Can your family spot which of your three facts is made up? How would they check?',
        tip: 'Praise the checking more than the guessing. Ask, “Where could we find out?”',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What is an AI hallucination?',
        options: [{ id: 'a', text: 'A false statement that an AI tool gives as if it were true' }, { id: 'b', text: 'A dream that a computer has at night' }, { id: 'c', text: 'A picture that is too dark' }, { id: 'd', text: 'Any answer written by a machine' }],
        answer: 'a', explanation: 'The word is borrowed from people, but computers do not dream. Here it means invented information presented as fact. Many AI answers are correct, so “any answer written by a machine” goes too far.', hints: ['Think of Captain Orosun Bell.'],
      },
      {
        id: 'q2', type: 'ordering', prompt: 'You are given an AI answer for a class poster. Put these detective steps in order.',
        items: ['Read the answer one sentence at a time', 'Mark the names, dates and numbers', 'Check the marked facts in a trusted source', 'Write the poster with only the facts that passed'],
        explanation: 'Find what needs checking, check it, and only then write. Writing first makes it easy to keep a mistake.', hints: ['You need to read before you can mark anything.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'An AI tool says a famous singer visited your town in 1987 and gives the exact hour. What is the wisest thing to do?',
        options: [{ id: 'a', text: 'Believe it, because the hour is so exact' }, { id: 'b', text: 'Treat it as unproven until a reliable source agrees' }, { id: 'c', text: 'Ask the same tool, “Are you sure?” and accept a yes' }],
        answer: 'b', explanation: 'Exact details can be invented. The same tool may simply repeat itself, so you need a different source.', hints: ['Did Captain Bell’s exact date make him real?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'If most of an answer is true, the rest must be true as well.', answer: false,
        explanation: 'Four sentences about the River Niger were right and three were invented. Each fact has to stand by itself.', hints: ['How many true sentences were there in Seyi’s paragraph?'],
      },
    ],
    parentQuestion: 'How did you catch the invented facts about the River Niger?',
  },
  {
    number: 14,
    description: 'Compare two poems about harmattan and find the ingredient that only a person could bring.',
    objectives: ['Explain what generative AI does', 'Spot personal details that make work original', 'Be honest about which parts a person made and which parts a tool made'],
    skills: ['creativity', 'critical-thinking', 'prompting'],
    blocks: [
      {
        id: 'two-poems', stage: 'discover', type: 'richText',
        body: 'Read both of these aloud.\n\n**Poem 1**\n*The harmattan is dry and cold,*\n*It blows the dust, so I am told.*\n*The sky is grey, the wind is strong,*\n*The season lasts for very long.*\n\n**Poem 2**\n*Dust has written on my desk again.*\n*I draw a fish in it.*\n*Grandma rubs shea butter on my knees*\n*until they shine like two small moons.*',
      },
      {
        id: 'who-wrote-it', stage: 'discover', type: 'multipleChoice',
        question: 'Can you be sure, just by reading, which poem was written by a person?',
        options: [{ id: 'a', text: 'Yes, because only people can rhyme' }, { id: 'b', text: 'Yes, because short poems are always made by machines' }, { id: 'c', text: 'No. We can guess, but the words alone do not prove who wrote them' }],
        answer: 'c',
        explanation: 'Machines can rhyme, and people can write plain poems. You may feel that Poem 2 is more personal, and that is worth noticing. It is still not proof. This is why honest labels matter.',
        hints: ['Could a person write Poem 1? Could a machine produce Poem 2?'],
      },
      {
        id: 'generative', stage: 'understand', type: 'richText',
        body: '**Generative AI** makes new text, pictures or music. It was trained on a huge number of things, many of them made by people. It uses those patterns to produce something that fits your request.\n\nIt does not have a grandma or dry knees. It has no memory of drawing a fish in the dust. It can put those words together, but nothing happened to it.\n\nYour life is full of details that nobody else has. That is your best material.',
      },
      {
        id: 'creative-check', stage: 'understand', type: 'trueFalse',
        statement: 'A person who uses an AI tool can still be creative.',
        answer: true,
        explanation: 'Choosing the idea, adding real details, throwing out weak lines and changing the rest are all creative work. Pressing a button and copying the result is not much of it.',
        hints: ['Think about a drummer who uses a drum machine.'],
      },
      {
        id: 'compare-prompts', stage: 'experiment', type: 'simulation', title: 'Which prompt had a person in it?',
        instructions: 'Ladi wants help to *start* a poem about her own street. Here are three prompts with prepared answers. Pick the prompt that gives Ladi the most to work with. Then tick **every** reason that is true.',
        setup: {
          simulation: 'prompt-compare',
          config: {
            task: 'Get a first draft of a poem about Ladi’s street that sounds like her street and nobody else’s.',
            prompts: [
              { prompt: 'Write a poem.', output: 'The sun is up, the day is new,\nThe birds all sing, the sky is blue.' },
              { prompt: 'Write a good, nice and beautiful poem about a street.', output: 'O lovely street, so nice and long,\nYour beauty fills my heart with song.' },
              { prompt: 'Write four short lines about a street at dusk. Include a man who sells roasted corn, a dog with one ear, and a tap that squeaks. Do not rhyme.', output: 'The tap squeaks twice, then gives up.\nCorn smoke climbs over the wall.\nThe dog with one ear follows it\nas if it were calling his name.' },
            ],
            best: 2,
            reasons: [
              { text: 'It includes details that Ladi noticed herself', correct: true },
              { text: 'It uses the words “nice” and “beautiful”', correct: false },
              { text: 'It says how long the poem should be and what style to use', correct: true },
              { text: 'It makes the machine feel inspired', correct: false },
            ],
          },
        },
        takeaway: 'The corn, the dog and the tap came from Ladi, not from the tool. “Nice” and “beautiful” gave it nothing to work with. And it is still a first draft: Ladi should change it until it is hers.',
        hints: ['Which answer could only be about one street?', 'Cross out any reason that gives the machine feelings.'],
      },
      {
        id: 'own-poem', stage: 'create', type: 'reflection',
        question: 'Write four lines about a place or a time of day. No AI, no rhymes needed. Include one sound, one smell and one thing that only you would notice.',
        starters: ['I can hear…', 'It smells of…', 'Only I notice…'], minWords: 18,
      },
      {
        id: 'who-did-what', stage: 'create', type: 'dragDrop',
        prompt: 'Ladi finishes her poem and makes a cover with a drawing tool. Help her write an honest label. Who did each part?',
        categories: [{ id: 'ladi', label: 'Ladi did this' }, { id: 'tool', label: 'A tool did this' }],
        items: [
          { id: 'notice', text: 'Noticed the dog with one ear', category: 'ladi' },
          { id: 'draft', text: 'Produced the first four lines from a prompt', category: 'tool' },
          { id: 'cut', text: 'Crossed out a line and wrote a better one', category: 'ladi' },
          { id: 'cover', text: 'Generated a cover picture from a description', category: 'tool' },
          { id: 'choose', text: 'Chose which of three covers suited the poem', category: 'ladi' },
        ],
        explanation: 'An honest label might say: “Ideas and final words by Ladi. First draft and cover picture made with an AI tool.” Readers can then judge fairly.',
        hints: ['Noticing and choosing are jobs too. Who did them?'],
      },
      {
        id: 'proud-of', stage: 'reflect', type: 'reflection',
        question: 'Which line of your own poem are you proudest of? Why could nobody else have written it?',
        starters: ['My favourite line is…', 'It is mine because…'], minWords: 8,
      },
      {
        id: 'handmade-chat', stage: 'reflect', type: 'parentDiscussion',
        question: 'Look at something handmade at home, such as a basket, a dress or a drawing. What makes it different from a thing made by a machine?',
        tip: 'Both can be beautiful. Ask what the maker had to choose.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What does generative AI do?',
        options: [{ id: 'a', text: 'Makes electricity for computers' }, { id: 'b', text: 'Produces new text, pictures or sounds using learned patterns' }, { id: 'c', text: 'Finds and copies one exact page from a library' }, { id: 'd', text: 'Remembers its own childhood' }],
        answer: 'b', explanation: 'To generate means to make. It builds new combinations from patterns. Pointing you to an existing page is the job of a search engine.', hints: ['To “generate” something is to make it.'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Kelechi wants a birthday song that suits his sister. Which detail would help most?',
        options: [{ id: 'a', text: 'She laughs so hard at hiccups that she gets them too' }, { id: 'b', text: 'She is a very nice person' }, { id: 'c', text: 'Birthdays happen every year' }],
        answer: 'a', explanation: 'The hiccups belong to one sister only. “Very nice” could describe thousands of people.', hints: ['Which detail fits only one person?'],
      },
      {
        id: 'q3', type: 'trueFalse', statement: 'It is honest to say “I painted this by hand” about a picture made by an AI tool, as long as you chose the colours.', answer: false,
        explanation: 'Choosing colours is real work, and you can say so. But “by hand” is not what happened. Say what you did and what the tool did.', hints: ['What would somebody reading that label believe?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'A generated poem about missing a friend proves that the AI has missed someone.', answer: false,
        explanation: 'People have written many poems about missing friends. The tool uses those patterns. No friendship and no feeling are needed.', hints: ['Where did the patterns in the poem come from?'],
      },
    ],
    parentQuestion: 'Which detail in your poem could only have come from you?',
  },
  {
    number: 15,
    description: 'Mama Ngozi knows what you will buy before you ask. Find out how apps try to do the same.',
    objectives: ['Explain how recommendations use past choices', 'Predict what a simple recommender would suggest', 'Describe how recommendations can narrow what you see'],
    skills: ['ai-literacy', 'critical-thinking', 'data'],
    blocks: [
      {
        id: 'kiosk', stage: 'discover', type: 'story', title: 'The kiosk that knew',
        panels: [
          { text: 'Every day after lessons, Emeka buys groundnuts from Mama Ngozi’s kiosk in Awka. Today she holds out a paper twist before he speaks.' },
          { speaker: 'Mama Ngozi', text: 'Groundnuts. And you will like these coconut sweets. Bisi buys groundnuts too, and she never leaves without them.' },
          { speaker: 'Emeka', text: 'You don’t know me that well! Today I wanted… oh. Groundnuts.' },
        ],
      },
      {
        id: 'two-clues', stage: 'discover', type: 'multipleChoice',
        question: 'Mama Ngozi used two clues. One was what Emeka bought before. What was the other?',
        options: [{ id: 'a', text: 'What another customer with similar taste buys' }, { id: 'b', text: 'The colour of Emeka’s shirt' }, { id: 'c', text: 'A secret list of his dreams' }, { id: 'd', text: 'The price of the sweets' }],
        answer: 'a',
        explanation: 'Bisi and Emeka both buy groundnuts, so Mama Ngozi guessed that they might share another favourite. Many apps use the same idea with a great many customers.',
        hints: ['Whose name did she mention?'],
      },
      {
        id: 'how-recommend', stage: 'understand', type: 'richText',
        body: 'A **recommendation** is a suggestion made for you. Video, music and shopping apps make them all day long.\n\nThey look at **signals**: what you opened, how long you stayed, what you skipped. Then they look for patterns, such as *people who finished this story often start that one*. The result is a prediction of what you will choose next.\n\nIt feels like magic because it is often right. It is not magic, and it cannot see your mind. If your little brother borrows the tablet, his cartoons become “your” signals too.',
      },
      {
        id: 'little-brother', stage: 'understand', type: 'trueFalse',
        statement: 'If three people share one tablet and one account, the recommendations may be mixed up.',
        answer: true,
        explanation: 'The app sees one account, so it blends everybody’s signals together. It may have no idea that three people are taking turns.',
        hints: ['Does the app see people, or does it see taps?'],
      },
      {
        id: 'be-recommender', stage: 'experiment', type: 'matching',
        prompt: 'You run a library corner. Recommend the next book for each reader, using what they finished.',
        pairs: [
          { left: 'Finished: Goals!, The Young Goalkeeper', right: 'Penalty at Noon' },
          { left: 'Finished: Sharks, Whales of the World', right: 'Life on a Coral Reef' },
          { left: 'Finished: The Ghost Well, Footsteps at Midnight', right: 'The House with No Door' },
          { left: 'Finished: Soups and Stews, My First Cake', right: 'Twenty Ways with Plantain' },
        ],
        explanation: 'Each reader had a theme: football, sea life, spooky stories or cooking. You matched the theme. But you were guessing. The goalkeeper fan may be longing for a book about soup.',
        hints: ['Find one thing that the two finished books have in common.'],
      },
      {
        id: 'narrowing', stage: 'experiment', type: 'ordering',
        prompt: 'Recommendations can slowly shrink what you see. Put Hauwa’s week in order.',
        items: ['Hauwa watches one funny goat video', 'The app suggests three more goat videos', 'She watches them because they are there', 'Now almost everything suggested is goats', 'The drawing videos she used to enjoy have vanished from her screen'],
        explanation: 'Each tap made the next guess narrower. Nobody planned to hide the drawing videos. They were pushed out because goats got all the signals. Searching for something different can widen the list again.',
        hints: ['It begins with a single video.', 'Something has to be crowded out before you can say it vanished.'],
      },
      {
        id: 'fairer', stage: 'create', type: 'promptBuilder',
        instructions: 'Design a recommender that is good for children, not only good at keeping them watching.',
        fields: [
          { id: 'what', label: 'It recommends…', options: ['library books', 'games to play outside', 'recipes'] },
          { id: 'signal', label: 'It pays attention to…', options: ['what you finished and enjoyed', 'what you say you want to learn'] },
          { id: 'mix', label: 'To stop things narrowing, it also…', options: ['adds one surprise every time', 'shows something a friend with different taste liked'] },
          { id: 'never', label: 'It never uses…', options: ['your messages', 'your location', 'your photos'] },
          { id: 'stop', label: 'After a while it says…', options: ['“Time for a break.”', '“That is enough choosing. Go and try one!”'] },
        ],
        template: 'My recommender suggests {what}. It pays attention to {signal}. It also {mix}. It never uses {never}. After a while it says: {stop}',
        checklist: ['It needs very little information about a person', 'It sometimes offers something new', 'It helps people to stop'],
      },
      {
        id: 'choose-yourself', stage: 'reflect', type: 'reflection',
        question: 'Think of something you love that nobody and nothing recommended to you. How did you find it?',
        starters: ['I found it when…'], minWords: 8,
      },
      {
        id: 'who-suggested', stage: 'reflect', type: 'parentDiscussion',
        question: 'Compare one thing an app suggested this week with one thing a person suggested. Which was better, and why?',
        tip: 'A person who knows you can say why they chose something. Ask each other for the “why”.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'dragDrop', prompt: 'Which of these could a video app use as a signal?',
        categories: [{ id: 'signal', label: 'A signal it could use' }, { id: 'no', label: 'Something it cannot detect' }],
        items: [
          { id: 'watched', text: 'You watched a clip to the end', category: 'signal' },
          { id: 'secret', text: 'A wish you have told nobody', category: 'no' },
          { id: 'skipped', text: 'You skipped a clip after two seconds', category: 'signal' },
          { id: 'dream', text: 'What you dreamed last night', category: 'no' },
          { id: 'search', text: 'You searched for “kites”', category: 'signal' },
        ],
        explanation: 'Apps can record taps, searches and time. Thoughts and dreams leave no signal until you type, say or do something.', hints: ['Did you do something on the screen?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Why do recommendations often become less varied?',
        options: [{ id: 'a', text: 'The app runs out of electricity' }, { id: 'b', text: 'People forget how to scroll' }, { id: 'c', text: 'Every choice from the list becomes a signal for more of the same' }],
        answer: 'c', explanation: 'Suggestions shape what you tap, and your taps shape the next suggestions. Round and round it goes.', hints: ['Think about Hauwa and the goats.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Ada borrowed Dad’s phone to play lullabies to a baby. What might Dad’s music app suggest tomorrow?',
        options: [{ id: 'a', text: 'Nothing but news' }, { id: 'b', text: 'Songs for babies' }, { id: 'c', text: 'A message asking who Ada is' }],
        answer: 'b', explanation: 'The app saw lullabies played on Dad’s account. It does not know about Ada or the baby.', hints: ['Which signals did Ada leave behind?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'The first thing an app recommends is always the best thing for you.', answer: false,
        explanation: 'It is a prediction of what you may tap. What you need, or would enjoy most, could be something else.', hints: ['Is “likely to tap” the same as “good for me”?'],
      },
    ],
    parentQuestion: 'How does an app decide what to suggest next, and what can go wrong?',
  },
];
