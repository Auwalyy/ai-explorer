import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  {
    number: 21,
    description: 'A message says the school bridge has a crocodile under it. Should you pass it on?',
    objectives: ['Tell claims, opinions and jokes apart', 'Use four steps to check a claim before sharing it', 'Explain why a convincing picture is not proof'],
    skills: ['critical-thinking', 'safety'],
    blocks: [
      {
        id: 'croc-message', stage: 'discover', type: 'story', title: 'Forwarded many times',
        panels: [
          { text: 'A message lands in a family group in Yenagoa. There is a photo of a huge crocodile under a bridge.' },
          { speaker: 'The message', text: 'URGENT!!! Giant crocodile at the school bridge TODAY. They are hiding it from you. Send this to everyone NOW!' },
          { text: 'In ten minutes it reaches four more groups. Parents rush to the school. Timi, who is ten, looks at the photo for a long time.' },
          { speaker: 'Timi', text: 'Our bridge is made of wood. That one is concrete.' },
        ],
      },
      {
        id: 'what-timi-did', stage: 'discover', type: 'multipleChoice',
        question: 'What did Timi do that the others did not?',
        options: [{ id: 'a', text: 'He compared the photo with something he already knew' }, { id: 'b', text: 'He sent the message faster' }, { id: 'c', text: 'He proved that crocodiles do not exist' }],
        answer: 'a',
        explanation: 'Looking slowly was enough to find a clue that did not fit. He has not proved everything about the message, but he has a very good reason not to pass it on yet.',
        hints: ['What did he notice about the two bridges?'],
      },
      {
        id: 'feel-the-push', stage: 'understand', type: 'richText',
        body: 'False messages often try to **rush** you. Watch for these signs:\n\n- It tells you to share at once.\n- It makes you very scared, angry or excited.\n- It does not say who found out, or when, or where.\n- It says that somebody is “hiding the truth”.\n\nOne sign does not make a message false. A real flood warning is urgent too. The signs mean *slow down and check*.\n\nPeople who pass on false messages are usually trying to help. They just did not stop first.',
      },
      {
        id: 'pictures-too', stage: 'understand', type: 'richText',
        body: 'What about the photo? Photos can mislead in at least three ways.\n\n1. It is real, but it was taken **somewhere else** or long ago.\n2. It is real, but part of it was **changed**.\n3. It was **made by an AI tool** and never happened.\n\nYou may have heard that you can spot AI pictures by counting fingers. Do not depend on that. The tools keep improving, and a good fake may have no clue in it at all. It is safer to check **where the picture came from** than to stare at it.',
      },
      {
        id: 'picture-proof', stage: 'understand', type: 'trueFalse',
        statement: 'If a picture looks perfectly real, then the thing in it must have happened.',
        answer: false,
        explanation: 'It could be made by a tool, changed, or taken in another place. A picture is a clue that needs checking, like any other.',
        hints: ['Was the crocodile photo taken at Timi’s bridge?'],
      },
      {
        id: 'sort-messages', stage: 'experiment', type: 'simulation', title: 'Clear the inbox',
        instructions: 'Not everything needs checking. Label each message.\n\n- **Claim to check**: it says that something is a fact\n- **Opinion**: it says what someone likes or thinks\n- **Joke or story**: nobody is meant to believe it',
        setup: {
          simulation: 'data-labelling',
          config: {
            question: 'What kind of message is this?',
            labels: ['Claim to check', 'Opinion', 'Joke or story'],
            items: [
              { text: 'All schools will close tomorrow because of the heat.', label: 'Claim to check', why: 'It is either true or false, and people will act on it.' },
              { text: 'Moi moi tastes better than akara.', label: 'Opinion', why: 'No test can settle it. People simply like different things.' },
              { text: 'My goat ate my homework and now it speaks French.', label: 'Joke or story', why: 'It is silly on purpose. Nobody expects you to believe it.' },
              { text: 'Drinking salt water cures malaria.', label: 'Claim to check', why: 'It is stated as a fact about health. It is false, and it could hurt someone.' },
              { text: 'That was the most exciting match of the year!', label: 'Opinion', why: '“Most exciting” depends on who was watching.' },
              { text: 'You have won a free phone. Reply with your details.', label: 'Claim to check', why: 'It claims that you won something, and it asks for private details. That is a strong warning sign.' },
            ],
            targetAccuracy: 0.8,
          },
        },
        takeaway: 'Save your checking for claims, above all claims about health, money and safety. Opinions can be enjoyed or argued about. Jokes are fine, as long as everyone knows they are jokes.',
        hints: ['Could it be proved true or false?', 'Would anybody change what they do because of it?'],
      },
      {
        id: 'four-steps', stage: 'experiment', type: 'ordering',
        prompt: 'A surprising message arrives. Put the four steps in order.',
        items: ['Stop before you tap anything', 'Look for who said it, where and when', 'Check with a trusted source or an adult who would know', 'Decide whether to share it, ignore it or warn people'],
        explanation: 'Stop, look, check, decide. Most false messages fail at the second step, because nobody can say where they came from.',
        hints: ['Deciding is easier once you have some evidence.'],
      },
      {
        id: 'calm-reply', stage: 'create', type: 'reflection',
        question: 'Write a calm, kind message that Timi’s mother could post in the family group about the crocodile. Say what does not fit, and what people should do before sharing. Do not insult anyone.',
        starters: ['Please wait before sharing this…', 'I noticed that…', 'Let us first…'], minWords: 18,
      },
      {
        id: 'nearly-believed', stage: 'reflect', type: 'reflection',
        question: 'Which warning sign would be most likely to fool you: fear, excitement, a good photo, or a friend who sent it? Why?',
        starters: ['I might be fooled by…'], minWords: 8,
      },
      {
        id: 'family-rule', stage: 'reflect', type: 'parentDiscussion',
        question: 'What should our family do before forwarding a message? Agree on one rule that everybody will follow, adults too.',
        tip: 'Share a time when you believed something false. It shows that checking is for everyone.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'Which message has the most warning signs?',
        options: [{ id: 'a', text: '“Choir practice moves to 4 p.m. Mrs Obi, music teacher.”' }, { id: 'b', text: '“SHARE NOW! Secret fruit cures everything. They don’t want you to know!”' }, { id: 'c', text: '“I think mangoes are the best fruit.”' }],
        answer: 'b', explanation: 'It rushes you, promises too much, gives no source and says somebody is hiding the truth. The first message gives a name and a clear detail.', hints: ['Count the signs in each message.'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'You should only check a message if it comes from a stranger.', answer: false,
        explanation: 'Friends and relatives pass on mistakes too, usually because they care. Check the claim, whoever sent it.', hints: ['Who sent the crocodile message to the family group?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A video shows a footballer saying something shocking. What is the best way to check it?',
        options: [{ id: 'a', text: 'Watch it again at a slower speed' }, { id: 'b', text: 'Count how many people liked it' }, { id: 'c', text: 'Share it and see who complains' }, { id: 'd', text: 'See whether reliable news sources report the same thing' }],
        answer: 'd', explanation: 'Sound and video can be faked, and likes only show that it is popular. Separate reliable reports are much stronger evidence.', hints: ['Which choice brings in evidence from outside the video?'],
      },
      {
        id: 'q4', type: 'dragDrop', prompt: 'Claim or opinion?',
        categories: [{ id: 'claim', label: 'Claim to check' }, { id: 'opinion', label: 'Opinion' }],
        items: [
          { id: 'c1', text: 'The new bridge is 200 metres long.', category: 'claim' }, { id: 'o1', text: 'The new bridge is ugly.', category: 'opinion' },
          { id: 'c2', text: 'The library opens on Sundays.', category: 'claim' }, { id: 'o2', text: 'Reading is more fun than football.', category: 'opinion' },
        ],
        explanation: 'You can measure a bridge and visit a library. “Ugly” and “more fun” depend on the person.', hints: ['Could you measure it or go and look?'],
      },
    ],
    parentQuestion: 'What are the four steps to take before you share a surprising message?',
  },
  {
    number: 22,
    description: 'Small facts can add up to a big secret. Learn which details to keep back from apps and chatbots.',
    objectives: ['Decide which details are private', 'Ask an AI tool for help without giving private information', 'Explain what makes a password hard to guess'],
    skills: ['safety', 'critical-thinking'],
    blocks: [
      {
        id: 'jigsaw', stage: 'discover', type: 'richText',
        body: 'An invented boy called Dapo posts four things in one week.\n\n- **Monday:** a photo of his new uniform, with the school badge showing\n- **Tuesday:** “Practice finishes at 5 and I walk home alone”\n- **Thursday:** “My dog Bingo is 3 today!”\n- **Friday:** “We travel to Uyo tomorrow for two weeks”\n\nEach one seems harmless. Now lay them side by side like pieces of a jigsaw and read them as a stranger would.',
      },
      {
        id: 'what-stranger-knows', stage: 'discover', type: 'multipleChoice',
        question: 'What can a stranger work out from the four posts together?',
        options: [{ id: 'a', text: 'Only that Dapo likes dogs' }, { id: 'b', text: 'Nothing, because he never gave his address' }, { id: 'c', text: 'Where he studies, when he is alone, and when his home will be empty' }],
        answer: 'c',
        explanation: 'The badge gives the school, Tuesday gives the time and Friday says that the house is empty. Even the dog’s name matters, because many people use a pet’s name as a password.',
        hints: ['Take the posts one at a time and ask, “What does this give away?”'],
      },
      {
        id: 'private-info', stage: 'understand', type: 'richText',
        body: '**Private information** is anything that could help a stranger to find you, pretend to be you, or get into your accounts. That includes your full name, address, school, phone number, passwords, and photos that show where you are.\n\nChatbots are easy to overshare with because they sound friendly. But a chat is not a secret diary. What you type may be **stored**, and people at the company may be able to read it.\n\nA handy test: *would I write this on a poster at the bus park?* If not, do not type it.',
      },
      {
        id: 'private-or-fine', stage: 'experiment', type: 'dragDrop',
        prompt: 'Which details would pass the bus park poster test?',
        categories: [{ id: 'private', label: 'Keep private' }, { id: 'fine', label: 'Fine to share' }],
        items: [
          { id: 'colour', text: 'Your favourite colour', category: 'fine' },
          { id: 'phone', text: 'Mum’s phone number', category: 'private' },
          { id: 'badge', text: 'A photo with your school badge in it', category: 'private' },
          { id: 'joke', text: 'A joke about a tortoise', category: 'fine' },
          { id: 'code', text: 'A code that was just sent to Dad’s phone', category: 'private' },
          { id: 'away', text: 'The dates when your home will be empty', category: 'private' },
          { id: 'maths', text: 'A question about how fractions work', category: 'fine' },
        ],
        explanation: 'Jokes, fractions and colours do not lead anyone to you. Codes deserve special care: whoever has the code may get into the account, so never read one out to someone who asks.',
        hints: ['Could it help a stranger to find you, or to unlock something?'],
      },
      {
        id: 'same-help-less-info', stage: 'experiment', type: 'simulation', title: 'Same help, fewer secrets',
        instructions: 'Oge wants ideas for a birthday party. Compare two prompts with prepared answers. Both are for the same job. Choose the better one, and then tick every true reason.\n\nAll the details here are invented.',
        setup: {
          simulation: 'prompt-compare',
          config: {
            task: 'Get three cheap party games for a ten-year-old’s birthday, without giving away anything private.',
            prompts: [
              { prompt: 'I am Oge Example, I go to Example Primary School and I live at 12 Invented Street. My party is there on Saturday at 3. Give me three cheap games.', output: 'Three cheap games:\n1. Musical chairs\n2. Pass the parcel\n3. Bottle-top toss' },
              { prompt: 'Give me three cheap party games for about eight ten-year-olds in a small yard. We have bottle tops, string and a drum.', output: 'Three games using what you have:\n1. Bottle-top toss into a ring of string\n2. Freeze when the drum stops\n3. String limbo' },
            ],
            best: 1,
            reasons: [
              { text: 'It gives useful details about the game, not about who Oge is', correct: true },
              { text: 'It tells the tool where the party will be', correct: false },
              { text: 'The answer suits the things Oge actually has', correct: true },
              { text: 'A tool cannot help unless it knows your full name', correct: false },
            ],
          },
        },
        takeaway: 'The second prompt got better help with no private details. The number of guests, the space and the materials were useful. The name, school and address did nothing except create a risk.',
        hints: ['Cross out every private detail in the first prompt. Would the answer change?', 'Look for a reason that is simply untrue.'],
      },
      {
        id: 'strong-password', stage: 'experiment', type: 'multipleChoice',
        question: 'These are invented examples. Which one would be hardest for somebody who knows Dapo to guess?',
        options: [{ id: 'a', text: 'bingo3' }, { id: 'b', text: 'purple-ladder-soup-whistle' }, { id: 'c', text: 'dapo1234' }, { id: 'd', text: 'password' }],
        answer: 'b',
        explanation: 'It is long, and the four words have nothing to do with Dapo or with one another. The others use his dog, his name or a word that everybody tries first. Never use an example from a lesson as your real password.',
        hints: ['Which ones could you guess from his posts?'],
      },
      {
        id: 'safe-prompt', stage: 'create', type: 'promptBuilder',
        instructions: 'Build a prompt that gets real help but would pass the poster test. Every detail should be about the **job**, not about you.',
        fields: [
          { id: 'job', label: 'What do you need help with?', options: ['a speech thanking a coach', 'a reading timetable for the holidays', 'a riddle competition'] },
          { id: 'who', label: 'Describe the people without naming them', options: ['a group of ten-year-olds', 'one person who learns best by drawing', 'a team of eleven players'] },
          { id: 'need', label: 'A useful detail', options: ['it must last two minutes', 'we only have paper and pencils', 'mornings are free'] },
        ],
        template: 'Help me with {job} for {who}. One thing to know: {need}.',
        checklist: ['No names, schools, places or numbers that lead to me', 'The detail helps the tool to do the job', 'I would be happy to see this on a poster'],
      },
      {
        id: 'if-it-happens', stage: 'reflect', type: 'reflection',
        question: 'Suppose a friend has shared something private by mistake. What would you say so that they feel safe telling an adult they trust?',
        starters: ['It is not too late to…', 'You are not in trouble…'], minWords: 10,
      },
      {
        id: 'privacy-pact', stage: 'reflect', type: 'parentDiscussion',
        question: 'Make a short family list of things that we never type, post or say to an app. Who should a child tell if something goes wrong?',
        tip: 'Promise that nobody will be punished for telling you quickly. Fear of trouble is why many children stay quiet.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'A game asks for your mother’s bank card number to “check your age”. What should you do?',
        options: [{ id: 'a', text: 'Type it quickly so that you can play' }, { id: 'b', text: 'Type only half of it' }, { id: 'c', text: 'Ask a friend for their mother’s card' }, { id: 'd', text: 'Stop and show it to a parent or carer' }],
        answer: 'd', explanation: 'A card number can be used to take money. Only the owner should decide where it goes, and a strange reason for asking is a warning sign.', hints: ['Whose information is it?'],
      },
      {
        id: 'q2', type: 'trueFalse', statement: 'It is safe to tell a chatbot your address, because it is a machine and not a stranger.', answer: false,
        explanation: 'What you type may be stored and read by people. The friendly voice does not make the chat private.', hints: ['Where might your words go after you press send?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Which prompt is the safest way to ask for homework help?',
        options: [{ id: 'a', text: 'Explain why the moon changes shape, with a simple example.' }, { id: 'b', text: 'I am in Primary 5 at the school by the old post office. Explain the moon.' }, { id: 'c', text: 'Here is my login. Please do my moon homework.' }],
        answer: 'a', explanation: 'It contains everything needed to explain the moon and nothing about the child. A login should never be shared, and having the homework done for you teaches you nothing.', hints: ['Which prompt says nothing about the person asking?'],
      },
      {
        id: 'q4', type: 'dragDrop', prompt: 'Is this password idea strong or weak?',
        categories: [{ id: 'strong', label: 'Harder to guess' }, { id: 'weak', label: 'Easy to guess' }],
        items: [
          { id: 'birth', text: 'Your birthday', category: 'weak' }, { id: 'four', text: 'Four random words joined together', category: 'strong' },
          { id: 'name', text: 'Your first name and 123', category: 'weak' }, { id: 'long', text: 'A long mix of letters, numbers and symbols, not based on you', category: 'strong' },
        ],
        explanation: 'Length and randomness make guessing slow. Names and birthdays are the first things that people try.', hints: ['Could somebody who knows you guess it?'],
      },
    ],
    parentQuestion: 'What is the bus park poster test, and when would you use it?',
  },
  {
    number: 23,
    description: 'The same words can hurt or help. Practise replies, repair messages and learn what an AI filter misses.',
    objectives: ['Predict how a message might make someone feel', 'Put safe steps in order when someone is unkind online', 'Explain why AI filters cannot replace kind people'],
    skills: ['safety', 'critical-thinking'],
    blocks: [
      {
        id: 'wow-nice', stage: 'discover', type: 'multipleChoice',
        question: 'Blessing posts a drawing of her cat. Somebody writes: “Wow. Nice potato.” What can we be sure of?',
        options: [{ id: 'a', text: 'It is a friendly joke' }, { id: 'b', text: 'We cannot be sure, because a screen hides the face and the voice' }, { id: 'c', text: 'It is an insult' }, { id: 'd', text: 'The person has never seen a cat' }],
        answer: 'b',
        explanation: 'From a best friend with a laugh, it might be funny. From a stranger, it might sting. On a screen there is no smile to help, so words have to work harder.',
        hints: ['Say it aloud in a warm voice, and then in a mean voice.'],
      },
      {
        id: 'group-chat', stage: 'discover', type: 'story', title: 'The picture in the class chat',
        panels: [
          { text: 'Uche uses an AI picture tool to put his classmate Simi’s face on a frog. He posts it in the class chat. Eleven people send laughing faces.' },
          { text: 'Simi sees it at dinner. She says that she is not hungry.' },
          { speaker: 'Uche', text: 'It’s only a joke. The AI made it, not me.' },
          { text: 'Next morning, Simi’s chair is empty.' },
        ],
      },
      {
        id: 'who-did-it', stage: 'understand', type: 'trueFalse',
        statement: 'Uche is not responsible for the picture, because an AI tool made it.',
        answer: false,
        explanation: 'Uche chose the face, asked for the frog and posted the result. A tool cannot choose to be kind or unkind. The person who uses it can.',
        hints: ['Who pressed the button, and who posted it?'],
      },
      {
        id: 'people-behind', stage: 'understand', type: 'richText',
        body: 'Behind every name on a screen there is usually a **person** with a real dinner going cold. We cannot see their face, so it is easy to forget.\n\nBefore you post about somebody, ask two questions.\n\n- **Would I say this to their face, with their grandmother listening?**\n- **Did they say yes?** Ask before you share or change a picture of someone, even for fun.\n\nIf you have made a mistake, take it down and say sorry for the thing that you did. “Sorry if you were upset” is not quite an apology. “I am sorry I posted that” is.',
      },
      {
        id: 'filters', stage: 'understand', type: 'richText',
        body: 'Some apps use AI to look for hurtful messages and hide them. It helps, because there are far too many messages for people to read them all.\n\nBut these filters match **patterns in words**. They can hide a harmless sentence like “I killed that maths test!” and miss a cruel one like “Nobody saved you a seat. Funny, that.”\n\nThe second message has no rude words in it. You need to know people to see why it hurts. So a filter is a helper. It cannot do the caring for us.',
      },
      {
        id: 'better-helper', stage: 'experiment', type: 'dragDrop',
        prompt: 'You see the frog picture in the chat. What would help Simi, and what would make things worse?',
        categories: [{ id: 'helps', label: 'Helps Simi' }, { id: 'worse', label: 'Makes it worse' }],
        items: [
          { id: 'laugh', text: 'Add a laughing face, like everyone else', category: 'worse' },
          { id: 'sit', text: 'Sit beside Simi the next day', category: 'helps' },
          { id: 'revenge', text: 'Make an uglier picture of Uche', category: 'worse' },
          { id: 'teacher', text: 'Tell a teacher or parent you trust', category: 'helps' },
          { id: 'forward', text: 'Send it to another group and ask, “Isn’t this mean?”', category: 'worse' },
          { id: 'down', text: 'Ask Uche calmly to take it down', category: 'helps' },
        ],
        explanation: 'Forwarding spreads the picture further, even if you disagree with it. Revenge makes a second person who is hurt. Small, quiet kindness is often what people remember.',
        hints: ['Will more people see the picture, or fewer?', 'Does this help Simi, or does it only punish Uche?'],
      },
      {
        id: 'safe-steps', stage: 'experiment', type: 'ordering',
        prompt: 'Someone keeps sending you cruel messages. Put the steps in a safe order.',
        items: ['Put the device down and take a breath, without replying', 'Keep the messages so that you can show them', 'Show them to an adult you trust', 'With the adult’s help, report and block the sender'],
        explanation: 'Breathe first, because angry replies can feed a fight. Keep the messages before you block anyone, because blocking may hide the evidence. Being treated badly is never your fault.',
        hints: ['What might disappear if you block the person too early?', 'The first step keeps you from writing something in anger.'],
      },
      {
        id: 'repair-shop', stage: 'create', type: 'reflection',
        question: 'Open a repair shop for messages. Rewrite these two so that they are honest but kind: 1) “Your drawing is rubbish.” 2) “You can’t play, you always lose.” Then write one message that would brighten somebody’s day.',
        starters: ['Instead of the first one, I would write…', 'Instead of the second…', 'My bright message is…'], minWords: 20,
      },
      {
        id: 'remembered-kindness', stage: 'reflect', type: 'reflection',
        question: 'What kind thing did somebody once say to you that you still remember? Why did it stay with you?',
        starters: ['Someone told me…', 'It stayed with me because…'], minWords: 8,
      },
      {
        id: 'home-help', stage: 'reflect', type: 'parentDiscussion',
        question: 'If something online made you feel bad, what would you want me to do first: listen, help, or both?',
        tip: 'Let your child answer fully. Many children stay silent because they fear losing the phone, so say what you would and would not do.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'Why is it easier to misunderstand a typed message than a spoken one?',
        options: [{ id: 'a', text: 'We cannot hear the voice or see the face' }, { id: 'b', text: 'Typed words are always rude' }, { id: 'c', text: 'Screens change the spelling' }],
        answer: 'a', explanation: 'Voices and faces tell us whether something is a joke. Without them, the reader has to guess.', hints: ['What was missing from “Nice potato”?'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which of these would an AI filter be most likely to miss?',
        options: [{ id: 'a', text: 'A message full of well-known insults' }, { id: 'b', text: 'The same rude word sent ten times' }, { id: 'c', text: '“We all agreed not to invite you. Enjoy your evening.”' }],
        answer: 'c', explanation: 'It uses polite, ordinary words, but it is meant to hurt. Filters find it easier to match words that often appear in insults.', hints: ['Which one contains no rude words?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Kamsi wants to use an AI tool to turn a friend’s photo into a superhero. What should she do first?',
        options: [{ id: 'a', text: 'Post it as a surprise' }, { id: 'b', text: 'Ask whether her friend is happy with that' }, { id: 'c', text: 'Remove her own name so that nobody knows' }, { id: 'd', text: 'Ask the AI tool whether it is kind' }],
        answer: 'b', explanation: 'It is her friend’s face, so it is her friend’s choice, even when the picture is flattering. The tool cannot give permission for a person.', hints: ['Whose face is it?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: '“I am sorry I shared your photo without asking” is a better apology than “Sorry if you got upset”.', answer: true,
        explanation: 'The first one names what the person did. The second one makes it sound as if the problem were the other person’s feelings.', hints: ['Which one says what was actually done wrong?'],
      },
    ],
    parentQuestion: 'If someone was unkind to you online, what would you do first, second and third?',
  },
  {
    number: 24,
    description: 'Plan your AI Discovery Book like a real author, then write the first two chapters.',
    objectives: ['Put the jobs of making a book in a sensible order', 'Plan three chapters that show a true idea about AI', 'Write and save two chapters'],
    skills: ['creativity', 'ai-literacy'],
    projectSlug: 'ai-storybook',
    durationMinutes: 25,
    blocks: [
      { id: 'book-art', stage: 'discover', type: 'image', src: 'art:storybook', alt: 'An open storybook with small pictures rising from its pages', caption: 'Every book starts as a messy plan.' },
      {
        id: 'sample-chapter', stage: 'discover', type: 'richText',
        body: 'Here is the opening of a book by an invented author called Ene.\n\n*The Parrot Who Trusted the Radio*\n\n*Kiki the parrot had a radio that could name any bird by its song. “Owl,” it said, when the owl hooted. “Hen,” it said, when the hen clucked. Kiki was amazed. “It knows everything!” she told the whole village.*\n\n*Then Kiki sneezed.*\n\n*“Duck,” said the radio.*\n\nWhat has Kiki got wrong? What might she find out in the next chapter?',
      },
      {
        id: 'true-idea', stage: 'discover', type: 'multipleChoice',
        question: 'Ene hid a true idea about AI inside her story. Which one?',
        options: [{ id: 'a', text: 'Radios enjoy being funny' }, { id: 'b', text: 'Parrots and ducks are the same animal' }, { id: 'c', text: 'AI can recognise every sound in the world' }, { id: 'd', text: 'A system matches patterns, and it can be wrong about something it has not learned' }],
        answer: 'd',
        explanation: 'The radio has learned bird songs, so it gives a bird’s name even for a sneeze. The talking parrot is invented, but the idea underneath is true. That is what makes it an AI Discovery Book.',
        hints: ['What kind of sounds had the radio learned?'],
      },
      {
        id: 'three-chapters', stage: 'understand', type: 'richText',
        body: 'Your book needs at least **three chapters**, each with a title and 20 words or more. This shape works well.\n\n1. **The belief.** Your hero meets a clever machine and believes something about it that is not quite right.\n2. **The trouble.** The machine gets something wrong, or cannot do what the hero hoped.\n3. **The discovery.** The hero works out why, and uses that to solve the problem.\n\nThe third chapter is the heart of the book. Do not write “and then everything was fine”. Show *how* your hero worked it out.',
      },
      {
        id: 'match-trouble', stage: 'understand', type: 'matching',
        prompt: 'Stuck for an idea? Match each trouble to the discovery it could lead to.',
        pairs: [
          { left: 'The fruit machine calls a yellow ball a mango', right: 'It learned from colour and never saw a ball' },
          { left: 'The story machine invents a king who never lived', right: 'Smooth writing still needs checking' },
          { left: 'The door understands the father but not the child', right: 'It was trained on too few kinds of voices' },
          { left: 'The video box shows nothing but goats', right: 'Each choice made the next suggestions narrower' },
        ],
        explanation: 'These come from lessons you have already finished. You can borrow one, or choose a different idea from this level.',
        hints: ['Think back to the mangoes, the River Niger, the market voices and Hauwa’s week.'],
      },
      {
        id: 'book-plan', stage: 'experiment', type: 'simulation', title: 'Plan the work',
        instructions: 'Authors plan the **jobs** as well as the story. Build a plan for making your book from these cards. Put the useful ones in order.\n\nBe careful: some cards do not help at all.',
        setup: {
          simulation: 'agent-planning',
          config: {
            goal: 'Finish an AI Discovery Book that is fun to read and true about AI.',
            steps: ['Choose a hero, a setting and a goal', 'Write one line about what happens in each chapter', 'Write the chapters in full', 'Read the whole book aloud and mark the problems', 'Fix the problems that you marked'],
            distractors: ['Copy a chapter from a famous book', 'Give the book a star rating before writing it'],
          },
        },
        takeaway: 'Each job makes the next one easier. Two cards did not belong: copying would make the book somebody else’s, and you cannot judge a book that does not exist yet.',
        hints: ['Which job has to be done before you can plan the chapters?', 'You cannot fix a problem until you have found it.'],
      },
      {
        id: 'write-chapters', stage: 'create', type: 'projectTask', projectSlug: 'ai-storybook',
        instructions: 'Open **My AI Discovery Book**. You made the plan in Lesson 17. Now write the first two chapters. They do not have to be perfect, because Lesson 25 is for finishing and polishing.\n\nKeep your characters invented. Leave out real names, schools and places that lead to you.',
        steps: ['Read your hero, setting and goal, and change anything that no longer fits', 'Write Chapter 1, the belief, with a title and at least 20 words', 'Write Chapter 2, the trouble, with a title and at least 20 words', 'Choose a scene picture for each chapter', 'Save your project'],
      },
      {
        id: 'true-line', stage: 'create', type: 'reflection',
        question: 'Write the one true idea about AI that your book will show. Then say how your hero will find it out.',
        starters: ['My book shows that AI…', 'My hero finds out when…'], minWords: 12,
      },
      {
        id: 'author-feelings', stage: 'reflect', type: 'reflection',
        question: 'Which part was harder: having ideas, or getting them into sentences? What helped you to keep going?',
        starters: ['The harder part was…', 'It helped when…'], minWords: 8,
      },
      {
        id: 'read-to-me', stage: 'reflect', type: 'parentDiscussion',
        question: 'Read your first chapter aloud at home. What does your listener think will happen next?',
        tip: 'Ask one curious question about the story. Leave spelling for another day.',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'matching', prompt: 'What does each chapter of an AI Discovery Book do?',
        pairs: [{ left: 'Chapter 1', right: 'The hero believes something not quite right' }, { left: 'Chapter 2', right: 'The machine causes trouble' }, { left: 'Chapter 3', right: 'The hero works out why' }],
        explanation: 'Belief, trouble, discovery. The reader learns together with the hero.', hints: ['A discovery needs a problem before it.'],
      },
      {
        id: 'q2', type: 'multipleChoice', question: 'Which sentence would put a false idea about AI into a reader’s head, if the book never corrected it?',
        options: [{ id: 'a', text: 'The machine matched the song to a robin.' }, { id: 'b', text: 'The machine hated the rain and wanted revenge.' }, { id: 'c', text: 'The machine guessed wrongly, because it had never heard thunder.' }],
        answer: 'b', explanation: 'Hating and wanting are feelings, and AI has none. A hero may believe this in Chapter 1, as long as the book puts it right later.', hints: ['Look for feelings.'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'Jemila wrote: “The robot got it wrong. Then everything was fine. The end.” What is missing?',
        options: [{ id: 'a', text: 'How the hero found out what went wrong and fixed it' }, { id: 'b', text: 'A longer title' }, { id: 'c', text: 'The name of a real school' }, { id: 'd', text: 'More robots' }],
        answer: 'a', explanation: 'Readers want to see the discovery happen. Skipping it is like telling a riddle and leaving out the answer.', hints: ['What would you ask Jemila after hearing that ending?'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'A story can have a talking parrot in it and still teach something true about AI.', answer: true,
        explanation: 'Readers know that the parrot is make-believe. The idea about how the radio matched sounds is the true part.', hints: ['Think about Kiki’s sneeze.'],
      },
    ],
    parentQuestion: 'What does your hero believe about AI at the start of your book?',
  },
  {
    number: 25,
    description: 'Solve four puzzles to relight the lighthouse, then finish and polish your AI Discovery Book.',
    objectives: ['Use ideas from the whole level on new problems', 'Check an unfamiliar answer against evidence', 'Finish, read aloud and improve your book'],
    skills: ['ai-literacy', 'critical-thinking', 'creativity'],
    projectSlug: 'ai-storybook',
    durationMinutes: 28,
    blocks: [
      {
        id: 'dark-lighthouse', stage: 'discover', type: 'story', title: 'The lighthouse goes dark',
        panels: [
          { text: 'On an invented island off the coast, the lighthouse lamp goes out. Fishing boats are still at sea, and the keeper is ill in bed.' },
          { text: 'On the door is a note: “The lamp has four locks. Each one opens for a person who thinks carefully about machines. Do not rush. K.”' },
          { speaker: 'You', text: 'Four locks. The first boats will be back in an hour.' },
        ],
      },
      {
        id: 'lock-one', stage: 'discover', type: 'dragDrop',
        prompt: 'Lock 1. The keeper’s machines are on a shelf. Which ones probably use AI?',
        categories: [{ id: 'ai', label: 'Probably AI' }, { id: 'plain', label: 'Probably not AI' }],
        items: [
          { id: 'boats', text: 'A camera that tells canoes from cargo ships', category: 'ai' },
          { id: 'timer', text: 'A switch that lights the lamp at 6:30 every evening', category: 'plain' },
          { id: 'horn', text: 'A horn that sounds when you press a button', category: 'plain' },
          { id: 'captains', text: 'A radio tool that turns captains’ speech into text', category: 'ai' },
          { id: 'tide', text: 'A ruler painted on a post to show the height of the tide', category: 'plain' },
        ],
        explanation: 'Boats and voices are different every time, so those two jobs need learned patterns. A time, a button and a ruler do not. Click: the first lock opens.',
        hints: ['Which jobs could be written as one short rule?'],
      },
      {
        id: 'lock-two-clue', stage: 'understand', type: 'richText',
        body: 'Behind the first door, the keeper has pinned up three reminders.\n\n- **A prediction is a guess from patterns.** It can be strong and still be wrong.\n- **A machine learns what its examples show it.** Gaps in the examples become gaps in the machine.\n- **Smooth words are not proof.** Check one claim at a time.\n\nUnder them, in smaller writing: *The ship camera learned from 900 photos. Every one was taken on a sunny morning.*',
      },
      {
        id: 'lock-two', stage: 'understand', type: 'multipleChoice',
        question: 'Lock 2. It is a dark, rainy night. The ship camera reports: “No boats. 96% sure.” What should you think?',
        options: [{ id: 'a', text: '96% is nearly 100%, so the sea must be empty' }, { id: 'b', text: 'The camera is lying to get a rest' }, { id: 'c', text: 'It never learned from night or rain photos, so look for yourself before trusting it' }, { id: 'd', text: 'Cameras are useless, so throw it away' }],
        answer: 'c',
        explanation: 'The examples had a gap, and tonight falls right in it. The high score does not repair that. The camera may still be very good on sunny mornings, so there is no need to throw it away. The second lock opens.',
        hints: ['Read the keeper’s small writing again.', 'Compare tonight with the 900 photos.'],
      },
      {
        id: 'lock-three', stage: 'experiment', type: 'simulation', title: 'Lock 3: the lamp signals',
        instructions: 'The third lock shows three rows of signals. In each row, find the rule and choose what comes next.',
        setup: {
          simulation: 'pattern',
          config: {
            sequences: [
              { items: ['long', 'short', 'short', 'long', 'short', 'short', 'long'], options: ['long', 'short', 'dark'], answer: 'short', rule: 'One long flash and two short ones, repeated.' },
              { items: ['2 flashes', '4 flashes', '8 flashes', '16 flashes'], options: ['18 flashes', '20 flashes', '24 flashes', '32 flashes'], answer: '32 flashes', rule: 'The number of flashes doubles each time.' },
              { items: ['red low', 'white high', 'red low', 'white high', 'red low'], options: ['red high', 'white high', 'white low'], answer: 'white high', rule: 'The colour and the height change together every time.' },
            ],
          },
        },
        takeaway: 'You tested each rule on the whole row before you trusted it. In the second row, adding two works once and then fails. Checking further along saved you.',
        hints: ['In the number row, try your rule on every step, not only the first.', 'Say the flashes aloud and listen for where they start again.'],
      },
      {
        id: 'lock-four', stage: 'experiment', type: 'simulation', title: 'Lock 4: the keeper’s log',
        instructions: 'A writing tool made a summary of the keeper’s log. Two of its sentences are invented.\n\n**The real log says:** *Monday: changed the lamp glass. Tuesday: a storm, no boats out. Wednesday: eleven boats went out and eleven came home. The spare key is under the blue bucket.*\n\nFlag the two inventions.',
        setup: {
          simulation: 'hallucination',
          config: {
            question: 'Summarise the keeper’s log for this week.',
            sentences: [
              { text: 'On Monday the keeper changed the lamp glass.', invented: false, check: 'The Monday entry says this.' },
              { text: 'Because of the storm, no boats went out on Tuesday.', invented: false, check: 'The Tuesday entry records a storm and no boats out.' },
              { text: 'On Wednesday eleven boats went out, but only nine came home.', invented: true, check: 'The log says that all eleven came home.' },
              { text: 'The keeper painted the door green on Thursday.', invented: true, check: 'There is no Thursday entry and no mention of paint.' },
              { text: 'The spare key is under the blue bucket.', invented: false, check: 'The last line of the log says so.' },
            ],
          },
        },
        takeaway: 'You compared every sentence with the log. You find the key, climb the stairs and light the lamp. Out on the water, somebody cheers.',
        hints: ['Put a finger on the sentence and look for the same day in the log.', 'Check the numbers as well as the days.'],
      },
      {
        id: 'finish-book', stage: 'create', type: 'projectTask', projectSlug: 'ai-storybook',
        instructions: 'The lamp is lit. Now finish **My AI Discovery Book**. Write the last chapter, and then edit like an author: read it aloud, listen for the bumps, and fix them.',
        steps: ['Write Chapter 3, the discovery, with a title and at least 20 words', 'Check that the book shows how the hero worked it out', 'Read all the chapters aloud and change at least one sentence', 'Look for real names or private details and take them out', 'Add what the hero learned as the moral of the story', 'Save your finished book'],
      },
      {
        id: 'looking-back', stage: 'reflect', type: 'reflection',
        question: 'What is the most useful thing you learned in this level? When will you use it outside these lessons?',
        starters: ['The most useful thing was…', 'I will use it when…'], minWords: 12,
      },
      {
        id: 'book-launch', stage: 'reflect', type: 'parentDiscussion',
        question: 'Hold a small book launch at home. Read the story aloud, then let each listener ask the author one question.',
        tip: 'Ask, “Which part is true about AI, and which part did you invent?”',
      },
    ],
    quiz: [
      {
        id: 'q1', type: 'multipleChoice', question: 'What do most of the AI systems in this level have in common?',
        options: [{ id: 'a', text: 'They have arms and legs' }, { id: 'b', text: 'They use patterns learned from examples to make predictions' }, { id: 'c', text: 'They understand feelings' }, { id: 'd', text: 'They are always right' }],
        answer: 'b', explanation: 'Keyboards, photo apps and voice tools look different, but they share this idea. Bodies are optional, and mistakes do happen.', hints: ['Think of the keyboard, the mangoes and the market voices.'],
      },
      {
        id: 'q2', type: 'dragDrop', prompt: 'Trust it for now, or check first?',
        categories: [{ id: 'check', label: 'Check first' }, { id: 'ok', label: 'Fine to try' }],
        items: [
          { id: 'dose', text: 'An AI tool’s advice about a baby’s medicine', category: 'check' }, { id: 'tune', text: 'A suggested song', category: 'ok' },
          { id: 'date', text: 'A date from a chatbot that you will put in a school project', category: 'check' }, { id: 'name', text: 'A suggested name for a story dragon', category: 'ok' },
        ],
        explanation: 'If a mistake could hurt or mislead someone, check it. A silly dragon name harms nobody.', hints: ['What happens if it is wrong?'],
      },
      {
        id: 'q3', type: 'multipleChoice', question: 'A bird app has been trained only on birds from forests. Which bird is it most likely to get wrong?',
        options: [{ id: 'a', text: 'A bird that lives by the sea' }, { id: 'b', text: 'A common forest bird' }, { id: 'c', text: 'A forest bird that it has seen many times' }],
        answer: 'a', explanation: 'Sea birds are missing from its examples. It may still give a confident name, because it can only choose from birds that it has learned.', hints: ['Look for the gap in its examples.'],
      },
      {
        id: 'q4', type: 'trueFalse', statement: 'If a chatbot writes “I missed you yesterday”, it had feelings while you were away.', answer: false,
        explanation: 'The sentence fits a friendly chat, so it is a likely thing to produce. There was no waiting and no missing.', hints: ['Remember the room with the slot in the door.'],
      },
      {
        id: 'q5', type: 'ordering', prompt: 'You want to build a machine that sorts shells. Put the work in order.',
        items: ['Collect many different shells', 'Label each shell with its kind', 'Train the machine on the labelled shells', 'Test it on shells that it has never seen', 'Use it on the beach, with a person checking'],
        explanation: 'Each stage depends on the one before. Testing comes before real use, so that mistakes are found early.', hints: ['You cannot train on labels that do not exist yet.'],
      },
      {
        id: 'q6', type: 'multipleChoice', question: 'Which prompt is both clear and safe?',
        options: [{ id: 'a', text: 'Help me.' }, { id: 'b', text: 'I am at home alone at 4 Invented Close. Tell me a story.' }, { id: 'c', text: 'Write something good about something.' }, { id: 'd', text: 'Write a funny six-line story about a crab who is afraid of water.' }],
        answer: 'd', explanation: 'It gives a hero, a problem, a style and a length, and it says nothing about the person asking. The prompt with an address gives away where a child is alone.', hints: ['Look for plenty of detail about the story and none about the person.'],
      },
    ],
    parentQuestion: 'Will you read me your AI Discovery Book and tell me which part is true about AI?',
  },
];
