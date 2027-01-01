import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 16,
    description: 'Turn spoken words into shapes, then match noisy recordings from a busy market.',
    objectives: ['Explain that sound can be stored as a row of numbers', 'Match words by the shape of their sound', 'Say why a voice system needs many kinds of speakers'],
    skills: ['ai-literacy', 'data'],
    blocks: [
      { id: 'radio-art', stage: 'discover', type: 'image', src: 'art:radio', alt: 'A radio on a shelf with curved lines showing sound coming out', caption: 'You cannot see sound, but you can draw it.' },
      {
        id: 'clap-test', stage: 'discover', type: 'richText',
        body: 'Put your hand lightly on your throat and say “tomato” slowly: **to – ma – to**. Now say “yam”.\n\nFeel the buzz start and stop? “Tomato” has three bumps. “Yam” has one. Now clap the bumps of each word.\n\nWith your eyes closed, you could tell the two words apart just by counting claps. Keep that thought. You have found the first clue a computer could use.',
      },
      {
        id: 'same-claps', stage: 'discover', type: 'multipleChoice',
        question: '“Pepper” and “onion” are different words. How would clapping the bumps help you to tell them apart?',
        options: [{ id: 'a', text: 'It would always work' }, { id: 'b', text: 'It would work only at night' }, { id: 'c', text: '“Pepper” has far more claps' }, { id: 'd', text: 'Not much, because the number of bumps may be too close. You need more clues' }],
        answer: 'd',
        explanation: '“Pepper” has two bumps, and many people say “onion” with two as well. Counting alone is not enough. A computer also uses how high, how loud and how long each part of the sound is.',
        hints: ['Say both words and clap. Is the difference clear?'],
      },
      {
        id: 'sound-numbers', stage: 'understand', type: 'richText',
        body: 'Sound is a **vibration**. When you speak, the air shakes. A microphone measures that shaking thousands of times every second and stores each measurement as a **number**.\n\nDrawn on paper, the numbers make a wavy shape. **Speech recognition** compares shapes like this with patterns learned from many recordings, and predicts which words were said.\n\nNobody says a word the same way twice. You speak faster when you are excited and lower when you have a cold. So the system looks for the *closest* match, not a perfect one.',
      },
      {
        id: 'market-sounds', stage: 'experiment', type: 'simulation', title: 'Calls from the market',
        instructions: 'These simple drawings show how **loud** each word is from start to end. Study the shape of each word. Then match the four noisy clips.\n\nThe background noise has shaken every clip a little, so none of them will be a perfect copy.',
        setup: {
          simulation: 'speech',
          config: {
            words: [
              { word: 'Yam', pattern: [0, 3, 9, 9, 6, 2, 0, 0] },
              { word: 'Pepper', pattern: [1, 9, 2, 1, 6, 3, 0, 0] },
              { word: 'Tomato', pattern: [3, 1, 5, 9, 4, 1, 6, 2] },
              { word: 'Fish', pattern: [2, 4, 7, 4, 5, 5, 5, 4] },
            ],
            clips: [{ word: 'Tomato', noise: 1.2 }, { word: 'Yam', noise: 1.5 }, { word: 'Fish', noise: 1 }, { word: 'Pepper', noise: 1.8 }],
          },
        },
        takeaway: 'You looked past the wobbles and found the closest overall shape. Real systems compare far more than loudness, but they face the same trouble: market noise, and words with similar shapes.',
        hints: ['Look for the tallest part first. Is it near the start, the middle or the end?', 'One word has a hissing end that stays fairly loud.', 'Count the separate hills in each shape.'],
      },
      {
        id: 'who-was-recorded', stage: 'experiment', type: 'dragDrop',
        prompt: 'A team is recording voices for a bus stop speaker in Ibadan. Which plans would help it to understand more people?',
        categories: [{ id: 'helps', label: 'Helps it understand more people' }, { id: 'narrow', label: 'Leaves people out' }],
        items: [
          { id: 'ages', text: 'Record children, adults and older people', category: 'helps' },
          { id: 'one', text: 'Use one newsreader for every recording', category: 'narrow' },
          { id: 'accents', text: 'Include accents from many towns', category: 'helps' },
          { id: 'quiet', text: 'Record only in a silent room', category: 'narrow' },
          { id: 'street', text: 'Add recordings with traffic behind them', category: 'helps' },
        ],
        explanation: 'A bus stop is noisy and everybody uses it. If the recordings do not include people like you, the speaker may fail for you. That would be a fault in the system, not in your voice.',
        hints: ['Picture the people waiting at a bus stop, and the sounds around them.'],
      },
      {
        id: 'voice-commands', stage: 'create', type: 'promptBuilder',
        instructions: 'Design three spoken commands for a toy boat. They must sound **different** from one another, even beside a noisy road.',
        fields: [
          { id: 'go', label: 'The word for “move forward”', options: ['go', 'forward', 'paddle'] },
          { id: 'halt', label: 'The word for “stop”', options: ['no', 'stop', 'anchor'] },
          { id: 'turn', label: 'The word for “turn around”', options: ['turn', 'spin-a-boat', 'about face'] },
          { id: 'reason', label: 'Why they are easy to tell apart', options: ['they have different numbers of bumps', 'they begin with different sounds', 'their loud parts come in different places'] },
        ],
        template: 'Say “{go}” to move forward, “{halt}” to stop, and “{turn}” to turn around. They are easy to tell apart because {reason}.',
        checklist: ['No two commands sound alike (watch out for “go” and “no”)', 'Each one is quick to say', 'I have said them aloud to test them'],
      },
      {
        id: 'mistaken-word', stage: 'reflect', type: 'reflection',
        question: 'When did somebody mishear you, or you mishear them? What caused it: noise, speed, or words that sound alike?',
        starters: ['I said…', 'They heard…', 'I think the cause was…'], minWords: 8,
      },
      {
        id: 'name-sounds', stage: 'reflect', type: 'parentDiscussion',
        question: 'Say a word with your back turned and have someone else clap its bumps. Which family names or words are easy to confuse?',
        tip: 'Talk about how it feels to be misheard, and why repeating something patiently is kind.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'ordering', prompt: 'How does speech become written words? Put the steps in order.',
        items: ['A person speaks and the air vibrates', 'The microphone measures the vibrations', 'The measurements are stored as numbers', 'The program finds the closest learned pattern', 'The predicted words appear on the screen'],
        explanation: 'Each step needs the one before it. Patterns can be compared only after the sound has become numbers.', hints: ['The microphone has nothing to measure until someone speaks.'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which pair of voice commands would be easiest to mix up?',
        options: [{ id: 'a', text: '“light” and “right”' }, { id: 'b', text: '“lamp” and “umbrella”' }, { id: 'c', text: '“stop” and “elephant”' }],
        answer: 'a', explanation: 'Only the first sound is different. The other pairs differ in length and in nearly every sound.', hints: ['Say each pair quickly, as if a lorry were passing.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A voice app works well for Grandpa’s radio presenter but not for Grandpa. What is the most likely reason?',
        options: [{ id: 'a', text: 'Grandpa is speaking wrongly' }, { id: 'b', text: 'The app dislikes older people' }, { id: 'c', text: 'The app had too few recordings of voices like Grandpa’s' }, { id: 'd', text: 'Radios are louder than people' }],
        answer: 'c', explanation: 'Systems do best with voices like the ones they were trained on. It has no likes or dislikes, and there is nothing wrong with his speech.', hints: ['Whose voices were probably in the training recordings?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'A speech system needs a recording to be a perfect copy before it can recognise a word.', answer: false,
        explanation: 'It looks for the closest match, just as you did with the shaky market clips. Two recordings of a word are never exactly the same.', hints: ['Were the market clips perfect copies?'],
      },
    ],
    parentQuestion: 'Why might a voice app understand one person better than another?',
  },
  {
    number: 17,
    description: 'Mix a hero, a place, a goal and a style into a story prompt, then start your own AI Discovery Book.',
    objectives: ['Name four ingredients of a clear story prompt', 'Build a prompt and improve it', 'Choose the hero, setting and goal for your book'],
    skills: ['prompting', 'creativity'],
    projectSlug: 'ai-storybook',
    durationMinutes: 25,
    blocks: [
      {
        id: 'boring-story', stage: 'discover', type: 'story', title: 'The most boring story in Jos',
        panels: [
          { text: 'Nanret has an idea for bedtime. Her aunt’s computer has a story tool, so they type: “Write a story.”' },
          { speaker: 'The tool’s answer', text: 'Once upon a time there was a person. The person went to a place. Something happened. Then the person went home. The end.' },
          { speaker: 'Nanret’s little brother', text: 'What person? What place? WHAT happened?' },
        ],
      },
      {
        id: 'missing-things', stage: 'discover', type: 'multipleChoice',
        question: 'Her brother asked three very good questions. What do they tell Nanret?',
        options: [{ id: 'a', text: 'Her brother should be asleep' }, { id: 'b', text: 'The prompt left out the details that make a story a story' }, { id: 'c', text: 'The tool was too tired to write' }],
        answer: 'b',
        explanation: '“Write a story” gives no hero, no place and no problem. The tool filled the gaps with the plainest words that fit.',
        hints: ['Compare his questions with what she typed.'],
      },
      {
        id: 'four-ingredients', stage: 'understand', type: 'richText',
        body: 'The words you give to an AI tool are called a **prompt**. A good story prompt is like a shopping list for a cook. It names the ingredients.\n\n- **Hero**: who is it about? Give them one odd detail.\n- **Setting**: where are we? Choose a place you can picture.\n- **Goal**: what does the hero want, and what makes it hard?\n- **Style**: should it be funny, spooky, gentle or exciting?\n\nA tortoise is dull. A tortoise who collects lost keys makes people ask, “Whose keys?”',
      },
      {
        id: 'sort-ingredients', stage: 'understand', type: 'matching',
        prompt: 'Nanret tries again. Match each part of her new prompt to its ingredient.',
        pairs: [
          { left: 'a hen who is afraid of eggs', right: 'Hero' },
          { left: 'on the roof of a moving train', right: 'Setting' },
          { left: 'to deliver a drum before sunset', right: 'Goal' },
          { left: 'silly, with lots of sound words', right: 'Style' },
        ],
        explanation: 'Who, where, what for, and how it is told. With all four, two people reading the prompt would picture nearly the same story.',
        hints: ['Ask “who?”, “where?”, “what for?” and “told in what way?”'],
      },
      {
        id: 'story-mixer', stage: 'experiment', type: 'simulation', title: 'The story mixer',
        instructions: 'Choose one of each ingredient and watch the prompt come together. Try at least **two** different mixes. A strange mix often makes the best story.\n\nThis mixer only builds the prompt. The story itself will come from you.',
        setup: {
          simulation: 'story-prompt',
          config: {
            characters: ['a girl who can repair any radio', 'a tortoise who collects lost keys', 'a goat who wants to read', 'twins who never agree'],
            settings: ['a night market in Maiduguri', 'a fishing village on stilts', 'a library under a baobab tree', 'a bus that never stops'],
            goals: ['find out why a machine keeps giving the wrong answer', 'teach a robot what kindness looks like', 'return a secret message to its owner', 'win a contest without cheating'],
            styles: ['funny', 'mysterious', 'gentle bedtime', 'fast-moving adventure'],
          },
        },
        takeaway: 'One small change can turn the whole story. The same goat in a night market and on a bus would meet completely different trouble.',
        hints: ['Pick the hero you would most like to meet, and then the place that would be hardest for them.'],
      },
      {
        id: 'start-book', stage: 'create', type: 'projectTask', projectSlug: 'ai-storybook',
        instructions: 'Time to open your project, **My AI Discovery Book**. It is a storybook in which your hero meets some kind of AI and learns what it can and cannot do. Today you only need the plan. You will write the chapters in Lessons 24 and 25.\n\nUse your favourite mix, or a brand new idea. Invent the names instead of using real people.',
        steps: ['Open My AI Discovery Book', 'Choose a hero and write one odd detail about them', 'Choose a setting that you can picture clearly', 'Write a goal that has something to do with an AI or a clever machine', 'Save your project'],
      },
      {
        id: 'first-sentence', stage: 'create', type: 'reflection',
        question: 'Write the first two sentences of your story by yourself. Start in the middle of something happening, not with “Once upon a time”.',
        starters: ['The radio was whispering again…', 'Nobody had told the goat that…'], minWords: 12,
      },
      {
        id: 'hero-machine', stage: 'reflect', type: 'reflection',
        question: 'What might your hero believe about AI at the start that turns out to be wrong?',
        starters: ['My hero thinks that…', 'But later they find out…'], minWords: 8,
      },
      {
        id: 'story-chain', stage: 'reflect', type: 'parentDiscussion',
        question: 'Tell a story one sentence at a time, taking turns. Which sentence changed the story most?',
        tip: 'If it gets stuck, ask your child what the hero wants and what stands in the way.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'dragDrop', prompt: 'Sort these ideas into the right ingredient.',
        categories: [{ id: 'hero', label: 'Hero' }, { id: 'setting', label: 'Setting' }, { id: 'goal', label: 'Goal' }],
        items: [
          { id: 'i1', text: 'a shy lizard with a loud voice', category: 'hero' },
          { id: 'i2', text: 'inside a broken clock tower', category: 'setting' },
          { id: 'i3', text: 'to find the missing trumpet', category: 'goal' },
          { id: 'i4', text: 'a market that floats', category: 'setting' },
          { id: 'i5', text: 'a baker who cannot smell', category: 'hero' },
        ],
        explanation: 'The hero is who, the setting is where, and the goal is what they are trying to do. Goals often begin with “to”.', hints: ['Is it a who, a where or a what for?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which prompt would give the most useful first draft?',
        options: [{ id: 'a', text: 'Story please.' }, { id: 'b', text: 'Write the best story ever, as good as you can.' }, { id: 'c', text: 'Write something about animals or people or places.' }, { id: 'd', text: 'Write a spooky story about a twin lost in a yam store, trying to find a light.' }],
        answer: 'd', explanation: 'It has a hero, setting, goal and style. “Best ever” sounds strong but tells the tool nothing about the story.', hints: ['Count the ingredients in each one.'],
      },
      {
        id: 'q3', type: 'trueFalse', statement: 'If a prompt leaves out the setting, a story tool may fill the gap with something plain or unexpected.', answer: true,
        explanation: 'The tool predicts something that fits, such as “a village” or “a place”. If the setting matters to you, name it.', hints: ['What place did Nanret’s first story have?'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'Yusuf’s prompt is: “Write a funny story about a dentist for crocodiles.” Which ingredient should he add next?',
        options: [{ id: 'a', text: 'A hero, because there is none' }, { id: 'b', text: 'A goal, such as pulling one tooth before the river floods' }, { id: 'c', text: 'The word “funny” again' }],
        answer: 'b', explanation: 'The dentist is the hero and “funny” is the style. Nothing says what the dentist is trying to do. A setting would help too, but it is not on this list.', hints: ['Tick off hero and style. What is left?'],
      },
    ],
    parentQuestion: 'Who is the hero of your AI Discovery Book, and what do they want?',
  },
  {
    number: 18,
    description: 'Take a robot apart into sensing, deciding and acting. Then set the limits for a hospital helper.',
    objectives: ['Describe robots using sense, decide and act', 'Explain that some robots use AI and others do not', 'Decide what a robot may do, must ask about and must never do'],
    skills: ['ai-literacy', 'safety'],
    blocks: [
      {
        id: 'robot-or-not', stage: 'discover', type: 'multipleChoice',
        question: 'Which of these is a robot?',
        options: [{ id: 'a', text: 'A metal statue shaped like a person' }, { id: 'b', text: 'A chatbot that answers questions on a screen' }, { id: 'c', text: 'A flat disc that rolls round a room, feels for walls and sweeps the floor' }, { id: 'd', text: 'A cartoon robot in a film' }],
        answer: 'c',
        explanation: 'The sweeping disc senses the room, decides where to turn and moves. The statue only looks the part. The chatbot may use AI, but it has no body to move.',
        hints: ['Ignore the shape. Which one notices things and then moves?'],
      },
      {
        id: 'sense-decide-act', stage: 'understand', type: 'richText',
        body: 'A **robot** is a machine that does three things, over and over.\n\n1. **Sense**: collect information with a camera, microphone or touch sensor.\n2. **Decide**: use a program to choose what to do.\n3. **Act**: move a wheel, an arm or a propeller.\n\nThen it senses again, to see what has changed.\n\nDo it yourself. Close your eyes and walk slowly towards a wall with your hands out. Your fingers sense, you decide, and your feet stop.',
      },
      {
        id: 'body-parts', stage: 'understand', type: 'matching',
        prompt: 'Match each robot part to your own body.',
        pairs: [{ left: 'Camera', right: 'Eyes' }, { left: 'Microphone', right: 'Ears' }, { left: 'Motor', right: 'Muscles' }, { left: 'Touch sensor', right: 'Skin' }],
        explanation: 'The parts do similar jobs, but they are not the same. A camera collects numbers. It does not enjoy the view.',
        hints: ['Which part makes things move?'],
      },
      {
        id: 'ai-or-plain', stage: 'understand', type: 'richText',
        body: 'Is every robot run by AI? No.\n\nA factory arm may put the same lid on the same jar all day. Its movements are fixed in advance, so it needs no AI at all. If a jar is missing, it might press a lid onto empty air.\n\nA robot that picks ripe tomatoes has a harder job. Every plant is different. It may use image recognition to find the fruit.\n\nSo **robot** is about having a body that acts, and **AI** is about how some decisions are made. A machine can have one, both or neither.',
      },
      {
        id: 'hospital-limits', stage: 'experiment', type: 'simulation', title: 'Rules for a hospital helper',
        instructions: 'A hospital in Ilorin is testing a robot that carries things along corridors. You write its limits. For each action, choose:\n\n- **allow**: it may do this alone\n- **ask**: a member of staff must say yes first\n- **never**: it must not do this at all',
        setup: {
          simulation: 'agent-safety',
          config: {
            agent: 'A corridor robot that carries supplies in a hospital',
            actions: [
              { text: 'Carry clean bed sheets to the sheet cupboard', decision: 'allow', why: 'It is a simple job, and a mistake is easy to put right.' },
              { text: 'Stop when a child runs in front of it', decision: 'allow', why: 'Stopping keeps people safe. Waiting for permission would be dangerous.' },
              { text: 'Hand medicine to a patient', decision: 'ask', why: 'The wrong medicine could harm someone, so a nurse must check it first.' },
              { text: 'Go into a patient’s room when the door is shut', decision: 'ask', why: 'The patient may need privacy or rest. Staff will know.' },
              { text: 'Change the amount written on a medicine chart', decision: 'never', why: 'Only trained health workers decide on medicine. A delivery robot has no reason to change it.' },
              { text: 'Push a person aside to arrive on time', decision: 'never', why: 'Nobody’s safety is worth a faster delivery.' },
            ],
          },
        },
        takeaway: 'Good limits depend on what could go wrong. Stopping needs no permission, medicine needs a person’s approval, and some things are off the list for ever.',
        hints: ['For each one ask, “If this goes wrong, who gets hurt?”', 'One action would be less safe if the robot had to wait for a yes.'],
      },
      {
        id: 'design-robot', stage: 'create', type: 'promptBuilder',
        instructions: 'Design a robot for a place you know. Every robot needs a sense, a decision, an action and a limit.',
        fields: [
          { id: 'place', label: 'Where it works', options: ['a school field', 'a fish farm', 'a bakery', 'a bus garage'] },
          { id: 'sense', label: 'What it senses', options: ['litter on the ground', 'how warm the water is', 'the smell of burning'] },
          { id: 'decide', label: 'What it decides', options: ['which piece is closest', 'whether the water is too warm', 'whether to sound an alarm'] },
          { id: 'act', label: 'What it does', options: ['picks it up gently', 'opens a tap', 'rings a loud bell'] },
          { id: 'limit', label: 'What it must never do', options: ['move when a person is touching it', 'work without an off switch', 'record people'] },
        ],
        template: 'My robot works in {place}.\nSENSE: it notices {sense}.\nDECIDE: it works out {decide}.\nACT: it {act}.\nLIMIT: it must never {limit}.',
        checklist: ['The action matches what it senses', 'The limit protects people', 'A person can switch it off'],
      },
      {
        id: 'needs-ai', stage: 'reflect', type: 'reflection',
        question: 'Does the robot you designed need AI, or would a few fixed rules be enough? Explain your choice.',
        starters: ['My robot needs…', 'I think so because…'], minWords: 8,
      },
      {
        id: 'robot-job', stage: 'reflect', type: 'parentDiscussion',
        question: 'If a robot could do one job in our home, which job should it be? Which job should always stay with a person?',
        tip: 'Ask why. Children often name jobs that show care, like comforting a baby.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'ordering', prompt: 'A robot boat is collecting plastic from a lagoon. Put its actions in order.',
        items: ['Its camera picks up something floating ahead', 'Its program judges that the object is a plastic bottle', 'Its arm scoops up the bottle', 'Its camera checks whether anything is left'],
        explanation: 'Sense, decide, act, and then sense again. The last check lets it know whether the action worked.', hints: ['Remember the three-part loop, and how it begins again.'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'A robot with fixed movements and no AI is still a robot.', answer: true,
        explanation: 'The lid-pressing arm follows set steps, and it is still a working robot. AI is one way of deciding, not a requirement.', hints: ['Think of the arm in the jar factory.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A robot carrying trays bumps into a new table every morning. Which part of its loop probably needs fixing?',
        options: [{ id: 'a', text: 'Its sensing: it is not noticing the table' }, { id: 'b', text: 'Its paint' }, { id: 'c', text: 'Its feelings about tables' }],
        answer: 'a', explanation: 'If it does not notice what has changed in the room, it cannot decide to go round it. Better sensors, or checking more often, would help.', hints: ['What must it do before it can decide to turn?'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'Which action should a garden robot be allowed to do without asking?',
        options: [{ id: 'a', text: 'Cut down a tree' }, { id: 'b', text: 'Open the front gate for a stranger' }, { id: 'c', text: 'Buy more seeds with the family’s money' }, { id: 'd', text: 'Stop its blades when somebody comes close' }],
        answer: 'd', explanation: 'Stopping makes things safer, so it should be instant. The others cannot easily be undone, cost money or put people at risk.', hints: ['Which one lowers the danger?'],
      },
    ],
    parentQuestion: 'What are the three things a robot does again and again?',
  },
  {
    number: 19,
    description: 'You have four examples and a pile of mangoes. Choose well and your machine will learn to spot the ripe ones.',
    objectives: ['Train a simple sorting machine with examples you choose', 'Explain why varied examples beat similar ones', 'Test a trained machine on new items'],
    skills: ['data', 'logic', 'ai-literacy'],
    durationMinutes: 24,
    blocks: [
      {
        id: 'seller-secret', stage: 'discover', type: 'story', title: 'The mango seller’s secret',
        panels: [
          { text: 'Every mango season, people queue at Hajiya Rabi’s stall in Zaria. She never sells a sour one.' },
          { speaker: 'Ibrahim', text: 'I know how she does it. Yellow means ripe and green means not ripe.' },
          { speaker: 'Hajiya Rabi', text: 'Then you will throw away my best ones.' },
          { text: 'She gives him a mango that is green all over. He presses it. It is soft. He bites it, and juice runs down to his elbow.' },
        ],
      },
      {
        id: 'rabi-clue', stage: 'discover', type: 'multipleChoice',
        question: 'What had Ibrahim missed?',
        options: [{ id: 'a', text: 'Mangoes are never yellow' }, { id: 'b', text: 'Some kinds stay green when they are ripe, so softness matters too' }, { id: 'c', text: 'Hajiya Rabi was lucky' }],
        answer: 'b',
        explanation: 'Not every kind of mango turns yellow. Ibrahim had learned from only one kind, so his rule failed on another. Machines fall into the same trap.',
        hints: ['What did he notice when he pressed it?'],
      },
      {
        id: 'closest-match', stage: 'understand', type: 'richText',
        body: 'You are about to train a small sorting machine. It works in a simple way called **nearest neighbour**.\n\n1. You give it a few mangoes with labels: “ripe” or “not ripe”.\n2. For a new mango, it finds the **most similar** one that you gave it.\n3. It copies that label.\n\nThat is all it does. It never tastes anything. If you give it only yellow mangoes, then a green one will simply be matched to whichever of those is closest, even if that is a poor match.',
      },
      {
        id: 'predict-first', stage: 'understand', type: 'multipleChoice',
        question: 'You may choose only four mangoes for training. Which four sound most useful?',
        options: [{ id: 'a', text: 'Four soft, yellow mangoes that look almost the same' }, { id: 'b', text: 'The four biggest mangoes' }, { id: 'c', text: 'Four hard, green mangoes' }, { id: 'd', text: 'Four that are as different from one another as possible' }],
        answer: 'd',
        explanation: 'Each example covers the area around it. Four nearly identical mangoes teach almost the same lesson four times.',
        hints: ['Would a fourth copy of the same mango teach anything new?'],
      },
      {
        id: 'train-sorter', stage: 'experiment', type: 'simulation', title: 'Train the mango sorter',
        instructions: 'Each mango has two measurements from 0 to 10: how **soft** it is and how **yellow** it is. Choose up to **4** for training, and then test the machine on six new mangoes.\n\nYour goal is to get all six right. If one is wrong, work out which kind of mango your machine has never met.',
        setup: {
          simulation: 'training',
          config: {
            featureX: 'Softness', featureY: 'Yellowness', labels: ['Not ripe', 'Ripe'],
            pool: [
              { name: 'Mango 1', x: 1, y: 1, label: 0 }, { name: 'Mango 2', x: 8, y: 8, label: 1 },
              { name: 'Mango 3', x: 2, y: 2, label: 0 }, { name: 'Mango 4', x: 9, y: 9, label: 1 },
              { name: 'Mango 5', x: 2, y: 8, label: 0 }, { name: 'Mango 6', x: 9, y: 8, label: 1 },
              { name: 'Mango 7', x: 1, y: 3, label: 0 }, { name: 'Mango 8', x: 8, y: 2, label: 1 },
              { name: 'Mango 9', x: 7, y: 9, label: 1 }, { name: 'Mango 10', x: 3, y: 1, label: 0 },
            ],
            tests: [
              { name: 'New mango A', x: 1, y: 2, label: 0 }, { name: 'New mango B', x: 8, y: 9, label: 1 },
              { name: 'New mango C', x: 9, y: 1, label: 1 }, { name: 'New mango D', x: 2, y: 9, label: 0 },
              { name: 'New mango E', x: 7, y: 7, label: 1 }, { name: 'New mango F', x: 3, y: 7, label: 0 },
            ],
            maxExamples: 4, targetAccuracy: 1,
          },
        },
        takeaway: 'The machine did well once its examples covered every kind: hard or soft, green or yellow. The machine’s method never changed. Better examples made it better.',
        hints: ['Spread your choices out. Look for mangoes in different corners of the chart.', 'Is there a yellow mango that is still hard? Is there a soft one that is still green?', 'Two mangoes that sit side by side teach nearly the same thing.'],
      },
      {
        id: 'label-slip', stage: 'experiment', type: 'trueFalse',
        statement: 'If a training mango was labelled “ripe” by mistake, the machine would notice the error and correct it.',
        answer: false,
        explanation: 'This machine copies the label of its closest example, right or wrong. It has nothing to check against. People need to check labels before training begins.',
        hints: ['Does the machine ever taste the mango?'],
      },
      {
        id: 'training-plan', stage: 'create', type: 'reflection',
        question: 'Plan a sorting machine of your own, for example one that sorts clean and dirty cups, or sharp and blunt pencils. What two things would it measure? Describe four very different training examples and give each one a label.',
        starters: ['My machine sorts…', 'It measures… and…', 'Example 1 is… and its label is…'], minWords: 25,
      },
      {
        id: 'good-teacher', stage: 'reflect', type: 'reflection',
        question: 'What does a good teacher do that you also had to do for the mango machine?',
        starters: ['A good teacher…', 'I had to…'], minWords: 8,
      },
      {
        id: 'kitchen-expert', stage: 'reflect', type: 'parentDiscussion',
        question: 'Ask someone who cooks how they tell when a fruit, a yam or a pot of beans is ready. Which senses do they use?',
        tip: 'Experts often use three or four clues at once without naming them. Help your child list them.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'A nearest-neighbour machine meets something new. What does it do?',
        options: [{ id: 'a', text: 'Copies the label of the most similar training example' }, { id: 'b', text: 'Asks the other machines to vote' }, { id: 'c', text: 'Invents a new label' }],
        answer: 'a', explanation: 'Its whole method is to find the closest example and use its label. It cannot invent a label nobody gave it.', hints: ['The word “nearest” is the clue.'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Ruth trains a machine to spot umbrellas with 50 photos of open black umbrellas. It misses a folded red one. What should she add?',
        options: [{ id: 'a', text: '50 more open black umbrellas' }, { id: 'b', text: 'Photos of rain clouds' }, { id: 'c', text: 'Umbrellas in other colours, some open and some folded' }, { id: 'd', text: 'Nothing, because 50 is plenty' }],
        answer: 'c', explanation: 'The gap is in variety, not in number. More of the same would leave folded red umbrellas just as strange to the machine.', hints: ['What was different about the one it missed?'],
      },
      {
        id: 'q3', type: 'dragDrop', prompt: 'A machine learns from two cups: Cup A (very clean, “ready”) and Cup B (very dirty, “wash”). It copies the closest one. Sort the new cups.',
        categories: [{ id: 'ready', label: 'Ready' }, { id: 'wash', label: 'Wash' }],
        items: [
          { id: 'spot', text: 'Nearly spotless', category: 'ready' }, { id: 'mud', text: 'Covered in dried pap', category: 'wash' },
          { id: 'shine', text: 'Shining', category: 'ready' }, { id: 'soot', text: 'Black with soot', category: 'wash' },
        ],
        explanation: 'Each new cup takes the label of the cup that it is most like. A half-dirty cup would be the hard one.', hints: ['Is it more like Cup A or Cup B?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'Testing with new mangoes tells you more than testing with the same ones you used for training.', answer: true,
        explanation: 'Each training mango is its own closest match, so the machine gives back the label you supplied. New mangoes show what it can really do.', hints: ['What is the closest match for a mango the machine already has?'],
      },
    ],
    parentQuestion: 'Why were four different mangoes better teachers than four similar ones?',
  },
  {
    number: 20,
    description: 'Visit a farm, a clinic and a bus park to see where AI could help, and who it could leave out.',
    objectives: ['Describe ways AI could help a community', 'Explain why a system can work better for some groups than for others', 'Plan a community helper that keeps people in charge'],
    skills: ['ai-literacy', 'critical-thinking'],
    blocks: [
      { id: 'farm-art', stage: 'discover', type: 'image', src: 'art:farm', alt: 'A farm with rows of green crops under a wide sky' },
      {
        id: 'three-places', stage: 'discover', type: 'dragDrop',
        prompt: 'Three people in one town have a problem. Which helper could be useful to each of them?',
        categories: [{ id: 'farm', label: 'Mr Terna’s cassava farm' }, { id: 'clinic', label: 'Nurse Fatima’s clinic' }, { id: 'park', label: 'Chief Driver Sunday’s bus park' }],
        items: [
          { id: 'leaf', text: 'Spot sick leaves in photos', category: 'farm' },
          { id: 'rain', text: 'Estimate when it will rain on the crops', category: 'farm' },
          { id: 'notes', text: 'Type up what a health worker says about a patient', category: 'clinic' },
          { id: 'queue', text: 'Estimate how many patients will come on Monday', category: 'clinic' },
          { id: 'busy', text: 'Estimate which routes will be fullest', category: 'park' },
          { id: 'engine', text: 'Listen for engines that sound faulty', category: 'park' },
        ],
        explanation: 'The same skills turn up in all three places: recognising, predicting and turning speech into text. What changes is the problem.',
        hints: ['Look for the words that belong to a place: crops, patients, routes.'],
      },
      {
        id: 'help-not-boss', stage: 'understand', type: 'richText',
        body: 'Useful AI starts with a **real problem**, not with a clever gadget. Mr Terna does not want “an AI”. He wants to find sick plants before the sickness spreads.\n\nEven then, the AI gives him a *suggestion*. He still walks to the plant, looks under the leaves and decides. He knows things the app does not, like the fact that goats got in last night.\n\nA good question for any helper is: **who decides at the end?** For anything important, the answer should be a person.',
      },
      {
        id: 'mr-terna', stage: 'understand', type: 'multipleChoice',
        question: 'The app tells Mr Terna that a plant is sick. He thinks it is only dusty. What should he do?',
        options: [{ id: 'a', text: 'Pull up every plant on the farm' }, { id: 'b', text: 'Wipe the leaf, look closely, and ask an experienced farmer if he is still unsure' }, { id: 'c', text: 'Delete the app, because it made one mistake' }],
        answer: 'b',
        explanation: 'A quick check costs little. Destroying the crop trusts the app too much, and throwing it away after one doubt trusts it too little.',
        hints: ['Look for the choice that gathers more evidence.'],
      },
      {
        id: 'who-is-left-out', stage: 'understand', type: 'richText',
        body: 'Here is a harder problem. Suppose the clinic’s app was trained mostly on people speaking English. It may make few mistakes in English and many in Hausa, Igbo or Yoruba.\n\nWhen a system works better for some groups than for others, we say it has **bias**. Nobody has to plan it. It can happen because one group was missing from the examples.\n\nIt still matters. The people it misunderstands are the ones who wait longer or get the wrong help.',
      },
      {
        id: 'share-examples', stage: 'experiment', type: 'simulation', title: 'Share the recordings fairly',
        instructions: 'The clinic’s app can learn from **120** recordings in total. Right now most of them are in English. Move the numbers until:\n\n- every language scores well, and\n- the gap between the best and the worst is small.\n\nThe scores come from a simple formula made for this lesson.',
        setup: {
          simulation: 'bias',
          config: {
            scenario: 'A speech app for a clinic learns from recordings in four languages.',
            groups: [{ name: 'English', start: 84 }, { name: 'Hausa', start: 18 }, { name: 'Igbo', start: 10 }, { name: 'Yoruba', start: 8 }],
            budget: 120, maxGap: 6, minAccuracy: 84,
          },
        },
        takeaway: 'Share the recordings equally and English drops by about ten points, while Yoruba rises by more than twenty. An extra example helps most where there are few. Collecting more recordings in every language would be better still.',
        hints: ['Look at the lowest score first. What does that group need?', 'The total is fixed, so to give you must also take. Who has more than enough?', 'Watch the gap, not only the best score.'],
      },
      {
        id: 'community-helper', stage: 'create', type: 'promptBuilder',
        instructions: 'Plan a helper for an invented town. Begin with the problem, and say who makes the final decision.',
        fields: [
          { id: 'problem', label: 'The problem', options: ['the water tank keeps running dry', 'children cross a busy road to get to class', 'market waste blocks the gutters'] },
          { id: 'helper', label: 'What the AI would do', options: ['predict when water will run low', 'estimate the busiest times on the road', 'spot blocked gutters in photos'] },
          { id: 'include', label: 'Who must not be left out?', options: ['people who do not read English', 'people without smartphones', 'people who live far from the centre'] },
          { id: 'decide', label: 'Who decides at the end?', options: ['the town water committee', 'the crossing warden', 'the market traders’ group'] },
        ],
        template: 'PROBLEM: {problem}.\nTHE HELPER WOULD: {helper}.\nWE MUST INCLUDE: {include}.\nTHE FINAL DECISION BELONGS TO: {decide}.',
        checklist: ['The helper fits the problem', 'Somebody who is often forgotten is included', 'A person or group makes the final decision'],
      },
      {
        id: 'no-ai-needed', stage: 'reflect', type: 'reflection',
        question: 'Name a problem in a community that would be better solved without AI. What would solve it?',
        starters: ['A problem is…', 'It needs… instead'], minWords: 8,
      },
      {
        id: 'street-walk', stage: 'reflect', type: 'parentDiscussion',
        question: 'If we could fix one thing on our street, what would it be? Would AI help, or would something simpler work better?',
        tip: 'A simple answer, such as a sign, a shovel or a meeting, is a good answer.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What is the best place to start when planning a helpful AI?',
        options: [{ id: 'a', text: 'With the newest gadget' }, { id: 'b', text: 'With a clever name' }, { id: 'c', text: 'With a real problem that people have' }, { id: 'd', text: 'With as much personal information as possible' }],
        answer: 'c', explanation: 'If nobody has the problem, nobody needs the helper. Gathering personal information “just in case” puts people at risk.', hints: ['What did Mr Terna really want?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'A hand-washing tap uses a camera and was tested only on adults. Small children’s hands are often missed. What is this an example of?',
        options: [{ id: 'a', text: 'Bias: it works better for one group than for another' }, { id: 'b', text: 'A hallucination: it made up a story' }, { id: 'c', text: 'Recommendation: it suggested soap' }],
        answer: 'a', explanation: 'Children were missing from the tests, so the tap serves them badly. Nobody needed to intend it.', hints: ['Who does it work for, and who does it fail?'],
      },
      {
        id: 'q3', type: 'trueFalse', statement: 'A system can be unfair even if nobody meant it to be.', answer: true,
        explanation: 'Leaving a group out of the examples by accident has the same effect as leaving it out on purpose. That is why teams have to check.', hints: ['Did anyone at the clinic plan to fail Igbo speakers?'],
      },
      {
        id: 'q4', type: 'matching', prompt: 'Match each suggestion to the person who should make the final decision.',
        pairs: [{ left: '“This patient may have malaria.”', right: 'A health worker' }, { left: '“This plant may be sick.”', right: 'The farmer' }, { left: '“This engine may be faulty.”', right: 'A mechanic' }],
        explanation: 'The system says “may”. Somebody with the right knowledge checks it and decides.', hints: ['Who has the training to check each thing?'],
      },
    ],
    parentQuestion: 'How could a helpful app leave some people out without anyone meaning it to?',
  },
];
