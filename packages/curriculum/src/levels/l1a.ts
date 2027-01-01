import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 1,
    description: 'A phone keyboard guesses the next word. Find out how, then beat it at its own game.',
    objectives: ['Explain that AI makes predictions from patterns in examples', 'Predict missing words using clues', 'Give one reason a prediction can be wrong'],
    skills: ['ai-literacy', 'critical-thinking'],
    durationMinutes: 20,
    blocks: [
      {
        id: 'uncle-message', stage: 'discover', type: 'story', title: 'The phone that finished a sentence',
        panels: [
          { text: 'It is Saturday evening in Kaduna. Zainab borrows her mother’s phone to send Uncle Bala a message. She types one word: “Good”.' },
          { text: 'Three little words pop up above the keyboard: “morning”, “luck” and “night”. Zainab has not touched any of them.' },
          { speaker: 'Zainab', text: 'Mama! The phone knows what I want to say!' },
          { speaker: 'Mama', text: 'Does it? Look outside. The sun has gone down, and its first idea is “morning”.' },
          { text: 'Zainab looks at the dark window. Then she looks at the phone again. If it does not know, where did those words come from?' },
        ],
      },
      {
        id: 'first-guess', stage: 'discover', type: 'multipleChoice',
        question: 'What is your best guess? Where did the three words come from?',
        options: [
          { id: 'a', text: 'A person inside the phone company typed them quickly' },
          { id: 'b', text: 'The phone could see that Zainab was thinking about her uncle' },
          { id: 'c', text: 'The keyboard was built from lots of writing, and these words often come after “Good”' },
        ],
        answer: 'c',
        explanation: 'In lots of writing, “Good” is often followed by “morning”, “luck” or “night”. The keyboard offers the words that fit most often. It cannot read minds, and nobody is typing back.',
        hints: ['Remember that “morning” was wrong for that time of day. Would a person looking out of the window have made that slip?'],
      },
      {
        id: 'what-ai-does', stage: 'understand', type: 'richText',
        body: 'The keyboard is a small example of **artificial intelligence**, or **AI** for short.\n\nAI is the name for computer systems that do jobs we usually link with clever thinking, such as recognising a face, understanding speech or suggesting a word.\n\nMany AI systems work in two steps:\n\n1. They are built using a huge number of **examples**.\n2. They use the **patterns** in those examples to make a **prediction** about something new.\n\nA prediction is a careful guess. You make them too. If you smell onions frying at home, you predict that food is coming. You could still be wrong. Perhaps it is the neighbour’s kitchen.',
      },
      {
        id: 'quick-check', stage: 'understand', type: 'trueFalse',
        statement: 'If an AI makes a prediction, the prediction must be right.',
        answer: false,
        explanation: 'A prediction is a guess based on patterns. The keyboard guessed “morning” in the evening. It was a sensible guess for many messages, but wrong for this one.',
        hints: ['Think about what Mama saw through the window.'],
      },
      {
        id: 'be-the-keyboard', stage: 'experiment', type: 'simulation', title: 'You are the keyboard',
        instructions: 'Six messages are missing their last word. Choose the word that fits **best**. Before each choice, find the word in the message that gave you the clue.\n\nThis is a practice game, not a real AI. You are doing the predicting.',
        setup: {
          simulation: 'data-labelling',
          config: {
            question: 'Which word probably comes next?',
            labels: ['rice', 'goal', 'rain', 'morning'],
            items: [
              { text: 'We ate a big pot of jollof ___', label: 'rice', why: '“Ate”, “pot” and “jollof” all point to food.' },
              { text: 'The whole street shouted when Musa scored a ___', label: 'goal', why: 'The word “scored” is the strong clue here.' },
              { text: 'Bring in the washing, those black clouds mean ___', label: 'rain', why: 'Black clouds and washing left outside go with wet weather.' },
              { text: 'The cock crowed, so I got up and told Grandma good ___', label: 'morning', why: 'Cocks often crow around dawn, and “good” needs a greeting after it.' },
              { text: 'The keeper dived the wrong way, so it was a ___', label: 'goal', why: '“Keeper” and “dived” tell you this is football.' },
              { text: 'She picked out the stones before she washed the ___', label: 'rice', why: 'People pick small stones out of rice. You cannot wash a morning.' },
            ],
            targetAccuracy: 0.8,
          },
        },
        takeaway: 'You used clue words and things you have seen before. A keyboard AI uses patterns too, but only patterns in text. You know what jollof tastes like. It does not.',
        hints: ['Cover the gap and read the rest aloud. What is happening in the message?', 'Look for a word about food, football, weather or time of day.'],
      },
      {
        id: 'trick-the-keyboard', stage: 'create', type: 'promptBuilder',
        instructions: 'Now make a sentence that could trick a word predictor. It needs an ending most people expect, and a different ending that also makes sense. Pick from the lists or write your own.',
        fields: [
          { id: 'start', label: 'The start of the sentence', options: ['My sister opened the pot and found', 'At the bus stop I saw', 'The goat walked into the house and ate'] },
          { id: 'expected', label: 'The ending most people expect', options: ['soup', 'a danfo', 'the yam'] },
          { id: 'surprise', label: 'A surprising ending that still makes sense', options: ['my lost exercise book', 'a tortoise wearing a ribbon', 'Papa’s newspaper'] },
        ],
        template: '{start} ______.\nMost people would predict: {expected}.\nBut the real ending is: {surprise}!',
        checklist: ['The start gives at least one clue', 'The expected ending is easy to guess', 'The surprise could really happen in a story'],
      },
      {
        id: 'think-back', stage: 'reflect', type: 'reflection',
        question: 'When did you make a prediction today, and what clue did you use? Was it right?',
        starters: ['I predicted that…', 'My clue was…', 'It turned out…'], minWords: 8,
      },
      {
        id: 'talk-at-home', stage: 'reflect', type: 'parentDiscussion',
        question: 'Start a sentence each and let the other person guess the ending. Who gives the best clues?',
        tip: 'Ask your child what made a guess easy or hard. The aim is to notice clues, not to win.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What does a word-suggesting keyboard use to choose its suggestions?',
        options: [{ id: 'a', text: 'Your secret thoughts' }, { id: 'b', text: 'Patterns in lots of writing' }, { id: 'c', text: 'The view through the camera' }, { id: 'd', text: 'A coin toss' }],
        answer: 'b', explanation: 'Words that often follow each other form a pattern. The keyboard uses that pattern, not your thoughts.', hints: ['What was it built from?'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'People make predictions too.', answer: true,
        explanation: 'You predict every day, for example when you see dark clouds and pick up an umbrella.', hints: ['Think about clouds and umbrellas.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A music app has only ever seen Tope play drum music. Today Tope wants quiet music for reading. What will the app most likely suggest?',
        options: [{ id: 'a', text: 'More drum music, because that fits the pattern so far' }, { id: 'b', text: 'Quiet music, because it understands how Tope feels' }, { id: 'c', text: 'Nothing at all, because apps cannot guess' }],
        answer: 'a', explanation: 'The app has only the old pattern to go on. It does not feel Tope’s mood, so a change of plan can catch it out.', hints: ['What information does the app have, and what is it missing?'],
      },
      {
        id: 'q4', type: 'matching', prompt: 'Match each word to its meaning.',
        pairs: [{ left: 'Example', right: 'Something shown to help learning' }, { left: 'Pattern', right: 'Something that happens again and again' }, { left: 'Prediction', right: 'A careful guess about something new' }],
        explanation: 'Examples contain patterns, and patterns help to make predictions. The three words work as a team.', hints: ['Which word is about what might come next?'],
      },
    ],
    parentQuestion: 'What clue did you use when you had to guess the missing word?',
  },
  {
    number: 2,
    description: 'Two machines sit on Grandpa’s table. Only one of them had to be shown examples. Which one, and why?',
    objectives: ['Say in your own words what AI is', 'Tell a fixed rule from a learned pattern', 'Put the steps of learning from examples in order'],
    skills: ['ai-literacy'],
    blocks: [
      {
        id: 'two-machines', stage: 'discover', type: 'richText',
        body: 'Grandpa Etim has a repair shop in Calabar. Two things are on his table today.\n\n- **A torch.** Press the button and it lights up. Press again and it goes off.\n- **A phone with a photo app.** Type “goat” in the search box and it shows every goat photo in the gallery. Nobody wrote “goat” on those photos.\n\nThe goats are all different. One is brown, one is half hidden behind a bucket, and one is only a pair of ears.',
      },
      {
        id: 'which-learned', stage: 'discover', type: 'multipleChoice',
        question: 'Which machine probably needed thousands of examples before it could do its job?',
        options: [{ id: 'torch', text: 'The torch' }, { id: 'photos', text: 'The photo app' }, { id: 'both', text: 'Both of them' }, { id: 'neither', text: 'Neither of them' }],
        answer: 'photos',
        explanation: 'A torch needs only a switch. But try writing a rule for “goat” that works for every colour, every angle and a goat behind a bucket. It is easier to show a computer many goat photos and let it find the patterns.',
        hints: ['For which job would it be very hard to write down a short rule?'],
      },
      {
        id: 'fixed-or-learned', stage: 'understand', type: 'richText',
        body: 'A computer **program** is a list of instructions. Lots of programs follow fixed rules that a person wrote. A calculator is like that. Type 7 × 8 and it works out 56 the same way every time. It is useful, but we do not call it AI.\n\n**Artificial intelligence** means computer systems that do things such as recognising pictures, understanding speech, making predictions or writing sentences. *Artificial* means made by people. *Intelligence* is the word we use for being able to learn and solve problems.\n\nMost of the AI you hear about today learned its patterns from examples. The examples are called **data**.',
      },
      {
        id: 'mini-check', stage: 'understand', type: 'trueFalse',
        statement: 'Everything that runs on a computer or a phone is AI.',
        answer: false,
        explanation: 'A calculator, an alarm clock and a torch app all run on phones, and they simply follow fixed rules. AI is one kind of computer program, not another name for all of them.',
        hints: ['Is the calculator on a phone learning anything from you?'],
      },
      {
        id: 'word-box', stage: 'understand', type: 'glossary',
        terms: [
          { term: 'Artificial intelligence (AI)', meaning: 'Computer systems that do jobs we link with intelligence, like recognising, predicting or using language.' },
          { term: 'Data', meaning: 'Information, such as photos, words, sounds or numbers.' },
          { term: 'Program', meaning: 'Instructions that tell a computer what to do.' },
        ],
      },
      {
        id: 'goat-steps', stage: 'experiment', type: 'ordering',
        prompt: 'How does a photo app get good at finding goats? Put the steps in order.',
        items: ['People collect many photos of goats and of other things', 'Each photo gets a label: “goat” or “not goat”', 'The computer looks for patterns that go with each label', 'People test it on photos it has not seen before', 'Your phone uses it to search your gallery'],
        explanation: 'Collect, label, learn, test, use. Testing on new photos matters because the app could do well on old photos and still fail on yours.',
        hints: ['You cannot label a photo that nobody has collected.', 'Would you put an app on people’s phones before or after testing it?'],
      },
      {
        id: 'human-skills', stage: 'experiment', type: 'matching',
        prompt: 'AI systems are often built for one kind of job. Match each job to an example.',
        pairs: [
          { left: 'Recognising pictures', right: 'Telling a cassava leaf from a weed in a photo' },
          { left: 'Recognising speech', right: 'Turning a voice note into written words' },
          { left: 'Changing languages', right: 'Turning an English sentence into Hausa' },
          { left: 'Predicting', right: 'Estimating how busy a road will be at 5 o’clock' },
        ],
        explanation: 'Each system is good at the job it was built for. The one that spots cassava leaves cannot translate a sentence. You can do all four, and tie your shoelaces.',
        hints: ['Ask what goes in: a picture, a sound, a sentence, or facts about the past?'],
      },
      {
        id: 'my-definition', stage: 'create', type: 'promptBuilder',
        instructions: 'Your little cousin asks, “What is AI?” Build an answer that a six-year-old could follow. Your own words are better than ours.',
        fields: [
          { id: 'kind', label: 'AI is a kind of…', options: ['computer program', 'computer system made by people', 'machine helper'] },
          { id: 'does', label: 'Something it can do', options: ['find goats in your photos', 'turn talking into writing', 'suggest the next word'] },
          { id: 'how', label: 'How it learned', options: ['by finding patterns in lots of examples', 'by being shown many, many pictures or words'] },
          { id: 'unlike', label: 'Something that is not AI', options: ['a torch, which only follows its switch', 'a calculator, which follows fixed rules'] },
        ],
        template: 'AI is a {kind}. It can {does}. It learned to do that {how}. It is different from {unlike}.',
        checklist: ['A six-year-old would know every word', 'There is a real example', 'It does not say that AI is a person'],
      },
      {
        id: 'still-wonder', stage: 'reflect', type: 'reflection',
        question: 'What did you think AI was before today? What would you change about that idea now?',
        starters: ['I used to think…', 'Now I would say…'], minWords: 8,
      },
      {
        id: 'family-definition', stage: 'reflect', type: 'parentDiscussion',
        question: 'Explain AI to someone at home in under a minute. Then let them ask you one question about it.',
        tip: 'If a question has no clear answer, write it down. Later lessons may answer it.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'dragDrop', prompt: 'Did it follow a fixed rule, or learn a pattern from examples?',
        categories: [{ id: 'rule', label: 'Fixed rule' }, { id: 'learned', label: 'Learned pattern' }],
        items: [
          { id: 'calc', text: 'A calculator adds 12 and 9', category: 'rule' },
          { id: 'leaf', text: 'An app shown thousands of leaves names a sick plant', category: 'learned' },
          { id: 'alarm', text: 'An alarm rings at 6:00 because you set it for 6:00', category: 'rule' },
          { id: 'voice', text: 'A system trained on many voices writes down speech', category: 'learned' },
        ],
        explanation: 'Adding and ringing at a set time can be written as short, exact rules. Leaves and voices vary so much that examples work better.', hints: ['Look for words that tell you examples were used.'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'What is data?',
        options: [{ id: 'a', text: 'Information such as words, photos or numbers' }, { id: 'b', text: 'A robot’s battery' }, { id: 'c', text: 'Another word for AI' }],
        answer: 'a', explanation: 'Data is the information a computer works with. AI is often built from data, but they are not the same thing.', hints: ['The goat photos were data.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A lamp switches on whenever it is dark, using one rule: “If the light is low, turn on.” What is the best description?',
        options: [{ id: 'a', text: 'AI, because it works without a person' }, { id: 'b', text: 'AI, because it uses electricity' }, { id: 'c', text: 'Not AI, because lamps are too small' }, { id: 'd', text: 'An ordinary automatic machine with a fixed rule' }],
        answer: 'd', explanation: 'Working by itself makes it automatic, not AI. One simple rule written by a person does the whole job. Size has nothing to do with it.', hints: ['Did the lamp have to learn anything?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'An AI that recognises goats can also drive a car, because AI can do everything.', answer: false,
        explanation: 'An AI system does the job it was built and trained for. Goat photos teach nothing about steering.', hints: ['What was in its examples?'],
      },
    ],
    parentQuestion: 'Can you name one thing in our home that is not AI, and tell me why?',
  },
  {
    number: 3,
    description: 'Follow Chinedu through a Saturday in Enugu and spot the places where AI may be hiding.',
    objectives: ['Name everyday places where AI may be at work', 'Describe the kind of job the AI is doing', 'Use the word “may” when you cannot be sure'],
    skills: ['ai-literacy', 'critical-thinking'],
    blocks: [
      { id: 'keke-picture', stage: 'discover', type: 'image', src: 'art:keke', alt: 'A yellow keke, a three-wheeled taxi, driving along a town road', caption: 'Chinedu’s Saturday starts in a keke.' },
      {
        id: 'saturday', stage: 'discover', type: 'story', title: 'Chinedu’s Saturday',
        panels: [
          { speaker: '8:00', text: 'Chinedu’s aunt opens a map app before the keke leaves. A red line warns of heavy traffic. She asks the driver to take the other road.' },
          { speaker: '10:30', text: 'At the market, Chinedu’s aunt pays by bank transfer. Her bank sends a message: “Was this you?” The amount is much bigger than usual.' },
          { speaker: '1:00', text: 'At home, his cousin watches a cartoon. When it ends, the next cartoon is already waiting.' },
          { speaker: '4:00', text: 'Grandpa points a phone at a sign written in French. English words appear on the screen.' },
          { speaker: '7:30', text: 'The light goes off. Chinedu switches on a lantern and beats everyone at Ludo.' },
        ],
      },
      {
        id: 'count-them', stage: 'discover', type: 'multipleChoice',
        question: 'Which part of the day almost certainly had no AI in it?',
        options: [{ id: 'traffic', text: 'The red line on the map' }, { id: 'lantern', text: 'The lantern and the Ludo game' }, { id: 'cartoon', text: 'The cartoon that was waiting' }, { id: 'sign', text: 'The French sign turned into English' }],
        answer: 'lantern',
        explanation: 'A lantern has a switch, and Ludo needs only dice and a board. The other three depend on predicting or recognising, which are common jobs for AI.',
        hints: ['Look for a moment when no computer was predicting or recognising anything.'],
      },
      {
        id: 'hidden-helper', stage: 'understand', type: 'richText',
        body: 'AI rarely looks like a robot. Most of the time it is a quiet part **inside** something else, such as an app, a camera or a bank’s computers.\n\nTo find it, look at the *job*, not the *gadget*. Ask:\n\n- Is it **recognising** something, like a face, a voice or a word on a sign?\n- Is it **predicting** something, like traffic or what you will watch next?\n- Is it **making** something, like a sentence or a picture?\n\nA yes is a clue, not proof. The same phone can hold an AI camera and a plain stopwatch.',
      },
      {
        id: 'may-not-must', stage: 'understand', type: 'richText',
        body: 'Often you cannot see inside an app, so careful explorers say **“may”**.\n\nTake the bank message. One bank may use AI that has learned what unusual spending looks like. Another bank may use a plain rule: *if the amount is above a limit, send a message*. From the outside, both look the same.\n\n“It may use AI” is not a weak answer. It is an honest one. It tells people that you noticed a clue and that you know you have not checked.',
      },
      {
        id: 'spot-the-job', stage: 'experiment', type: 'simulation', title: 'What job is the AI doing?',
        instructions: 'Each of these systems **may** use AI. Decide what kind of job it would be doing.\n\n- **Recognising**: working out what something is\n- **Predicting**: estimating what will happen or what someone will like\n- **Making**: producing something new',
        setup: {
          simulation: 'data-labelling',
          config: {
            question: 'Which kind of job is this?',
            labels: ['Recognising', 'Predicting', 'Making'],
            items: [
              { text: 'A phone unlocks when it sees its owner’s face', label: 'Recognising', why: 'It checks whether the face in front of it matches the owner’s.' },
              { text: 'A map estimates that a trip to Nsukka will take 70 minutes', label: 'Predicting', why: 'The trip has not happened yet, so the time is an estimate.' },
              { text: 'A tool writes a new poem about okra', label: 'Making', why: 'The poem did not exist until the tool produced it.' },
              { text: 'A farmer’s app says a photo shows a maize leaf with rust disease', label: 'Recognising', why: 'It is working out what is in the photo.' },
              { text: 'A video app lists clips you may want to watch next', label: 'Predicting', why: 'It estimates what you will choose. It did not create the clips.' },
              { text: 'A tool draws a picture of a hippo on a bicycle', label: 'Making', why: 'It produces a new picture from a description.' },
              { text: 'A weather service says rain is likely tomorrow in Jos', label: 'Predicting', why: 'Tomorrow has not come, so this is about what will probably happen.' },
            ],
            targetAccuracy: 0.85,
          },
        },
        takeaway: 'You sorted by job instead of by gadget. A phone, a farm app and a map can all be doing different jobs, or several at once.',
        hints: ['Ask whether the thing already exists, has not happened yet, or is brand new.', 'Picking a clip from a list is different from making a clip.'],
      },
      {
        id: 'spotter-note', stage: 'create', type: 'reflection',
        question: 'Write a spotter’s note. Choose one place, such as a bus park, clinic, farm, kitchen or stadium. What may use AI there, what job would it do, and what in the same place is not AI?',
        starters: ['My place is…', 'Something that may use AI is…', 'Its job would be…', 'Something there that is not AI is…'], minWords: 20,
      },
      {
        id: 'surprise', stage: 'reflect', type: 'reflection',
        question: 'Which hiding place surprised you most, and why?',
        starters: ['I did not expect…'], minWords: 6,
      },
      {
        id: 'home-walk', stage: 'reflect', type: 'parentDiscussion',
        question: 'Walk round your home together. Find one thing that may use AI and three things that do not. How did you decide?',
        tip: 'It is fine to disagree. Ask each other, “What job is it doing?”',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What is the best way to spot where AI may be hiding?',
        options: [{ id: 'a', text: 'Look for shiny metal' }, { id: 'b', text: 'Check whether it was expensive' }, { id: 'c', text: 'Ask what job is being done' }],
        answer: 'c', explanation: 'AI is usually a hidden part of an app or service. What it does, such as recognising or predicting, is a better clue than how it looks.', hints: ['Remember that AI is often inside something else.'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'One phone can have some apps that use AI and some that do not.', answer: true,
        explanation: 'A phone holds many programs. Its camera may recognise faces while its stopwatch simply counts.', hints: ['Think of a camera and a stopwatch.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Halima sees a gate that opens when a car comes close. She cannot see how it works. Which sentence is the most careful?',
        options: [{ id: 'a', text: 'It opens by itself, so it must be AI.' }, { id: 'b', text: 'It may use AI to recognise cars, or it may just use a simple sensor.' }, { id: 'c', text: 'Gates can never use AI.' }, { id: 'd', text: 'There must be a person hiding inside.' }],
        answer: 'b', explanation: 'Some gates recognise number plates, and others only sense that something is near. Without checking, “may” is the honest word.', hints: ['Which sentence leaves room for more than one explanation?'],
      },
      {
        id: 'q4', type: 'matching', prompt: 'Match each system to the job it is doing.',
        pairs: [{ left: 'Naming a bird from its song', right: 'Recognising' }, { left: 'Estimating when the bus will come', right: 'Predicting' }, { left: 'Producing a new tune', right: 'Making' }],
        explanation: 'The bird is already singing, the bus has not arrived, and the tune is new. Those differences tell you the job.', hints: ['Which one is about the future?'],
      },
    ],
    parentQuestion: 'Where did we use something today that may have had AI inside?',
  },
  {
    number: 4,
    description: 'Answer secret notes in a language you cannot read, and discover why good replies are not proof of thinking.',
    objectives: ['Show how a rule can give a sensible reply without understanding', 'Choose accurate words to describe what AI does', 'Explain why a chatbot can say “I am happy” without feeling it'],
    skills: ['critical-thinking', 'ai-literacy'],
    blocks: [
      {
        id: 'happy-bot', stage: 'discover', type: 'trueFalse',
        statement: 'Ebele tells a chatbot, “I won the spelling contest!” It replies, “I am so happy for you!” This proves that the chatbot feels happy.',
        answer: false,
        explanation: 'People often write “I am so happy for you” after good news, so it is a likely reply. The words tell us about patterns in writing. They do not show a feeling inside the machine.',
        hints: ['Could you write “I am so happy for you” on a card without feeling anything?'],
      },
      {
        id: 'the-room', stage: 'discover', type: 'story', title: 'The room with a slot in the door',
        panels: [
          { text: 'You are alone in a small room. A note slides under the door. It is covered in triangles. You have never seen this writing before.' },
          { text: 'On the wall is a rule book with only two rules. Rule 1: count the triangles and draw that many circles. Rule 2: add one star at the end.' },
          { text: 'You follow the rules, push your answer out, and wait. Outside, somebody laughs and claps.' },
          { speaker: 'Voice outside', text: 'Whoever is in there speaks our language perfectly!' },
        ],
      },
      {
        id: 'answer-notes', stage: 'discover', type: 'matching',
        prompt: 'More notes arrive. Use the rule book: one circle for each triangle, then one star.',
        pairs: [{ left: '▲', right: '●★' }, { left: '▲▲', right: '●●★' }, { left: '▲▲▲', right: '●●●★' }, { left: '▲▲▲▲', right: '●●●●★' }],
        explanation: 'Every reply was correct. Outside, the notes said things like “Hello” and “How is your mother?”. You answered them all without knowing what any of them meant.',
        hints: ['Point at each triangle as you count.', 'The star is always last, and there is only ever one.'],
      },
      {
        id: 'after-the-room', stage: 'understand', type: 'richText',
        body: 'You gave perfect replies, yet you understood nothing. A philosopher called John Searle described a room rather like this one to make people argue about a big question: *does a good answer prove that someone understands?*\n\nA chatbot is not a rule book on a wall. It is built from patterns in a huge amount of text, and it is far better at replying than two rules could ever be. But the lesson of the room still helps. **A sensible reply is not proof of understanding.**\n\nWhen a chatbot writes “I love mangoes”, no mango has been tasted.',
      },
      {
        id: 'thinking-question', stage: 'understand', type: 'multipleChoice',
        question: 'You asked a friend, “Does your tooth still hurt?” and asked a chatbot the same thing. Both replied, “It is much better today.” What is the big difference?',
        options: [{ id: 'a', text: 'Your friend has a tooth and can feel it. The chatbot has neither.' }, { id: 'b', text: 'The chatbot’s tooth healed faster.' }, { id: 'c', text: 'There is no difference, because the words are the same.' }],
        answer: 'a',
        explanation: 'The same words can come from very different places. Your friend is reporting a feeling. The chatbot is producing words that often follow that question.',
        hints: ['What would your friend have to do to find out the answer?'],
      },
      {
        id: 'careful-words', stage: 'understand', type: 'richText',
        body: 'So, can machines think? People who study AI still disagree about what “thinking” even means. Here is what we can say safely.\n\n- AI can **calculate**, **match**, **sort** and **predict**, often very fast.\n- AI does not **feel**, **want** or **care** the way you do. It has no body, no hunger and no best friend.\n\nWords matter here. If we say “the AI wants to help me”, we may trust it as we trust a person. If we say “the AI predicted this answer”, we remember to check.',
      },
      {
        id: 'person-or-machine-words', stage: 'experiment', type: 'dragDrop',
        prompt: 'Which sentences describe a machine accurately, and which make it sound like a person?',
        categories: [{ id: 'accurate', label: 'Accurate' }, { id: 'person', label: 'Sounds like a person' }],
        items: [
          { id: 'match', text: 'The app matched my photo to a baobab tree.', category: 'accurate' },
          { id: 'bored', text: 'The robot vacuum got bored of my room.', category: 'person' },
          { id: 'predict', text: 'The keyboard predicted the next word.', category: 'accurate' },
          { id: 'hates', text: 'The game hates me, so it made me lose.', category: 'person' },
          { id: 'trained', text: 'The translator was trained on many sentences.', category: 'accurate' },
          { id: 'lonely', text: 'My chatbot misses me when I am at school.', category: 'person' },
        ],
        explanation: 'Bored, hates and misses are feelings. Matched, predicted and trained say what really happened. It is fun to joke that a robot is bored, as long as you know it is a joke.',
        hints: ['Look at the action word in each sentence. Does it need feelings?'],
      },
      {
        id: 'rewrite', stage: 'create', type: 'reflection',
        question: 'Rewrite this sentence so that it is accurate: “My music app loves me and knows I am sad, so it chose a slow song.” Then make up a silly sentence of your own and repair that one too.',
        starters: ['The music app predicted…', 'My silly sentence is…', 'The accurate version is…'], minWords: 18,
      },
      {
        id: 'only-people', stage: 'reflect', type: 'reflection',
        question: 'Name something you would always want from a person and not from a machine. Why?',
        starters: ['I would want a person to…'], minWords: 8,
      },
      {
        id: 'parent-room', stage: 'reflect', type: 'parentDiscussion',
        question: 'If a machine gives kind replies, does that make it a friend? What does a friend do that a machine cannot?',
        tip: 'There is room for more than one view. Listen for the reasons your child gives.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What did the room with the slot in the door show?',
        options: [{ id: 'a', text: 'Triangles are hard to count' }, { id: 'b', text: 'Rules always give wrong answers' }, { id: 'c', text: 'A correct reply can be made without understanding' }],
        answer: 'c', explanation: 'You matched shapes and gave the right replies, but the notes meant nothing to you.', hints: ['Did you know what the notes said while you were answering?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which sentence is the most accurate?',
        options: [{ id: 'a', text: 'The chess program was desperate to win.' }, { id: 'b', text: 'The chess program calculated many possible moves.' }, { id: 'c', text: 'The chess program was proud of its queen.' }, { id: 'd', text: 'The chess program felt sorry for me.' }],
        answer: 'b', explanation: 'Calculating moves is what the program does. Desperate, proud and sorry are feelings.', hints: ['Cross out any sentence with a feeling in it.'],
      },
      {
        id: 'q3', type: 'trueFalse', statement: 'If a robot dog whines when you walk away, we can be sure it is sad.', answer: false,
        explanation: 'Somebody designed the robot to make that sound. A sad noise is not a sad feeling.', hints: ['Who decided that the robot should whine?'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'Why is it useful to say “the AI predicted” instead of “the AI knows”?',
        options: [{ id: 'a', text: 'It reminds us that the answer could be wrong' }, { id: 'b', text: 'It makes the AI work faster' }, { id: 'c', text: 'It hurts the AI’s feelings less' }],
        answer: 'a', explanation: 'Predictions can miss, so the word “predicted” nudges us to check. It changes how people act, not how fast the AI works.', hints: ['Think about what you do after hearing a guess.'],
      },
    ],
    parentQuestion: 'How could you answer those secret notes correctly without understanding them?',
  },
  {
    number: 5,
    description: 'Take three detective questions into a noisy compound and sort the AI from the ordinary machines.',
    objectives: ['Use three questions to judge whether something is likely to be AI', 'Explain why automatic does not mean AI', 'Compare a fixed-rule version and an AI version of the same gadget'],
    skills: ['critical-thinking', 'logic'],
    blocks: [
      {
        id: 'argument', stage: 'discover', type: 'story', title: 'The argument at Number 14',
        panels: [
          { text: 'In a compound in Benin City, NEPA takes the light. Seconds later a machine by the wall clicks, the generator starts, and every bulb comes back on.' },
          { speaker: 'Osaze', text: 'That switch is AI! Nobody touched it.' },
          { speaker: 'Efe', text: 'My wristwatch counts seconds and nobody touches that either. Is my watch AI?' },
          { speaker: 'Osaze', text: 'No… but the switch made a decision.' },
          { speaker: 'Efe', text: 'Did it decide, or did it only follow one rule?' },
        ],
      },
      {
        id: 'who-is-right', stage: 'discover', type: 'multipleChoice',
        question: 'The switch does one thing: if the power stops, start the generator. Whose side does that fact support?',
        options: [{ id: 'osaze', text: 'Osaze: acting without a person makes it AI' }, { id: 'efe', text: 'Efe: it follows one fixed rule, so it is simply automatic' }],
        answer: 'efe',
        explanation: 'The switch acts alone, so it is automatic. But one “if this, then that” rule covers its whole job. It has not learned anything or recognised anything complicated.',
        hints: ['Could you write everything the switch does in one short sentence?'],
      },
      {
        id: 'three-questions', stage: 'understand', type: 'richText',
        body: 'Here are three questions for your detective kit.\n\n1. **What job is it doing?** Recognising, predicting and using language are clues that point to AI.\n2. **Could one short rule do the whole job?** If yes, it probably does not need AI.\n3. **Did it learn from examples?** If yes, that is a strong clue.\n\nNo single question settles every case. A traffic light on a timer needs only a rule. Another traffic light may study camera pictures to judge how long the queue is. They look the same from the road.',
      },
      {
        id: 'automatic', stage: 'understand', type: 'trueFalse',
        statement: 'A washing machine that always runs the same steps in the same order is automatic, but that does not make it AI.',
        answer: true,
        explanation: 'Fill, wash, rinse, spin: the steps were fixed in advance. Automatic means that it runs without someone doing each step. AI is about jobs such as recognising and predicting.',
        hints: ['Which of the three questions helps most here?'],
      },
      {
        id: 'compound-hunt', stage: 'experiment', type: 'simulation', title: 'Detective work at Number 14',
        instructions: 'Look at what each thing **does**. Use the three questions to choose a label.\n\nWatch out: some ordinary machines look clever.',
        setup: {
          simulation: 'data-labelling',
          config: {
            question: 'Is this probably AI, or probably an ordinary machine or program?',
            labels: ['Probably AI', 'Probably not AI'],
            items: [
              { text: 'A door camera that tells people, goats and cars apart', label: 'Probably AI', why: 'Recognising things that look different every time is hard to do with one short rule.' },
              { text: 'A talking clock that says the time every hour', label: 'Probably not AI', why: 'It speaks, but it plays set sounds at set times.' },
              { text: 'A tap that runs when a hand blocks its sensor', label: 'Probably not AI', why: 'One rule does the job: if something is close, let the water run.' },
              { text: 'An app that turns Yoruba speech into written words', label: 'Probably AI', why: 'Voices differ in speed and sound, so it needs patterns learned from many examples.' },
              { text: 'A spreadsheet that adds up the shop’s sales', label: 'Probably not AI', why: 'Adding follows exact rules and gives the same total every time.' },
              { text: 'An app that estimates a yam’s weight from a photo', label: 'Probably AI', why: 'It has to link what a yam looks like to a weight, which it can learn from examples.' },
              { text: 'A kettle that switches off when the water boils', label: 'Probably not AI', why: 'Heat makes the switch turn off. There is no computer needed at all.' },
              { text: 'An email service that spots new kinds of junk message', label: 'Probably AI', why: 'Junk messages keep changing, so learned patterns work better than one fixed list.' },
            ],
            targetAccuracy: 0.85,
          },
        },
        takeaway: 'Talking and moving are not proof of AI. A better clue is a job where the input is different every time, such as faces, voices or new messages.',
        hints: ['Try to write a one-line rule for the job. If you can, what does that tell you?', 'Be careful with machines that talk or move by themselves.'],
      },
      {
        id: 'two-versions', stage: 'create', type: 'promptBuilder',
        instructions: 'Invent two versions of the same gadget. One follows a fixed rule. The other uses AI. Mix the ideas, or write your own.',
        fields: [
          { id: 'gadget', label: 'The gadget', options: ['school bell', 'henhouse door', 'fan', 'garden sprinkler'] },
          { id: 'rule', label: 'The fixed-rule version', options: ['works at the same time every day', 'switches on when it gets hot', 'switches on when the soil is dry'] },
          { id: 'smart', label: 'The AI version', options: ['recognises sounds and reacts to them', 'recognises animals with a camera', 'predicts the weather from past days'] },
          { id: 'better', label: 'Which would you choose, and why?', options: ['the simple one, because it is cheaper and easier to repair', 'the AI one, because the job changes every day'] },
        ],
        template: 'Gadget: {gadget}\nVersion 1 (fixed rule): it {rule}.\nVersion 2 (AI): it {smart}.\nI would choose {better}.',
        checklist: ['Version 1 can be written as one short rule', 'Version 2 recognises or predicts something', 'My choice has a real reason'],
      },
      {
        id: 'hard-case', stage: 'reflect', type: 'reflection',
        question: 'Which item in the compound was hardest to judge? What extra fact would have helped you?',
        starters: ['The hardest was…', 'I would want to know…'], minWords: 8,
      },
      {
        id: 'argue-kindly', stage: 'reflect', type: 'parentDiscussion',
        question: 'Choose a machine at home and take sides. One person argues that it is AI and the other argues that it is not. Then swap.',
        tip: 'Swapping sides helps children weigh evidence instead of defending a first guess.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'dragDrop', prompt: 'Sort these machines and programs.',
        categories: [{ id: 'not', label: 'Probably not AI' }, { id: 'ai', label: 'Probably AI' }],
        items: [
          { id: 'lift', text: 'A lift that goes to the floor you press', category: 'not' },
          { id: 'cough', text: 'An app that tells different kinds of cough apart', category: 'ai' },
          { id: 'stop', text: 'A stopwatch', category: 'not' },
          { id: 'bird', text: 'A program that names birds in photos', category: 'ai' },
          { id: 'street', text: 'A street light with a timer', category: 'not' },
        ],
        explanation: 'Coughs and birds vary, so telling them apart needs learned patterns. The lift, stopwatch and timer follow exact rules.', hints: ['For which two would a short rule fail?'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'If a machine works without a person touching it, it must be AI.', answer: false,
        explanation: 'That only means it is automatic. The generator switch worked alone by following one rule.', hints: ['Remember the generator switch.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Which job would be hardest to do with one short rule?',
        options: [{ id: 'a', text: 'Ring a bell at 2 o’clock' }, { id: 'b', text: 'Turn on a fan above 30 degrees' }, { id: 'c', text: 'Count how many times a gate opens' }, { id: 'd', text: 'Tell whether a photo shows a happy face' }],
        answer: 'd', explanation: 'Faces, light and angles change in every photo. The other three can be written as “if this, do that” or simple counting.', hints: ['Which one has input that looks different every time?'],
      },
      {
        id: 'q4', type: 'multipleChoice', question: 'A toy parrot repeats the last thing you said. It records the sound and plays it back. Is it AI?',
        options: [{ id: 'a', text: 'Yes, because it speaks' }, { id: 'b', text: 'Probably not, because recording and playing back is a fixed rule' }, { id: 'c', text: 'Yes, because it understands you' }],
        answer: 'b', explanation: 'It would play back a sneeze in the same way. It does not recognise any words, so talking is not a good enough clue.', hints: ['What would the parrot do if you sneezed?'],
      },
    ],
    parentQuestion: 'Which three questions do you ask to decide whether something is AI?',
  },
];
