import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  // ------------------------------------------------------------------ 86
  {
    number: 86,
    description: "An app scores 90% and still fails half the people in one village. Learn where unfair results come from, measure them in code, and rebalance the data.",
    objectives: ["Explain how an average can hide unfair results", "Name several points where bias can enter an AI system", "Measure accuracy separately for each group"],
    skills: ['data', 'critical-thinking', 'python'],
    blocks: [
      { id: 'ninety', stage: 'discover', type: 'multipleChoice', question: "A voice app for booking clinic visits is right 9 times out of 10. The team celebrates. In one village, callers say it almost never understands them. Could both be true?", options: [
        { id: 'a', text: "No, 90% means it is right 90% of the time for everybody" }, { id: 'b', text: "Yes, if most of the test calls came from places where it works well" }, { id: 'c', text: "No, the callers must be speaking wrongly" },
      ], answer: 'b', explanation: "An average blends everybody together. If only a few test calls came from the village, its failures barely move the total. Blaming the callers is a common mistake: a booking service should fit the people it serves.", hints: ["Who was in the test, and how many of each?"] },
      { id: 'what-bias', stage: 'understand', type: 'richText', body: "A system is **biased**, in the sense that matters here, when its mistakes fall unfairly on some people more than others. (The bias number inside a neuron is a different thing that shares the name.)\n\nUsually nobody planned it. The model fits whatever examples it was given. If nearly all the recordings are of adults in quiet city offices, the weights get tuned to those voices. Children, market traders and people who mix Pidgin with English have hardly nudged the weights at all." },
      { id: 'measure', stage: 'experiment', type: 'python', title: 'Look behind the average', instructions: "Each list holds test results for one group: 1 means the app understood the caller, 0 means it did not.\n\nFinish `accuracy` so that it returns the **percentage** of 1s in a list. Then run the program and compare the combined score with the separate ones.", starterCode: `town = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
village = [1, 0, 1, 0]

def accuracy(results):
    right = 0
    # count the 1s, then turn the count into a percentage
    return right

print("Everyone:", accuracy(town + village))
print("Town:", accuracy(town))
print("Village:", accuracy(village))
`, solution: `town = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
village = [1, 0, 1, 0]

def accuracy(results):
    right = 0
    for r in results:
        right = right + r
    return right / len(results) * 100

print("Everyone:", accuracy(town + village))
print("Town:", accuracy(town))
print("Village:", accuracy(village))
`, tests: [
        { kind: 'expression', expression: 'round(accuracy([1, 1, 0, 0]))', equals: '50', label: 'Half right is 50' }, { kind: 'expression', expression: 'round(accuracy([1, 1, 1, 0]))', equals: '75', label: 'Three out of four is 75' }, { kind: 'expression', expression: 'round(accuracy(town + village))', equals: '90', label: 'The combined score is 90' }, { kind: 'expression', expression: 'round(accuracy(village))', equals: '50', label: 'The village score is 50' },
      ], explanation: "One number said 90. Two numbers told the truth: 100 and 50. With only four village calls, even the 50 is a rough estimate, so the next step would be to test many more.", hints: ["Adding up a list of 1s and 0s gives you something useful.", "A percentage needs the count divided by the size of the list. What comes next?"] },
      { id: 'sources', stage: 'experiment', type: 'richText', body: "Data is the best-known source of bias, but not the only one.\n\n- **Who is missing** from the examples.\n- **Labels** that copy old unfair decisions. If past managers mostly hired men, a model trained on their choices learns that habit.\n- **Stand-ins:** removing ‘gender’ or ‘home state’ does not help much if a surname, a school or an address gives it away.\n- **The goal itself.** If you reward speed alone, slower and harder cases get pushed aside." },
      { id: 'match-source', stage: 'experiment', type: 'matching', prompt: "Match each story to the source of its bias.", pairs: [
        { left: "A skin-check app was trained mostly on photos of light skin", right: "Some people are missing from the examples" }, { left: "A model copies ten years of unfair promotion decisions", right: "The labels repeat old unfairness" }, { left: "‘Home state’ was removed, but school names were left in", right: "Another detail stands in for the removed one" }, { left: "A delivery planner is scored only on speed, so far-off villages are always last", right: "The goal rewards the wrong thing" },
      ], explanation: "Ask of each one: is the trouble in who was included, in the answers they were given, in a clue left behind, or in what the system was told to chase?", hints: ["Which story is about the target and not about the data at all?", "Which story is about the ‘right answers’ used in training?"] },
      { id: 'rebalance', stage: 'create', type: 'simulation', title: 'Share out the recordings', instructions: "You can afford 150 voice recordings. They are shared very unevenly at the moment. Change the numbers until **every group** is served well (at least 90%) and the gap between groups is 5 points or less. The accuracy here comes from a simple formula, not a trained model.", setup: { simulation: 'bias', config: {
        scenario: "A voice app for booking clinic visits", groups: [{ name: 'Adults in quiet offices', start: 120 }, { name: 'Pidgin speakers in markets', start: 15 }, { name: 'Children', start: 10 }], budget: 150, maxGap: 5, minAccuracy: 90,
      } }, takeaway: "The first extra examples for a group help a lot, and later ones help less. Taking some from the best-served group cost it little and gave the others much more. In real life some groups may need more than an equal share, because their speech varies more.", hints: ["Watch how little the first group loses when you take some away.", "Keep an eye on the total while you move recordings around."] },
      { id: 'fair-plan', stage: 'create', type: 'reflection', question: "An app will recognise handwritten exam numbers. Name three kinds of handwriting or writer you would make sure are in the test, and say what you would do if one of them scored much lower.", starters: ["I would include…", "If one group scored lower, I would…"], minWords: 18 },
      { id: 'left-out', stage: 'reflect', type: 'parentDiscussion', question: "Have you ever used something that was clearly not designed with you in mind: a desk, a form, a voice menu? Who should have been asked before it was made?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "A test has 95 calls from group A (all correct) and 5 from group B (all wrong). What should the report say?", options: [
        { id: 'a', text: "The app is 95% accurate, which is an excellent result for everybody" }, { id: 'b', text: "The app cannot be measured" }, { id: 'c', text: "Group B made the calls badly" }, { id: 'd', text: "It worked for A, failed for B, and B needs more tests" },
      ], answer: 'd', explanation: "95% is the correct average but a misleading report. Results by group show who is being failed, and five calls are too few to be sure how badly.", hints: ["What would group B want the report to say?"] },
      { id: 'q2', type: 'trueFalse', statement: "Deleting the ‘gender’ column from the data guarantees that a model cannot treat men and women differently.", answer: false, explanation: "Other details, such as a first name or a school, can act as stand-ins. You still have to compare results between groups.", hints: ["Could the model work it out from something else?"] },
      { id: 'q3', type: 'multipleChoice', question: "You have money for 50 more recordings. Group A already has 200 and scores 98%. Group B has 10 and scores 69%. Where should they go?", options: [
        { id: 'a', text: "Mostly to group B, which has very few" }, { id: 'b', text: "Mostly to group A, so that it can reach a perfect 100%" }, { id: 'c', text: "Nowhere, because more data never helps" },
      ], answer: 'a', explanation: "Group A has little left to gain, while group B is being failed often. In your simulation too, the early examples made the biggest difference.", hints: ["Remember how the accuracy changed for small groups and for large ones."] },
      { id: 'q4', type: 'trueFalse', statement: "An AI system can be unfair even when nobody who built it meant it to be.", answer: true, explanation: "Most bias comes from gaps and habits in data, labels and goals. Good intentions do not replace measuring.", hints: ["Did the clinic team plan to fail the village?"] },
    ],
    parentQuestion: "How can an app be 90% accurate and still be unfair to some of the people who use it?",
  },
  // ------------------------------------------------------------------ 87
  {
    number: 87,
    description: "A computer turns down a pupil's form and everyone points at somebody else. Work out who is answerable, and write rules you would be willing to live under.",
    objectives: ["Use four questions to examine an AI decision: fair, explained, answerable, safe", "Explain why responsibility stays with people", "Choose when a decision should go to a person"],
    skills: ['critical-thinking', 'safety', 'ai-literacy'],
    blocks: [
      { id: 'efe-form', stage: 'discover', type: 'story', title: '“The system said no”', panels: [
        { text: "Oghenero applied for a place at a holiday science camp. The reply took nine seconds: *Not accepted*." },
        { speaker: 'Camp office', text: "We did not decide. The system did." }, { speaker: 'Software company', text: "We only supply the system. The camp chose the settings." }, { speaker: 'The person who chose the settings', text: "I used the ones that came with it." },
        { text: "Weeks later somebody notices that the form rejects any surname shorter than three letters. Oghenero's surname is Ro." },
      ] },
      { id: 'who', stage: 'discover', type: 'reflection', question: "Before reading on: who should put this right, and who should have noticed it earlier? You may name more than one.", starters: ["I think… should put it right because…", "…could have noticed if…"], minWords: 12 },
      { id: 'answerable', stage: 'understand', type: 'richText', body: "**Ethics** is the careful study of what we ought to do. For AI, one point comes before the rest: **a program cannot be responsible**. It cannot be sorry, pay for damage or promise to change. People can.\n\nResponsibility is often shared. The builders should test and warn. The organisation that uses the system should check that it suits *their* situation and give people a way to complain. ‘The computer decided’ leaves out the people who decided to let it." },
      { id: 'four-q', stage: 'understand', type: 'glossary', terms: [
        { term: 'Fair?', meaning: "Do similar people get similar treatment, and who is hurt most by mistakes?" }, { term: 'Explained?', meaning: "Can the person affected learn that AI was used, and the main reason for the result?" }, { term: 'Answerable?', meaning: "Is there a named role that must fix mistakes, and a way to appeal?" }, { term: 'Safe?', meaning: "What is the worst thing that could happen, and what stops it?" },
      ] },
      { id: 'sort-q', stage: 'understand', type: 'dragDrop', prompt: "Each complaint is mainly about one of the four questions. Which one?", categories: [{ id: 'fair', label: 'Fair?' }, { id: 'explained', label: 'Explained?' }, { id: 'answerable', label: 'Answerable?' }, { id: 'safe', label: 'Safe?' }], items: [
        { id: 'a', text: "“Nobody told me that a computer marked my essay.”", category: 'explained' }, { id: 'b', text: "“There is no number to call when it gets things wrong.”", category: 'answerable' }, { id: 'c', text: "“It approves the same request for one town and refuses it for another.”", category: 'fair' }, { id: 'd', text: "“The robot arm keeps moving when a child reaches in.”", category: 'safe' }, { id: 'e', text: "“It refused me and will not say why.”", category: 'explained' }, { id: 'f', text: "“Every department says another department is in charge.”", category: 'answerable' },
      ], explanation: "Real problems often touch more than one question, and naming the main one tells you what to fix: the treatment, the explanation, the person in charge or the danger.", hints: ["Which speakers want information, and which want somebody to act?", "Only one of these could injure a person."] },
      { id: 'who-checks', stage: 'experiment', type: 'simulation', title: 'When should a person look?', instructions: "The camp keeps an AI form checker, but uncertain cases must now go to a person. Set how sure the system has to be before it acts alone. **No wrong decision may slip through**, and the staff can look at no more than 5 forms.", setup: { simulation: 'confidence', config: {
        scenario: "Checking whether camp forms are filled in correctly", maxMistakes: 0, maxReviews: 5, items: [
          { text: "Form 1: every box filled in", prediction: 'Complete', confidence: 98, correct: true }, { text: "Form 2: surname with two letters", prediction: 'Not complete', confidence: 88, correct: false }, { text: "Form 3: no date of birth", prediction: 'Not complete', confidence: 95, correct: true }, { text: "Form 4: smudged scan", prediction: 'Complete', confidence: 61, correct: false }, { text: "Form 5: every box filled in", prediction: 'Complete', confidence: 92, correct: true }, { text: "Form 6: hyphenated first name", prediction: 'Not complete', confidence: 70, correct: false }, { text: "Form 7: written in capital letters", prediction: 'Complete', confidence: 84, correct: true }, { text: "Form 8: two phone numbers given", prediction: 'Complete', confidence: 77, correct: true },
        ] } }, takeaway: "The short surname was a mistake made at 88% confidence. Confidence is the system's own score, and it can be high for the wrong reason. Choosing the line is not a technical detail: it decides whose form gets a human look.", hints: ["Find the most confident mistake. What does the line have to do about it?", "If your line is very high, count how many forms are left for the staff."] },
      { id: 'wider', stage: 'create', type: 'richText', body: "Some questions reach beyond a single decision. Large models use a lot of electricity, and many data centres use water for cooling. People are paid to label data, sometimes badly and for upsetting work. Fake voices and faces can be used to cheat or embarrass someone.\n\nYou cannot solve all of this alone, but you can hold to one rule today: **never make a fake picture, voice or message of a real person without their agreement**, even as a joke. The target does not get to choose how far it spreads." },
      { id: 'charter', stage: 'create', type: 'reflection', question: "Write three rules for any AI that makes decisions about pupils. For each, add who must make sure it happens. Test them: would your rules have helped Oghenero?", starters: ["Rule 1: … The person responsible is…", "Rule 2: …", "Rule 3: …", "They would have helped because…"], minWords: 35 },
      { id: 'law-right', stage: 'reflect', type: 'trueFalse', statement: "If something an AI system does is legal, it must also be ethical.", answer: false, explanation: "Laws set a minimum, and they often arrive after the technology does. Asking whether something is right goes further than asking whether it is allowed.", hints: ["Can you think of something unkind that breaks no law?"] },
      { id: 'boss', stage: 'reflect', type: 'parentDiscussion', question: "Which decisions about your family would you never want made by a computer alone? Which would you not mind?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "A hospital's AI suggests the wrong queue order and a patient waits too long. Who can be held responsible?", options: [
        { id: 'a', text: "The AI, because it made the suggestion" }, { id: 'b', text: "Nobody, because it was an accident" }, { id: 'c', text: "The people who built it and those who chose to use it" }, { id: 'd', text: "The patient, for waiting so long without complaining to the staff" },
      ], answer: 'c', explanation: "Responsibility can be shared, but it belongs to people and organisations. An accident can still have someone whose duty was to prevent or repair it.", hints: ["Who in this list can actually change something?"] },
      { id: 'q2', type: 'trueFalse', statement: "A system that is 95% confident cannot be making a mistake caused by a bad rule.", answer: false, explanation: "Confidence is produced by the system itself. If it has learned or been given something wrong, it can be confidently wrong, as with the two-letter surname.", hints: ["Look back at the most confident mistake in the camp forms."] },
      { id: 'q3', type: 'multipleChoice', question: "Which change would do most for the question ‘Answerable?’", options: [
        { id: 'a', text: "A faster computer" }, { id: 'b', text: "A named officer who must review appeals" }, { id: 'c', text: "A friendlier message that thanks people for applying" },
      ], answer: 'b', explanation: "Being answerable means somebody has the duty and the power to put things right. Politer wording changes the tone and nothing else.", hints: ["After which change could Oghenero get the decision reversed?"] },
      { id: 'q4', type: 'multipleChoice', question: "Classmates want to make a funny AI voice clip of a teacher. What is the best response?", options: [
        { id: 'a', text: "Do not make it unless the teacher has agreed" }, { id: 'b', text: "Make it, but share it only in the class group" }, { id: 'c', text: "Make it, and say afterwards that it was AI" },
      ], answer: 'a', explanation: "Agreement comes first. Small groups leak, and a label added later does not undo the use of somebody's voice.", hints: ["Who would be affected, and have they been asked?"] },
    ],
    parentQuestion: "When an AI system makes a bad decision, why is ‘the computer did it’ not a good enough answer?",
  },
  // ------------------------------------------------------------------ 88
  {
    number: 88,
    description: "One harmless clue says little. Five together can point to a single person. Learn how AI changes privacy, and design a service that asks for less.",
    objectives: ["Explain how separate details can combine to identify somebody", "Apply the idea of collecting only what is needed", "Write a small Python function that hides names in text"],
    skills: ['safety', 'data', 'python'],
    blocks: [
      { id: 'five-clues', stage: 'discover', type: 'richText', body: "Here are five facts about an invented person. None of them is a name.\n\n- Plays the talking drum\n- Takes the 6:40 bus\n- Is left-handed\n- Has twin baby brothers\n- Wears a green school jumper\n\nAfter the first clue, thousands of people would fit. Keep going." },
      { id: 'clue-guess', stage: 'discover', type: 'multipleChoice', question: "To somebody who lives in the same small town, how many people would fit all five clues?", options: [
        { id: 'a', text: "Thousands, since no name is given" }, { id: 'b', text: "About half the town" }, { id: 'c', text: "Nobody can ever be identified without a name" }, { id: 'd', text: "Very possibly just one" },
      ], answer: 'd', explanation: "Every clue removes most of the people who are left. Taking out the name does not make data anonymous if the remaining details fit one person.", hints: ["How many people on the 6:40 bus also play the talking drum?"] },
      { id: 'why-ai', stage: 'understand', type: 'richText', body: "**Personal data** is information about a person who can be identified, directly or by joining clues together. AI raises the stakes in three ways.\n\n- It can **infer** things you never said. Shopping habits may hint at an illness, and posts may hint at where you live.\n- It can **search at scale**. One person cannot study a million photos. A program can.\n- Text typed into an online tool **leaves your device**. It may be stored, and depending on the service and its settings it may be used to train later models. Taking it back out of a trained model is very hard." },
      { id: 'inference', stage: 'understand', type: 'trueFalse', statement: "If you never tell an app your home area, it has no way of guessing it.", answer: false, explanation: "Location settings, the times you are active, place names in photos and posts, and your friends' posts can all give hints. An inference may be wrong, and a wrong guess about you can cause trouble too.", hints: ["What else does an app see besides what you type?"] },
      { id: 'rights', stage: 'understand', type: 'richText', body: "Many countries have laws about personal data. Nigeria has the **Nigeria Data Protection Act**, passed in 2023. Like similar laws elsewhere, it expects organisations to have a proper reason for using people's data, to keep it secure and to take extra care with children's information. The details are for lawyers; the good habit is for everybody.\n\nThat habit is **data minimisation**: collect the least you need, keep it for the shortest time, and delete it when the job is done. Data you never collected cannot leak." },
      { id: 'library-app', stage: 'experiment', type: 'dragDrop', prompt: "You are designing an app that reminds readers when a library book is due. What does it really need?", categories: [{ id: 'need', label: 'Needed for the reminder' }, { id: 'skip', label: 'Do not collect' }], items: [
        { id: 'a', text: "A library card number", category: 'need' }, { id: 'b', text: "The date the book is due", category: 'need' }, { id: 'c', text: "The reader's photograph", category: 'skip' }, { id: 'd', text: "The title of the borrowed book", category: 'need' }, { id: 'e', text: "Live location", category: 'skip' }, { id: 'f', text: "The reader's religion", category: 'skip' }, { id: 'g', text: "All the contacts on the phone", category: 'skip' },
      ], explanation: "A card number, a title and a date are enough to say ‘this book is due on Friday’. Everything else adds risk and does nothing for the reminder. ‘It might be useful one day’ is how data piles up.", hints: ["Write the reminder message in your head. Which items appear in it or are needed to send it?"] },
      { id: 'redact', stage: 'experiment', type: 'python', title: 'Hide the names', instructions: "Before text is shared, names can be swapped for a label. This is called **redaction**. In Python, `text.replace(\"old\", \"new\")` gives you a new copy of the text with every match changed.\n\nFinish `redact` so that **every** name in the list becomes `[name]`. All the people here are invented.", starterCode: `def redact(text, names):
    # Go through the names. Replace each one with [name].
    return text

note = "Amina lent Tersoo her drum. Tersoo takes the 6:40 bus."
print(redact(note, ["Amina", "Tersoo"]))
`, solution: `def redact(text, names):
    for name in names:
        text = text.replace(name, "[name]")
    return text

note = "Amina lent Tersoo her drum. Tersoo takes the 6:40 bus."
print(redact(note, ["Amina", "Tersoo"]))
`, tests: [
        { kind: 'output', contains: ['[name] lent [name] her drum. [name] takes the 6:40 bus.'], label: 'All three mentions are hidden' }, { kind: 'expression', expression: "redact('Ugo met Bisi', ['Ugo'])", equals: "'[name] met Bisi'", label: 'Only the listed names are changed' }, { kind: 'expression', expression: "redact('No people here', ['Ugo'])", equals: "'No people here'", label: 'Text without names is left alone' },
      ], explanation: "Useful, but look at what is still there: the drum and the 6:40 bus. Your function removed the names and left the clues. It would also miss a nickname or a misspelling, so a person should still read the result.", hints: ["replace gives back a new text. What must you do with it so that it is not lost?", "The return belongs after the loop, not inside it. Why?"] },
      { id: 'notice', stage: 'create', type: 'promptBuilder', instructions: "Every honest service can explain itself in a few lines. Write a short privacy notice for an invented after-school club app, in words a ten-year-old would understand.", fields: [
        { id: 'collect', label: 'What we collect', options: ['a nickname and the days you attend', 'a nickname only'] }, { id: 'why', label: 'Why we need it', options: ['to know how many chairs and snacks to prepare', 'to plan the teams'] }, { id: 'keep', label: 'How long we keep it', options: ['until the end of term', 'for two weeks'] }, { id: 'never', label: 'What we never do', options: ['show it to other companies', 'use it to train AI'] },
      ], template: "We collect {collect}. We need this {why}. We keep it {keep} and then delete it. We never {never}. Ask the club leader if you want to see or remove your details.", checklist: ["Everything collected has a reason beside it", "There is an end date", "A child could understand every sentence"] },
      { id: 'my-habit', stage: 'reflect', type: 'reflection', question: "Without giving any real private details: what kind of information do people share too easily, and what one habit would you recommend to a younger child?", starters: ["People often share…", "I would tell a younger child to…"], minWords: 15 },
      { id: 'settings', stage: 'reflect', type: 'parentDiscussion', question: "Choose one app the family uses. Which permissions does it have, and which could it do without?", tip: "Look at the phone's permission settings together. It is fine if you find nothing to change." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "A researcher deletes the names from a health survey and calls it anonymous. It still lists age, village and job. What is the problem?", options: [
        { id: 'a', text: "There is none, because the names have gone" }, { id: 'b', text: "The remaining details may point to one person" }, { id: 'c', text: "Ages are always wrong" },
      ], answer: 'b', explanation: "‘The 71-year-old midwife in this village’ may be exactly one person. Combined clues can identify as surely as a name.", hints: ["Invent one row of that table. Could a neighbour tell who it is?"] },
      { id: 'q2', type: 'dragDrop', prompt: "A weather app shows the forecast for a town that you type in. Sort each request.", categories: [{ id: 'ok', label: 'Reasonable' }, { id: 'no', label: 'More than it needs' }], items: [
        { id: 'a', text: "The name of a town", category: 'ok' }, { id: 'b', text: "Your date of birth", category: 'no' }, { id: 'c', text: "Access to your photos", category: 'no' }, { id: 'd', text: "Whether you prefer °C or °F", category: 'ok' },
      ], explanation: "The forecast needs a place and a way to display it. Nothing in the weather depends on your birthday or your photos.", hints: ["Would the forecast be any worse without it?"] },
      { id: 'q3', type: 'multipleChoice', question: "You want help rewriting a story about a real quarrel between friends. What is the safest way to use an approved online AI tool?", options: [
        { id: 'a', text: "Change names and identifying details first" }, { id: 'b', text: "Use the real names so that the help is accurate" }, { id: 'c', text: "Type it all, then close the app quickly" }, { id: 'd', text: "Type it all, then ask the AI to forget everything you said" },
      ], answer: 'a', explanation: "What is never typed cannot be stored. Closing the app or asking it to forget does not prove that anything has been deleted.", hints: ["At which moment does the information leave your control?"] },
      { id: 'q4', type: 'trueFalse', statement: "Data minimisation means collecting everything now and deciding later what is useful.", answer: false, explanation: "It means the opposite: decide the purpose first, then collect only what that purpose needs.", hints: ["Think about the word ‘minimum’."] },
    ],
    parentQuestion: "How can somebody be identified from information that does not include their name?",
  },
  // ------------------------------------------------------------------ 89
  {
    number: 89,
    description: "Who made a picture that an AI helped to make? Explore credit, permission and licences in an area where the rules are still being argued over.",
    objectives: ["Explain the difference between giving credit and having permission", "Describe why AI training and AI output raise copyright questions", "Keep an honest record of how a piece of work was made"],
    skills: ['critical-thinking', 'creativity', 'safety'],
    blocks: [
      { id: 'kemi', stage: 'discover', type: 'story', title: 'A pattern on forty shirts', panels: [
        { text: "Kemi spends three weekends drawing a border of weaver birds for a school magazine. She signs the corner." },
        { text: "In March she sees her birds on forty T-shirts at a stall. The signature has been cropped off." },
        { speaker: 'Stallholder', text: "It was on the internet. I even told people a schoolgirl drew it." }, { speaker: 'Kemi', text: "You told them. You did not ask me." },
      ] },
      { id: 'kemi-guess', stage: 'discover', type: 'multipleChoice', question: "What is at the centre of Kemi's complaint?", options: [
        { id: 'a', text: "The shirts were badly printed" }, { id: 'b', text: "Pictures should never be put on the internet at all" }, { id: 'c', text: "Being mentioned is not the same as being asked" },
      ], answer: 'c', explanation: "The stallholder half gave credit and never asked. Credit says who made something. Permission says you may use it. One does not replace the other.", hints: ["Read her last line again. Which two things does she separate?"] },
      { id: 'ip', stage: 'understand', type: 'richText', body: "**Intellectual property** means creations of the mind: songs, drawings, stories, designs, inventions, brand names. **Copyright** is one kind of protection. In general, it gives the maker of an original work a say over copying and selling it.\n\nIt usually protects the *particular work*, not the bare idea. Anybody may write about a clever tortoise. Copying someone's tortoise story line by line is different.\n\nA **licence** is permission with conditions, for example ‘reuse this if you name me’. Details differ between countries, and this lesson is not legal advice." },
      { id: 'license-lab', stage: 'experiment', type: 'simulation', title: 'What is the sensible first step?', instructions: "You are collecting material for a class exhibition that will also sell postcards. For each item choose the best first step: it is **yours to use**, you should **read the licence**, or you should **ask the maker**.", setup: { simulation: 'data-labelling', config: {
        question: "What should you do first?", labels: ['Yours to use', 'Read the licence', 'Ask the maker'], targetAccuracy: 1, items: [
          { text: "A photo you took of a lantern you made", label: 'Yours to use', why: "You made both the lantern and the photo." }, { text: "A drum recording on a site, marked ‘free to reuse if you name the musician’", label: 'Read the licence', why: "Permission has been given with a condition, so find out exactly what the condition is." }, { text: "A classmate's poem that has never been published", label: 'Ask the maker', why: "There is no licence, and the maker sits near you. Ask." }, { text: "A mural pattern by a local artist, for the postcards", label: 'Ask the maker', why: "Seeing it in public is not permission to sell copies of it." }, { text: "A tune you hummed and wrote down yourself", label: 'Yours to use', why: "It is your own work, as long as you did not copy it from a song you know." }, { text: "Code from a project that includes a file called LICENSE", label: 'Read the licence', why: "That file says what you may do and what you must include." },
        ] } }, takeaway: "Three habits cover most situations: make your own, read the conditions, or ask. ‘I found it online’ describes where something was, not whether you may use it.", hints: ["Look for the items that came with written conditions.", "If there is no licence and you did not make it, who can decide?"] },
      { id: 'two-debates', stage: 'experiment', type: 'richText', body: "AI stretches these ideas in two places.\n\n**Going in.** Many models were trained on text, pictures and music gathered from the internet, often without asking the makers. Some people say that learning from public work is like a student visiting galleries. Others say that copying millions of works to build a product should need permission or payment.\n\n**Coming out.** Who owns an AI-made picture: the person who wrote the prompt, the company, or nobody? Many legal systems look for human creativity. Courts and governments are still working on both questions, and answers differ from place to place." },
      { id: 'both-sides', stage: 'experiment', type: 'dragDrop', prompt: "Sort the arguments about training AI on public work. You do not have to agree with them.", categories: [{ id: 'ask', label: 'Makers should be asked or paid' }, { id: 'learn', label: 'Training should be allowed' }], items: [
        { id: 'a', text: "People learn from other people's work without paying each artist", category: 'learn' }, { id: 'b', text: "The model may compete with the very artists it learned from", category: 'ask' }, { id: 'c', text: "Tracing millions of owners could make useful tools impossible to build", category: 'learn' }, { id: 'd', text: "Companies earn money that depends on work they did not make", category: 'ask' }, { id: 'e', text: "Putting work online for people to enjoy is not agreeing to this use", category: 'ask' }, { id: 'f', text: "The model stores learned numbers, not an album of the works", category: 'learn' },
      ], explanation: "There are serious points on both sides. Notice that (f) is not the end of the matter, because models can sometimes reproduce something very close to a training example.", hints: ["Who would be likely to say each one: a painter, or a team building a model?"] },
      { id: 'credits', stage: 'create', type: 'reflection', question: "Write a ‘how this was made’ note for a poster (real or invented) that used an AI tool. Say what you did, what the tool did, and what came from other people and on what terms.", starters: ["I made…", "An AI tool was used to…, and I changed…", "The… came from…, who allows…"], minWords: 30 },
      { id: 'style-copy', stage: 'reflect', type: 'multipleChoice', question: "Deji asks an image tool for ‘a picture exactly in the style of’ a living painter and plans to sell prints. What is the most thoughtful next step?", options: [
        { id: 'a', text: "Sell them quickly, before anyone notices" }, { id: 'b', text: "Develop a look of his own, and say that AI was used" }, { id: 'c', text: "Sign the prints with the painter's name so that she gets credit" }, { id: 'd', text: "Say nothing, because style is never worth discussing" },
      ], answer: 'b', explanation: "How the law treats style varies, and it is often less protected than a particular work. But trading on a living person's look is an ethical question too. Signing her name would be false, and worse than no credit.", hints: ["Which choice would the painter respect?", "Which choices hide something or state something false?"] },
      { id: 'debate', stage: 'reflect', type: 'parentDiscussion', question: "If a song made with AI became a hit, who should be paid? Each of you argue one side for two minutes, then swap." },
    ],
    quiz: [
      { id: 'q1', type: 'trueFalse', statement: "If you write the artist's name under a copied picture, you automatically have the right to use it.", answer: false, explanation: "Credit is honest and often required, but it is not permission. Look for a licence or ask the maker.", hints: ["What did Kemi say to the stallholder?"] },
      { id: 'q2', type: 'multipleChoice', question: "Which of these does copyright usually NOT protect?", options: [
        { id: 'a', text: "The bare idea of a story about a greedy tortoise" }, { id: 'b', text: "The exact words of a published tortoise story" }, { id: 'c', text: "A painting of a tortoise" }, { id: 'd', text: "A recorded song about a tortoise" },
      ], answer: 'a', explanation: "Protection generally covers the particular expression: the words, the painting, the recording. The general idea is open for others to use in their own way.", hints: ["Which one could a hundred writers each do differently?"] },
      { id: 'q3', type: 'multipleChoice', question: "What is the most accurate thing to say about who owns AI-generated pictures?", options: [
        { id: 'a', text: "It is always the person who typed the prompt, in every country" }, { id: 'b', text: "It is always the AI" }, { id: 'c', text: "It varies by country and is still being debated" },
      ], answer: 'c', explanation: "Human creative input matters in many legal systems, but there is no single worldwide answer. Be suspicious of anybody who says ‘always’.", hints: ["Think about the two debates you read about. Have they been settled?"] },
      { id: 'q4', type: 'matching', prompt: "Match each word to what it does.", pairs: [
        { left: 'Credit', right: "Names the person who made the work" }, { left: 'Licence', right: "Gives permission, with conditions" }, { left: 'Copyright', right: "Gives a maker some control over copying" },
      ], explanation: "Copyright is the starting protection, a licence opens part of it to others, and credit tells everybody whose work it is.", hints: ["Which of these would you find in a file that comes with free code?"] },
    ],
    parentQuestion: "What is the difference between giving someone credit and having their permission?",
  },
  // ------------------------------------------------------------------ 90
  {
    number: 90,
    description: "A chatbot tells you how to fill a water tank. An agent starts the pump. Meet the loop that makes the difference, and write a small one.",
    objectives: ["Tell a chatbot, a fixed program and an agent apart", "Describe the agent loop: observe, decide, act, check", "Write a rule-based agent loop in Python with a step limit"],
    skills: ['agents', 'python', 'logic'],
    blocks: [
      { id: 'two-helpers', stage: 'discover', type: 'multipleChoice', question: "Two helpers hear ‘The tank is nearly empty.’ Helper A replies with five tips about saving water. Helper B checks the level, starts the pump, checks again and stops at full. What is the key difference?", options: [
        { id: 'a', text: "B acts towards a goal and checks results" }, { id: 'b', text: "B is more intelligent and understands water better" }, { id: 'c', text: "A uses a computer and B does not" }, { id: 'd', text: "B cares about water" },
      ], answer: 'a', explanation: "A produces words. B changes something in the world, looks at what happened and chooses what to do next. Neither of them cares, and B might even be the simpler program.", hints: ["After each helper has finished, what has changed in the tank?"] },
      { id: 'agent-def', stage: 'understand', type: 'richText', body: "An **AI agent** is a system that is given a goal and chooses its own actions, step by step, using tools it is allowed to use.\n\nAt its centre is a loop:\n\n1. **Observe:** what is the situation now?\n2. **Decide:** which action would bring the goal closer?\n3. **Act:** use a tool.\n4. **Check:** did it work, is the goal reached, or should I stop?\n\nIn many of today's agents, a language model does the deciding: it predicts text that names the next tool to use, and ordinary software then carries that out. In the simplest agents, hand-written rules decide." },
      { id: 'which-is', stage: 'understand', type: 'dragDrop', prompt: "Sort each system. The question is who picks the next step while it runs.", categories: [{ id: 'fixed', label: 'Fixed program' }, { id: 'chat', label: 'Chatbot' }, { id: 'agent', label: 'Agent' }], items: [
        { id: 'a', text: "Rings a bell at 8:00 every school day", category: 'fixed' }, { id: 'b', text: "Answers questions about a poem in a chat window", category: 'chat' }, { id: 'c', text: "Given ‘find a free hall for Saturday’, it checks three calendars, sees a clash, and tries another hall", category: 'agent' }, { id: 'd', text: "Adds up the numbers in a column", category: 'fixed' }, { id: 'e', text: "Rewrites your paragraph when you ask it to", category: 'chat' }, { id: 'f', text: "Reads the soil sensor, waters one bed, reads again, and moves to the next dry bed", category: 'agent' },
      ], explanation: "Fixed programs do the same steps every time. Chatbots reply with text. Agents pick the next action from what they observe. The borders blur: a chatbot that is allowed to use tools begins to act like an agent.", hints: ["Which of these would behave differently if the first attempt did not work?", "Which ones only ever give back text?"] },
      { id: 'agent-words', stage: 'understand', type: 'glossary', terms: [
        { term: 'Agent', meaning: "A system that chooses actions with tools to work towards a goal." }, { term: 'Tool', meaning: "Something an agent may use, such as a search, a calculator or a pump switch." }, { term: 'Step limit', meaning: "The largest number of rounds an agent may run before it must stop." },
      ] },
      { id: 'tank', stage: 'experiment', type: 'python', title: 'The tank agent', instructions: "The tank holds 10 units. Your agent should run the pump while the level is **below 8** and stop otherwise.\n\n1. Finish `decide` so that it returns `\"pump\"` or `\"stop\"`.\n2. Run the loop and read the log. Find the line that stops the agent from running for ever.", starterCode: `def decide(level):
    # Return "pump" when the level is below 8, otherwise "stop"
    return "stop"

level = 1
step_limit = 6

for step in range(step_limit):
    print("Step", step + 1, "- level is", level)   # observe
    action = decide(level)                         # decide
    print("  Action:", action)
    if action == "stop":                           # check
        break
    level = level + 3                              # act: the pump adds 3
print("Finished at level", level)
`, solution: `def decide(level):
    if level < 8:
        return "pump"
    return "stop"

level = 1
step_limit = 6

for step in range(step_limit):
    print("Step", step + 1, "- level is", level)   # observe
    action = decide(level)                         # decide
    print("  Action:", action)
    if action == "stop":                           # check
        break
    level = level + 3                              # act: the pump adds 3
print("Finished at level", level)
`, tests: [
        { kind: 'expression', expression: 'decide(3)', equals: "'pump'", label: 'Pumps when the tank is low' }, { kind: 'expression', expression: 'decide(8)', equals: "'stop'", label: 'Stops at exactly 8' }, { kind: 'output', contains: ['Finished at level 10'], label: 'The agent fills the tank and then stops' },
      ], explanation: "The agent reads the level afresh in every round. That is what separates it from a program that pumps three times and hopes. The `for` loop gives it at most six rounds even if the pump is broken and the level never rises.", hints: ["There are two possible answers, so you need a condition.", "Test your idea on exactly 8. Is 8 below 8?"] },
      { id: 'broken-pump', stage: 'experiment', type: 'multipleChoice', question: "The pump breaks, so the level stays at 1 whatever the agent does. What happens with your code?", options: [
        { id: 'a', text: "It runs for ever" }, { id: 'b', text: "It notices that the pump is broken and calls a plumber" }, { id: 'c', text: "It tries 6 times and stops, with the tank still nearly empty" },
      ], answer: 'c', explanation: "The step limit stops it, but the agent never works out that something is wrong. A better one would compare the level before and after, and alert a person if nothing had changed.", hints: ["Which line decides the greatest number of rounds?", "Does any line in the code compare the old level with the new one?"] },
      { id: 'own-loop', stage: 'create', type: 'reflection', question: "Design an agent loop for a small job, such as keeping a classroom tidy or a hen house warm. Write its goal, then one line each for observe, decide, act, check, and say when it must stop.", starters: ["Goal: …", "Observe: … Decide: …", "Act: … Check: …", "It must stop when…"], minWords: 30 },
      { id: 'acting', stage: 'reflect', type: 'trueFalse', statement: "A mistake by an agent can be more serious than the same mistake by a chatbot.", answer: true, explanation: "Wrong words can be ignored by a careful reader. A wrong action, such as a message sent or money spent, has already happened by the time you read about it. That is why agents need limits.", hints: ["Compare reading bad advice with having it carried out for you."] },
      { id: 'agent-home', stage: 'reflect', type: 'parentDiscussion', question: "If you could hand one small household job to an agent, which would it be? What must it never do without asking?" },
    ],
    quiz: [
      { id: 'q1', type: 'ordering', prompt: "Put one round of the agent loop in order.", items: ["Observe the current situation", "Decide on the next action", "Act by using a tool", "Check the result against the goal"], explanation: "Deciding without observing is guessing, and checking only makes sense after something has been done. The check leads into the next observation.", hints: ["What would a sensible person do before choosing?"] },
      { id: 'q2', type: 'multipleChoice', question: "Which system is the clearest example of an agent?", options: [
        { id: 'a', text: "A chatbot that writes a packing list" }, { id: 'b', text: "A program that opens the classroom blinds at 7:00 each morning" }, { id: 'c', text: "A calculator app" }, { id: 'd', text: "A parcel planner that picks a new route when a road closes" },
      ], answer: 'd', explanation: "It has a goal, picks actions, and changes course when things change. The blinds do act on the world, but always in the same way.", hints: ["Which one could do something different tomorrow because of what it observes?"] },
      { id: 'q3', type: 'trueFalse', statement: "Every agent must contain a language model.", answer: false, explanation: "Your tank agent used one `if`. Language models let agents deal with messy goals written in ordinary words, but the loop can work with simple rules.", hints: ["What did the deciding in your Python agent?"] },
      { id: 'q4', type: 'multipleChoice', question: "What is the main job of a step limit?", options: [
        { id: 'a', text: "To make the agent cleverer" }, { id: 'b', text: "To make sure the agent stops in the end" }, { id: 'c', text: "To hide the agent's mistakes from the person using it" },
      ], answer: 'b', explanation: "If a tool is broken or the goal is impossible, an agent without a limit could go on repeating actions, using up time, money or water.", hints: ["Think of the broken pump."] },
    ],
    parentQuestion: "What can an agent do that a chatbot cannot, and why does that call for more care?",
  },
];
