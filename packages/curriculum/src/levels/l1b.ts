import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 6,
    description: 'Open up a voice assistant and see the chain of small jobs behind one quick reply.',
    objectives: ['Put the steps of a voice assistant in order', 'Match a request to the tool that can do it', 'Give an assistant a clear, complete instruction'],
    skills: ['ai-literacy', 'prompting'],
    blocks: [
      {
        id: 'burnt-rice', stage: 'discover', type: 'story', title: 'Who burnt the rice?',
        panels: [
          { text: 'Amina is frying plantain in Minna, and her hands are covered in oil. She calls out to the speaker on the shelf.' },
          { speaker: 'Amina', text: 'Remind me about the rice!' },
          { speaker: 'Assistant', text: 'Okay. I have added “rice” to your reminders.' },
          { text: 'Twenty minutes later there is smoke. Amina wanted a warning in ten minutes. The assistant only saved the word “rice” in a list.' },
        ],
      },
      {
        id: 'what-went-wrong', stage: 'discover', type: 'multipleChoice',
        question: 'What went wrong?',
        options: [{ id: 'a', text: 'The assistant was angry with Amina' }, { id: 'b', text: 'Amina never said when she needed the reminder' }, { id: 'c', text: 'Assistants cannot set reminders' }],
        answer: 'b',
        explanation: 'A person in the kitchen could see the pot and guess what Amina meant. The assistant had only her words, and the time was missing from them.',
        hints: ['Read Amina’s sentence again. Which detail is missing?'],
      },
      {
        id: 'assistant-inside', stage: 'understand', type: 'richText',
        body: 'A **digital assistant** is a program that takes requests in everyday language and gets small jobs done. You may meet one in a phone, a speaker or a car.\n\nIt is not one clever brain. It is a team of parts. One part **recognises** the sounds you make. Another works out what you are asking for. Then the assistant uses a **tool**, such as a timer or a calculator, and a last part reads the reply aloud.\n\nSome of those parts use AI. The timer does not. It just counts.',
      },
      {
        id: 'request-journey', stage: 'understand', type: 'ordering',
        prompt: 'Femi says, “Set a timer for ten minutes.” Follow the request on its journey.',
        items: ['The microphone picks up the sound', 'The sound is turned into written words', 'The assistant works out that Femi wants a timer', 'It starts the timer tool at ten minutes', 'It says, “Ten minutes, starting now”'],
        explanation: 'Sound, words, meaning, tool, reply. If an early step goes wrong, the later ones go wrong too. Hear “two minutes” instead of “ten minutes” and the timer will be perfect but useless.',
        hints: ['The assistant cannot work out a request before it has the words.', 'Which step can only happen once the job is done?'],
      },
      {
        id: 'pick-tool', stage: 'experiment', type: 'simulation', title: 'Run the tool shelf',
        instructions: 'You are the part of the assistant that chooses tools. Read what each tool does, then choose one for every request.\n\nThis is a pretend assistant. Nothing really gets set or sent.',
        setup: {
          simulation: 'agent-tools',
          config: {
            tools: [
              { name: 'Timer', does: 'Counts down and then makes a sound' },
              { name: 'Calendar', does: 'Stores events with a day and time' },
              { name: 'Calculator', does: 'Works out sums' },
              { name: 'Weather service', does: 'Gives a forecast for a place' },
              { name: 'Translator', does: 'Changes words from one language to another' },
            ],
            tasks: [
              { text: 'Tell me when the eggs have boiled for eight minutes.', tool: 'Timer', why: 'Eight minutes from now needs a countdown, not a date.' },
              { text: 'Should I dry clothes outside in Owerri this afternoon?', tool: 'Weather service', why: 'The person did not say “weather”, but drying clothes depends on it.' },
              { text: 'Share 36 chin chin equally between 4 children.', tool: 'Calculator', why: 'Sharing equally is a division sum: 36 ÷ 4.' },
              { text: 'How do I say “thank you” in Igbo?', tool: 'Translator', why: 'The words need to move from English to Igbo.' },
              { text: 'Football practice is on Thursday at four. Don’t let me forget.', tool: 'Calendar', why: 'This has a day and a time, so it should be stored as an event.' },
            ],
          },
        },
        takeaway: 'Requests do not always name the tool. “Should I dry clothes outside?” is really a weather question. Working that out is the hard part for an assistant.',
        hints: ['Ask what information would answer each request.', 'A countdown and a date are two different things.'],
      },
      {
        id: 'not-a-friend', stage: 'experiment', type: 'trueFalse',
        statement: 'If an assistant says “Sorry, I didn’t catch that”, it feels embarrassed.',
        answer: false,
        explanation: 'The people who built it chose a polite sentence for times when the words are unclear. It is a useful message, not a feeling.',
        hints: ['Who wrote the polite sentence?'],
      },
      {
        id: 'clear-request', stage: 'create', type: 'promptBuilder',
        instructions: 'Rescue Amina’s rice. Build a request with nothing important missing. Then change the choices to make a request for a different job.',
        fields: [
          { id: 'action', label: 'What should it do?', options: ['Set a timer', 'Add a reminder', 'Make a shopping list'] },
          { id: 'detail', label: 'How long, when, or what is in it?', options: ['for ten minutes', 'for 6 o’clock this evening', 'with rice, onions and pepper'] },
          { id: 'label', label: 'What should it be called?', options: ['“Check the rice”', '“Feed the hens”', '“Stew for Sunday”'] },
        ],
        template: '{action} {detail}, and call it {label}.',
        checklist: ['It says exactly what to do', 'It gives a time or the details', 'It has no private information in it'],
      },
      {
        id: 'your-assistant', stage: 'reflect', type: 'reflection',
        question: 'Which small job would you give to an assistant, and which job would you rather do yourself?',
        starters: ['I would let it…', 'I would rather… myself because…'], minWords: 10,
      },
      {
        id: 'assistant-rules', stage: 'reflect', type: 'parentDiscussion',
        question: 'What should our family never say to a digital assistant or type into one?',
        tip: 'Passwords, home address and bank details are good starting points. Many assistants send recordings to a company’s computers.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'ordering', prompt: 'Somebody asks an assistant to translate “water”. Put the steps in order.',
        items: ['Turn the sound into words', 'Work out that a translation is wanted', 'Use the translator', 'Say the answer'],
        explanation: 'The assistant needs words before it can work out the request, and it needs a result before it can answer.', hints: ['What does it have right after you speak?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which request is the clearest?',
        options: [{ id: 'a', text: 'Remind me later.' }, { id: 'b', text: 'Do the usual thing.' }, { id: 'c', text: 'Don’t forget the hens.' }, { id: 'd', text: 'Remind me at 5 p.m. to feed the hens.' }],
        answer: 'd', explanation: 'It gives the action, the time and the job. The others leave something for the assistant to guess.', hints: ['Which one answers both “what?” and “when?”'],
      },
      {
        id: 'q3', type: 'trueFalse', statement: 'Every part of a digital assistant is AI.', answer: false,
        explanation: 'Recognising speech usually uses AI, but a timer or a calculator tool follows fixed rules.', hints: ['Think about the timer.'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'The assistant hears “play drums” when Kunle said “play dreams”. It plays drumming. Which step failed first?',
        options: [{ id: 'a', text: 'Turning the sound into words' }, { id: 'b', text: 'Playing the music' }, { id: 'c', text: 'Speaking the reply' }],
        answer: 'a', explanation: 'The wrong word was written down at the start. The music tool did exactly what it was asked.', hints: ['Which step is about hearing the right word?'],
      },
    ],
    parentQuestion: 'What has to be in a request so that an assistant does not have to guess?',
  },
  {
    number: 7,
    description: 'Cloth, drums and a lucky shirt: find patterns, continue them and catch one that is not real.',
    objectives: ['Find the rule in a repeating or growing pattern', 'Explain why more examples make a pattern easier to trust', 'Recognise a coincidence that looks like a pattern'],
    skills: ['logic', 'data'],
    blocks: [
      { id: 'cloth', stage: 'discover', type: 'image', src: 'art:pattern-cloth', alt: 'Bright cloth with shapes that repeat in rows', caption: 'What would come next if the cloth were longer?' },
      {
        id: 'torn-cloth', stage: 'discover', type: 'multipleChoice',
        question: 'A corner of printed cloth is torn off. The row reads: circle, circle, leaf, circle, circle, leaf, circle… What was printed next?',
        options: [{ id: 'a', text: 'A leaf' }, { id: 'b', text: 'A star' }, { id: 'c', text: 'A circle' }, { id: 'd', text: 'Nobody could make a good guess' }],
        answer: 'c',
        explanation: 'The part that repeats is “circle, circle, leaf”. After the second leaf we have seen only one circle, so another circle is due. The easy mistake is to jump straight to the leaf.',
        hints: ['Clap the row: soft, soft, loud. Where in the clap did it stop?'],
      },
      {
        id: 'pattern-talk', stage: 'understand', type: 'richText',
        body: 'A **pattern** is something that follows a rule you can use to guess what comes next. Cloth has patterns. So do drumbeats, seasons and the order of children in a dinner queue.\n\nComputers can search for patterns too. They work with **numbers**, so everything has to be turned into numbers first. A cloth photo becomes numbers for colour. A drumbeat becomes numbers for loudness. Then the computer can check thousands of rows for something that keeps coming back.',
      },
      {
        id: 'continue-it', stage: 'experiment', type: 'simulation', title: 'Pattern workshop',
        instructions: 'Four patterns, four different kinds of rule. Say each row aloud before you choose. Then finish this sentence in your head: “The rule is…”',
        setup: {
          simulation: 'pattern',
          config: {
            sequences: [
              { items: ['🔺', '🔵', '🔵', '🔺', '🔵', '🔵', '🔺'], options: ['🔺', '🔵', '🟨'], answer: '🔵', rule: 'One triangle and two circles, again and again.' },
              { items: ['dum', 'dum tak', 'dum tak tak', 'dum tak tak tak'], options: ['dum', 'dum dum tak', 'dum tak tak tak tak'], answer: 'dum tak tak tak tak', rule: 'Each beat keeps one “dum” and adds one more “tak”.' },
              { items: ['5', '10', '15', '20'], options: ['21', '25', '30', '40'], answer: '25', rule: 'Count up in fives.' },
              { items: ['🌑 small', '🌕 small', '🌑 big', '🌕 big', '🌑 small'], options: ['🌕 small', '🌑 big', '🌕 big'], answer: '🌕 small', rule: 'The colour changes every time, and the size changes after every two.' },
            ],
          },
        },
        takeaway: 'Each pattern had its own kind of rule: repeating, growing, counting, or two things changing at once. You tested a rule against the whole row. A good learner, human or machine, does that too.',
        hints: ['Cover the last item. Would your rule have guessed it?', 'In the last row, follow the colour first. Then go back and follow the size.'],
      },
      {
        id: 'lucky-shirt', stage: 'experiment', type: 'story', title: 'Sadiq’s lucky shirt',
        panels: [
          { text: 'Sadiq wears his green shirt on Monday. His team wins. He wears it again on Wednesday. They win again.' },
          { speaker: 'Sadiq', text: 'It’s the shirt! Green shirt, we win. That’s a pattern.' },
          { speaker: 'Coach Lami', text: 'Two matches? Bring me twenty and we can talk. And tell me what happened on days when you wore blue.' },
        ],
      },
      {
        id: 'shirt-check', stage: 'experiment', type: 'multipleChoice',
        question: 'What would be the best way to test Sadiq’s idea?',
        options: [{ id: 'a', text: 'Look at many matches, with the green shirt and without it' }, { id: 'b', text: 'Ask Sadiq how sure he feels' }, { id: 'c', text: 'Wait for one more win in the green shirt' }],
        answer: 'a',
        explanation: 'Two wins could easily be luck. To test the idea you need plenty of matches, and you need the blue-shirt days to compare with. Feeling sure is not evidence.',
        hints: ['What did Coach Lami ask for?'],
      },
      {
        id: 'coincidence', stage: 'create', type: 'richText',
        body: 'When two things happen together by luck, we call it a **coincidence**. A computer can be fooled by one, just like Sadiq. If every goat photo it learns from has green grass in it, it may link *grass* with “goat”. Then a goat on a sandy road could confuse it.\n\nKeep that in mind as you design a pattern of your own.',
      },
      {
        id: 'own-pattern', stage: 'create', type: 'reflection',
        question: 'Invent a pattern with at least six items, using words, sounds or shapes. Write the row, then the rule, then what comes next.',
        starters: ['My row is…', 'The rule is…', 'Next comes…'], minWords: 15,
      },
      {
        id: 'daily-pattern', stage: 'reflect', type: 'reflection',
        question: 'Name a pattern in your day that is usually true but not always. What breaks it?',
        starters: ['Usually…', 'But sometimes…'], minWords: 8,
      },
      {
        id: 'coincidence-chat', stage: 'reflect', type: 'parentDiscussion',
        question: 'Do we have any “lucky” habits in our family? How could we find out whether they really work?',
        tip: 'Keep it playful. The point is to compare days with the habit and days without it.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What comes next? red, yellow, yellow, red, yellow, yellow, red, yellow…',
        options: [{ id: 'a', text: 'red' }, { id: 'b', text: 'yellow' }, { id: 'c', text: 'green' }],
        answer: 'b', explanation: 'The repeating part is red, yellow, yellow. The row has reached red, yellow, so one more yellow is needed.', hints: ['Find the part that repeats and count how far through it you are.'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'Before a computer can look for patterns in a photo, the photo has to be turned into numbers.', answer: true,
        explanation: 'Computers work with numbers. A photo is stored as numbers that describe the colour of each tiny square.', hints: ['What kind of information do computers work with?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Ngozi saw one white cat steal a fish. She says, “White cats always steal fish.” What is the problem?',
        options: [{ id: 'a', text: 'Cats do not eat fish' }, { id: 'b', text: 'White is not a real colour' }, { id: 'c', text: 'Fish cannot be stolen' }, { id: 'd', text: 'One example is too few to show a pattern' }],
        answer: 'd', explanation: 'One cat tells us about one cat. She would need to watch many cats, of many colours.', hints: ['How many cats did she see?'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'A computer learned “bicycle” from photos that were all taken in the rain. What might confuse it?',
        options: [{ id: 'a', text: 'A bicycle on a sunny day' }, { id: 'b', text: 'A photo with a bicycle in the rain' }, { id: 'c', text: 'The word “bicycle” being long' }],
        answer: 'a', explanation: 'It may have linked rain with “bicycle”. A sunny photo breaks that accidental pattern, just as sand did with the goat.', hints: ['What did all of its photos have in common, apart from the bicycle?'],
      },
    ],
    parentQuestion: 'What is the difference between a real pattern and a coincidence?',
  },
  {
    number: 8,
    description: 'A robot will do exactly what you say. Find the best sorting line for a cart full of oranges.',
    objectives: ['Write a sorting rule a robot could follow', 'Use one measurement to separate two groups', 'Explain why one simple rule can still make mistakes'],
    skills: ['logic', 'data'],
    blocks: [
      { id: 'sorter-art', stage: 'discover', type: 'image', src: 'art:robot-sorter', alt: 'A small robot arm placing objects into two boxes' },
      {
        id: 'big-problem', stage: 'discover', type: 'multipleChoice',
        question: 'Terver has oranges from a farm in Benue and tells a sorting robot, “Put the big ones here.” The robot does not move. Why not?',
        options: [{ id: 'a', text: 'Robots dislike oranges' }, { id: 'b', text: 'It has no way to tell what counts as “big”' }, { id: 'c', text: 'There are too few oranges' }, { id: 'd', text: 'The robot is being lazy' }],
        answer: 'b',
        explanation: '“Big” means one thing for an orange and another for an elephant. The robot needs something it can measure, such as “wider than 70 millimetres”.',
        hints: ['Would your idea of “big” be the same as your friend’s?'],
      },
      {
        id: 'measure', stage: 'understand', type: 'richText',
        body: 'To sort things, a machine needs a **feature**. A feature is something it can measure or check, such as weight, width or colour.\n\nNext it needs a **rule** that uses the feature. One simple kind of rule is a *dividing line*:\n\n- below the line, go in box A\n- on or above the line, go in box B\n\nPutting things into groups like this is called **classification**. A coin-sorting machine does it. So does Grandma when she separates good beans from bad ones.',
      },
      {
        id: 'good-feature', stage: 'understand', type: 'multipleChoice',
        question: 'You want a robot to separate full water bottles from empty ones of the same kind. Which feature is most useful?',
        options: [{ id: 'weight', text: 'Weight' }, { id: 'height', text: 'Height' }, { id: 'cap', text: 'Colour of the cap' }],
        answer: 'weight',
        explanation: 'The bottles are the same height and have the same cap, full or empty. Only the weight changes. A feature helps when it is different for the two groups.',
        hints: ['Which one changes when the water is poured out?'],
      },
      {
        id: 'orange-line', stage: 'experiment', type: 'simulation', title: 'Draw the line',
        instructions: 'Terver’s customers want two boxes: **juice** oranges, which are small, and **table** oranges, which are large. A person has already said which box each one belongs in.\n\nMove the dividing line until at least 9 of the 10 oranges land in the right box. Can you get all 10? Look closely at the ones near the middle.',
        setup: {
          simulation: 'classification',
          config: {
            feature: 'Width of the orange', lowLabel: 'Juice', highLabel: 'Table', min: 50, max: 95, unit: 'mm',
            items: [
              { name: 'Orange A', value: 55, label: 'low' }, { name: 'Orange B', value: 82, label: 'high' },
              { name: 'Orange C', value: 61, label: 'low' }, { name: 'Orange D', value: 74, label: 'high' },
              { name: 'Orange E', value: 66, label: 'low' }, { name: 'Orange F', value: 88, label: 'high' },
              { name: 'Orange G', value: 77, label: 'low' }, { name: 'Orange H', value: 72, label: 'high' },
              { name: 'Orange I', value: 58, label: 'low' }, { name: 'Orange J', value: 79, label: 'high' },
            ],
            targetAccuracy: 0.9,
          },
        },
        takeaway: 'No line gets all ten right. Orange G is wide, yet a person put it in the juice box, perhaps because it had a bruise. Width alone cannot show that. When one feature is not enough, real systems use several.',
        hints: ['Start with the line far to the left and move it slowly. Watch what each move fixes.', 'Look at the widest small orange and the narrowest large one, and ignore the odd one out.'],
      },
      {
        id: 'who-is-odd', stage: 'experiment', type: 'trueFalse',
        statement: 'If the robot also had a camera that could spot bruises, it might sort Orange G correctly.',
        answer: true,
        explanation: 'If a bruise is why Orange G went into the juice box, a second feature could catch it. More features can help, as long as they have something to do with the job.',
        hints: ['What could a camera notice that a ruler cannot?'],
      },
      {
        id: 'sorting-rule', stage: 'create', type: 'promptBuilder',
        instructions: 'Write a rule for a robot of your own. Choose something to sort, a feature the robot can measure, and a dividing line with a number in it.',
        fields: [
          { id: 'things', label: 'Things to sort', options: ['footballs', 'pencils', 'tomatoes', 'stones'] },
          { id: 'feature', label: 'Feature to measure', options: ['weight', 'length', 'width'] },
          { id: 'line', label: 'Your line (a number and a unit)', options: ['10 centimetres', '400 grams', '60 millimetres'] },
          { id: 'low', label: 'Below the line goes to…', options: ['the small box', 'the repair shelf'] },
          { id: 'high', label: 'On or above the line goes to…', options: ['the large box', 'the ready shelf'] },
        ],
        template: 'Measure the {feature} of the {things}.\nIF it is below {line}, put it in {low}.\nOTHERWISE, put it in {high}.',
        checklist: ['The robot can measure the feature', 'The number and unit suit the thing being sorted', 'Every item has somewhere to go'],
      },
      {
        id: 'rule-fails', stage: 'reflect', type: 'reflection',
        question: 'Think of one item that your rule would put in the wrong place. Why would the rule miss it?',
        starters: ['My rule would be wrong about…', 'That is because…'], minWords: 8,
      },
      {
        id: 'sort-at-home', stage: 'reflect', type: 'parentDiscussion',
        question: 'Sort something at home together, such as spoons or socks, using one written rule and no talking. Where does the rule break down?',
        tip: 'Follow the rule exactly as your child wrote it, even when the result is silly.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What is a feature?',
        options: [{ id: 'a', text: 'The box where sorted things go' }, { id: 'b', text: 'A mistake made by a robot' }, { id: 'c', text: 'Something that can be measured or checked, like weight' }],
        answer: 'c', explanation: 'The feature is what the machine looks at to decide. The box is the result of the decision.', hints: ['Width was the feature for the oranges.'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which instruction could a robot follow without guessing?',
        options: [{ id: 'a', text: 'If the yam weighs 2 kilograms or more, use the red crate. Otherwise, use the blue one.' }, { id: 'b', text: 'Put the nice yams in the red crate.' }, { id: 'c', text: 'Sort the yams the way my aunt does.' }],
        answer: 'a', explanation: 'It names something to measure and a number, and every yam has a place to go. “Nice” cannot be measured.', hints: ['Which one can be checked with a scale?'],
      },
      {
        id: 'q3', type: 'dragDrop', prompt: 'The line is 50 grams. Below it goes to Light. On or above it goes to Heavy. Sort these eggs.',
        categories: [{ id: 'light', label: 'Light' }, { id: 'heavy', label: 'Heavy' }],
        items: [
          { id: 'e1', text: '47 grams', category: 'light' }, { id: 'e2', text: '50 grams', category: 'heavy' },
          { id: 'e3', text: '63 grams', category: 'heavy' }, { id: 'e4', text: '49 grams', category: 'light' },
        ],
        explanation: 'The rule says “on or above”, so exactly 50 grams counts as Heavy. Good rules say what happens on the line itself.', hints: ['Read what happens to an egg that is exactly on the line.'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'For separating ripe tomatoes from green ones, the best feature would be the name of the farmer.', answer: false,
        explanation: 'One farmer can bring both ripe and green tomatoes. Colour is different for the two groups, so it helps.', hints: ['Is the farmer’s name different for ripe and green ones?'],
      },
    ],
    parentQuestion: 'Why could the robot not follow the instruction “put the big ones here”?',
  },
  {
    number: 9,
    description: 'What is a wuzzle? Nobody will tell you. Work it out from examples, the way a learning machine does.',
    objectives: ['Work out a hidden rule from labelled examples', 'Explain the difference between writing a rule and learning one', 'Show how poor examples can teach the wrong rule'],
    skills: ['ai-literacy', 'logic', 'data'],
    blocks: [
      {
        id: 'wuzzle-puzzle', stage: 'discover', type: 'richText',
        body: 'Wuzzle is a made-up word. Here are six clues.\n\n**These are wuzzles**\n\n- a blue cup with a handle\n- a red bucket with a handle\n- a green bag with a handle\n\n**These are not wuzzles**\n\n- a blue ball\n- a red plate\n- a green stool\n\nNo one will tell you what the word means. Study the clues and make up your mind before you scroll on.',
      },
      {
        id: 'wuzzle-idea', stage: 'discover', type: 'multipleChoice',
        question: 'Which idea fits all six clues?',
        options: [{ id: 'colour', text: 'A wuzzle is something blue' }, { id: 'hold', text: 'A wuzzle is something you can carry in one hand' }, { id: 'handle', text: 'A wuzzle is something with a handle' }],
        answer: 'handle',
        explanation: 'Every wuzzle has a handle and none of the others do. Blue fails because the ball is blue. “Carry in one hand” fails because you can carry a ball or a plate that way too.',
        hints: ['Test each idea on the things that are not wuzzles.'],
      },
      {
        id: 'machine-learning', stage: 'understand', type: 'richText',
        body: 'Nobody gave you the rule. You found it by comparing **labelled examples**. That is the main idea behind **machine learning**, a kind of AI in which a computer finds patterns in examples instead of being given every rule.\n\nThere is a big difference in size. You needed six clues. A real system may need thousands or even millions. You also brought along everything you already know about cups and buckets. A computer starts without any of that.\n\nLooking for the pattern is called **training**. What the computer has at the end is called a **model**.',
      },
      {
        id: 'wuzzle-words', stage: 'understand', type: 'glossary',
        terms: [
          { term: 'Machine learning', meaning: 'Building a computer system by letting it find patterns in examples.' },
          { term: 'Label', meaning: 'The right answer attached to an example, like “wuzzle” or “not wuzzle”.' },
          { term: 'Training', meaning: 'The stage when the computer adjusts itself to fit the examples.' },
          { term: 'Model', meaning: 'What training produces. It is used to make predictions about new things.' },
        ],
      },
      {
        id: 'wuzzle-test', stage: 'experiment', type: 'simulation', title: 'Is it a wuzzle?',
        instructions: 'You have been trained. Now for the test: seven things you have **not** seen before. Label each one using only the rule you found.',
        setup: {
          simulation: 'data-labelling',
          config: {
            question: 'Wuzzle or not a wuzzle?',
            labels: ['Wuzzle', 'Not a wuzzle'],
            items: [
              { text: 'A black kettle with a handle', label: 'Wuzzle', why: 'It has a handle. The new colour does not matter.' },
              { text: 'A blue marble', label: 'Not a wuzzle', why: 'There is no handle. Being blue is not enough.' },
              { text: 'A round tray with smooth edges', label: 'Not a wuzzle', why: 'Smooth edges mean there is nothing to hold it by.' },
              { text: 'A yellow frying pan with a long handle', label: 'Wuzzle', why: 'A long handle is still a handle.' },
              { text: 'A cup whose handle has snapped off', label: 'Not a wuzzle', why: 'It is a cup, but the handle has gone. The rule is about handles, not cups.' },
              { text: 'A suitcase with a handle on top', label: 'Wuzzle', why: 'It is much bigger than a cup, but size was never part of the rule.' },
              { text: 'A green leaf', label: 'Not a wuzzle', why: 'It shares a colour with the green bag, and nothing else.' },
            ],
            targetAccuracy: 1,
          },
        },
        takeaway: 'You got new things right by using the pattern, not by remembering the old list. That is the real test of learning, for a person or a machine.',
        hints: ['Forget colour and size. They were distractions.', 'One item changed after an accident. Judge it as it is now.'],
      },
      {
        id: 'rule-or-learn', stage: 'experiment', type: 'dragDrop',
        prompt: 'How was each program made?',
        categories: [{ id: 'written', label: 'A person wrote the rule' }, { id: 'learned', label: 'It learned from examples' }],
        items: [
          { id: 'fine', text: 'If a library book is 7 days late, charge ₦50', category: 'written' },
          { id: 'hand', text: 'Reads handwriting after training on many written pages', category: 'learned' },
          { id: 'age', text: 'If a player is under 10, show the easy level', category: 'written' },
          { id: 'engine', text: 'Spots a faulty engine after training on recordings of good and bad ones', category: 'learned' },
          { id: 'bell', text: 'Ring the bell every 40 minutes', category: 'written' },
        ],
        explanation: 'Late fees and bells can be written down exactly. Handwriting and engine sounds are messy, so examples work better. Neither way is always best.',
        hints: ['Words like “if” and “every” often show a written rule.', 'Look for the word that names the learning stage.'],
      },
      {
        id: 'invent-word', stage: 'create', type: 'reflection',
        question: 'Invent your own mystery word. Write three things that are examples of it and three that are not. Hide the rule in one last sentence at the end.',
        starters: ['My word is…', 'These are…', 'These are not…', 'The secret rule is…'], minWords: 25,
      },
      {
        id: 'bad-teacher', stage: 'reflect', type: 'reflection',
        question: 'Suppose every wuzzle you were shown had been red. What wrong rule might you have learned?',
        starters: ['I might have thought…'], minWords: 6,
      },
      {
        id: 'mystery-word-game', stage: 'reflect', type: 'parentDiscussion',
        question: 'Try your mystery word on someone at home. How many examples do they need before they find the rule?',
        tip: 'Guess wrongly on purpose once, and ask your child to give you a better example.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What makes machine learning different from ordinary programming?',
        options: [{ id: 'a', text: 'The computer has no electricity' }, { id: 'b', text: 'The computer finds patterns in examples' }, { id: 'c', text: 'No people are involved at any point' }, { id: 'd', text: 'The computer never makes mistakes' }],
        answer: 'b', explanation: 'In ordinary programming people write the rules. In machine learning the patterns come from examples, but people still choose and check those examples.', hints: ['How did you find out what a wuzzle was?'],
      },
      {
        id: 'q2', type: 'matching', prompt: 'Match the wuzzle game to machine learning.',
        pairs: [{ left: 'The six clues', right: 'Training examples' }, { left: 'The word “wuzzle” beside a cup', right: 'A label' }, { left: 'The black kettle', right: 'A new item to test on' }],
        explanation: 'You learned from the clues, the word beside each one was its label, and the kettle checked what you had learned.', hints: ['Which one had you not seen while you were learning?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'These are bimbas: a hen, a duck, a parrot. These are not: a goat, a fish, a bee. What is a bimba most likely to be?',
        options: [{ id: 'a', text: 'Anything that flies' }, { id: 'b', text: 'Any animal' }, { id: 'c', text: 'A bird' }],
        answer: 'c', explanation: 'All three are birds. “Anything that flies” fails because a bee flies and is not a bimba. “Any animal” fails because of the goat.', hints: ['Use the bee to test your idea.'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'A good test for a trained model uses examples that it has not seen before.', answer: true,
        explanation: 'If you test it on old examples, it may only be repeating them. New examples show whether the pattern really works.', hints: ['Why did the wuzzle test use a kettle and not the blue cup?'],
      },
    ],
    parentQuestion: 'How did you find out what a wuzzle was when nobody told you the rule?',
  },
  {
    number: 10,
    description: 'Turn a drawing into tiny squares and find out what a computer really gets when it “looks”.',
    objectives: ['Explain that a digital picture is made of numbered squares', 'Paint a shape that a matching program recognises', 'Say why varied photos help image recognition'],
    skills: ['ai-literacy', 'data'],
    blocks: [
      {
        id: 'window', stage: 'discover', type: 'story', title: 'Counting windows',
        panels: [
          { text: 'Boma and Tari are on the phone. Boma has a drawing, and Tari must copy it without seeing it.' },
          { speaker: 'Boma', text: 'It’s a… thing. Wide at the top. Then it goes in. Then out again.' },
          { speaker: 'Tari', text: 'A vase? A person? I’m lost.' },
          { speaker: 'Boma', text: 'Fine. Take squared paper, five by five. Row one: colour all five. Row two: leave one, colour three, leave one.' },
          { text: 'Five rows later, Tari looks down and laughs. It is a talking drum.' },
        ],
      },
      {
        id: 'why-squares', stage: 'discover', type: 'multipleChoice',
        question: 'Why did the squares work better than “it goes in, then out again”?',
        options: [{ id: 'a', text: 'Each square has an exact answer: coloured or not' }, { id: 'b', text: 'Squares are prettier than words' }, { id: 'c', text: 'Tari is bad at listening' }],
        answer: 'a',
        explanation: '“It goes in” can mean many shapes. “Coloured” or “not coloured” leaves nothing to guess. Computers need that kind of exact information.',
        hints: ['Could two people understand “it goes in” in different ways?'],
      },
      {
        id: 'pixels', stage: 'understand', type: 'richText',
        body: 'A digital photo works like Boma’s squared paper, only with millions of squares. Each tiny square is called a **pixel**. A computer stores numbers for every pixel to say what colour it is.\n\nSo when we say a computer “looks” at a photo of your uncle, remember what it receives: a very long list of numbers. There is no uncle in the list, just numbers for brown, white and blue.\n\n**Image recognition** means finding patterns in those numbers that usually go with a certain thing.',
      },
      {
        id: 'numbers-check', stage: 'understand', type: 'trueFalse',
        statement: 'A computer sees a photo of a mango and remembers how sweet mangoes are.',
        answer: false,
        explanation: 'The photo reaches the computer as numbers for colour. It has never tasted anything, so the sweetness is in your memory, not in the machine.',
        hints: ['What is a photo made of once it is inside a computer?'],
      },
      {
        id: 'paint-drum', stage: 'experiment', type: 'simulation', title: 'Paint a talking drum',
        instructions: 'This simple matcher has four pictures stored: **Drum**, **Kite**, **Ladder** and **Cup**. It counts how many of your 25 squares are the same as each one.\n\n1. Paint a drum that is wide at the top and bottom and narrow in the middle.\n2. Get the match to 88% or more.\n3. Change one or two squares and see what happens to the number.\n\nReal image recognition learns patterns from many photos. This matcher only compares squares.',
        setup: {
          simulation: 'image-recognition',
          config: {
            templates: [
              { name: 'Drum', grid: ['#####', '.###.', '..#..', '.###.', '#####'] },
              { name: 'Kite', grid: ['..#..', '.###.', '#####', '.###.', '..#..'] },
              { name: 'Ladder', grid: ['#...#', '#####', '#...#', '#####', '#...#'] },
              { name: 'Cup', grid: ['####.', '#..##', '#..##', '####.', '.....'] },
            ],
            target: 'Drum', minConfidence: 0.88,
          },
        },
        takeaway: 'A few wrong squares did not matter, because the drum was still the closest match. But if you slid the whole drum one square sideways, the number would fall sharply. Real systems must cope with things that move, turn and hide.',
        hints: ['Boma described the first two rows in the story.', 'The bottom half is the top half upside down.', 'Think about which row should be the thinnest.'],
      },
      {
        id: 'tricky-photos', stage: 'experiment', type: 'matching',
        prompt: 'A photo app keeps missing kekes. Match each problem to photos that would help it learn.',
        pairs: [
          { left: 'It misses kekes after sunset', right: 'Photos taken at night' },
          { left: 'It misses kekes seen from behind', right: 'Photos from every side' },
          { left: 'It misses kekes in crowds', right: 'Photos where people block part of the view' },
          { left: 'It only finds yellow kekes', right: 'Photos of kekes painted in other colours' },
        ],
        explanation: 'Each gap in the examples became a gap in what the app could recognise. Adding thousands more sunny photos of yellow kekes would fix none of these.',
        hints: ['Ask what was missing from the first set of photos.'],
      },
      {
        id: 'photo-plan', stage: 'create', type: 'reflection',
        question: 'Plan a photo collection to teach a computer one object, such as a slipper, a broom or a cooking pot. Describe five different photos you would include, and say why.',
        starters: ['My object is…', 'One photo shows it…', 'Another shows it…', 'I need this one because…'], minWords: 25,
      },
      {
        id: 'eyes-and-numbers', stage: 'reflect', type: 'reflection',
        question: 'What can you tell from a photo of a birthday party that a list of numbers would not feel or remember?',
        starters: ['I could tell…'], minWords: 8,
      },
      {
        id: 'grid-game', stage: 'reflect', type: 'parentDiscussion',
        question: 'Draw a secret picture on a five-by-five grid and describe it square by square. Can the other person guess it before the last row?',
        tip: 'Notice when they guess. People often recognise a shape long before it is finished.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What is a pixel?',
        options: [{ id: 'a', text: 'A kind of camera' }, { id: 'b', text: 'A robot’s eye' }, { id: 'c', text: 'One tiny square of a digital picture' }, { id: 'd', text: 'A drawing of a drum' }],
        answer: 'c', explanation: 'Digital pictures are made of many tiny coloured squares. Each one is stored as numbers.', hints: ['Think of the squared paper.'],
      },
      {
        id: 'q2', type: 'ordering', prompt: 'Put these in order for an app that names flowers.',
        items: ['The camera takes a photo', 'The photo is stored as numbers', 'The app compares patterns in the numbers with what it learned', 'The app shows its best guess'],
        explanation: 'The photo has to become numbers before patterns can be found, and the guess comes last.', hints: ['What does the app show you at the very end?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'An app learned “shoe” only from photos of black school shoes. Which photo is it most likely to miss?',
        options: [{ id: 'a', text: 'A black school shoe on a mat' }, { id: 'b', text: 'An orange rubber sandal' }, { id: 'c', text: 'Two black school shoes' }],
        answer: 'b', explanation: 'The sandal has a different colour, shape and material from everything in its examples.', hints: ['Which photo is least like the ones it learned from?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'When a photo app gives a name to an object, it is making a best guess that can be wrong.', answer: true,
        explanation: 'It picks the closest pattern. An unusual angle or bad light can make the wrong thing look closest.', hints: ['Think about bad light and odd angles.'],
      },
    ],
    parentQuestion: 'What does a computer actually receive when it is given a photo?',
  },
];
