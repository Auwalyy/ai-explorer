import type { LessonSource } from '../define';

export const lessons: LessonSource[] = [
  // ------------------------------------------------------------------ 76
  {
    number: 76,
    description: "Two loud claims about AI land in a family group chat. Learn to pull a claim apart, see what today's systems really are, and set your own questions for this level.",
    objectives: ["Tell a testable claim from a prediction or a vague boast", "Explain what makes today's AI narrow even when it seems to do many things", "Write a sharp question about AI that you want answered"],
    skills: ['ai-literacy', 'critical-thinking'],
    blocks: [
      { id: 'group-chat', stage: 'discover', type: 'story', title: 'Two posts before breakfast', panels: [
        { text: "Zainab wakes to two forwarded posts in the family group chat. They arrived four minutes apart." },
        { speaker: 'Post from Uncle Bitrus', text: "AI will do every job within two years. Stop paying school fees." },
        { speaker: 'Post from Aunty Ronke', text: "AI is only a big calculator. There is nothing new about it. Ignore the noise." },
        { speaker: 'Zainab', text: "They cannot both be right. Could they both be wrong?" },
      ] },
      { id: 'first-guess', stage: 'discover', type: 'multipleChoice', question: "What should Zainab notice first about the two posts?", options: [
        { id: 'a', text: "The first is right, because the newest predictions use the newest facts" },
        { id: 'b', text: "The second is right, because AI runs on computers and computers calculate" },
        { id: 'c', text: "Both sound certain, but neither gives evidence that anyone could check" },
        { id: 'd', text: "Neither matters, because nobody can know anything about AI" },
      ], answer: 'c', explanation: "Each post is delivered with total confidence and no evidence. Aunty Ronke has part of a point: AI does run on arithmetic. But ‘only’ hides the interesting part, which is that the arithmetic was tuned by examples instead of being written out by a person.", hints: ["Set aside whether you agree. What is missing from both posts?", "Look at how sure each writer sounds, then look for the reason they give."] },
      { id: 'what-is-new', stage: 'understand', type: 'richText', body: "Here is a calmer picture.\n\nA traditional program follows rules a person wrote. A **machine learning model** gets its behaviour from examples. That has been possible for decades. What changed is scale: far more examples, far faster computers, and model designs that make good use of both.\n\nThe result is systems that can write a paragraph, describe a photo or suggest code. They look as if they can do anything. Look closer and you find a system trained to do one kind of thing, such as continuing text, that turns out to be useful for many jobs." },
      { id: 'narrow', stage: 'understand', type: 'trueFalse', statement: "If one chatbot can write a poem, a recipe and a letter, it must understand poetry, cooking and friendship the way a person does.", answer: false, explanation: "All three are text, and producing likely text is what the model was trained to do. It has never tasted soup or missed a friend. Doing several text jobs well shows a flexible skill, not human understanding.", hints: ["What do a poem, a recipe and a letter have in common, from the computer's side?"] },
      { id: 'jagged', stage: 'understand', type: 'richText', body: "One more surprise: AI ability is **uneven**. A system may explain photosynthesis clearly and then miscount the letters in a word. For people, being good at a hard task usually means the easy ones are safe. For AI, that guess can fail.\n\nSo experts avoid asking ‘Is AI clever?’ They ask smaller questions: *Which task? Tested on what? How often is it wrong, and who is hurt when it is?*\n\nYou will use those four questions all through this level, while you look inside neural networks, language models and agents, and then design a solution of your own." },
      { id: 'claim-lab', stage: 'experiment', type: 'simulation', title: 'The claim lab', instructions: "Sort each statement. **Testable now** means you could run a fair check today. **Prediction** means it is about the future, so nobody can check it yet. **Too vague** means you cannot tell what would count as right or wrong.", setup: { simulation: 'data-labelling', config: {
        question: "What kind of claim is this?", labels: ['Testable now', 'Prediction', 'Too vague'], targetAccuracy: 0.85, items: [
          { text: "This app named 45 out of 50 cassava leaf photos correctly.", label: 'Testable now', why: "It gives a task and a score, so somebody else could repeat the test." },
          { text: "Our software is truly intelligent.", label: 'Too vague', why: "Nobody has said what ‘truly intelligent’ would look like, so no result could prove it wrong." },
          { text: "By the time you are thirty, most farms will use AI.", label: 'Prediction', why: "It may come true or not. Nobody can check it today." },
          { text: "This translator makes more mistakes with Hausa proverbs than with plain Hausa sentences.", label: 'Testable now', why: "Give it both kinds of sentence, count the mistakes and compare." },
          { text: "AI changes everything.", label: 'Too vague', why: "‘Everything’ and ‘changes’ could mean almost anything." },
          { text: "In ten years, nobody will learn to write by hand.", label: 'Prediction', why: "It is about ten years from now, however sure it sounds." },
          { text: "The chatbot gives a different answer when the same question is asked twice.", label: 'Testable now', why: "Ask twice and look." },
        ] } }, takeaway: "A testable claim names a task and a result. When you meet a vague one, you can often repair it by asking: compared with what, measured how?", hints: ["Look for time words first. Is the sentence about today or about later?", "For each remaining one, try to describe the test you would run. If you cannot, ask yourself why."] },
      { id: 'repair', stage: 'create', type: 'promptBuilder', instructions: "Turn a vague boast into a claim that could be tested. Pick from the lists or write your own words, then read the finished sentence aloud. Would a stranger know exactly what to check?", fields: [
        { id: 'system', label: 'The system', options: ['a leaf-photo app', 'a voice typing tool', 'a homework chatbot'] },
        { id: 'task', label: 'One small task', options: ['name the disease in a leaf photo', 'write down a sentence spoken in Pidgin', 'solve a Primary 6 fraction question'] },
        { id: 'trials', label: 'Number of trials', options: ['20', '50', '200'] },
        { id: 'score', label: 'What counts as good enough', options: ['at least 9 in every 10 correct', 'as many correct as a trained person', 'no dangerous mistakes at all'] },
      ], template: "We will ask {system} to {task}, {trials} times, using examples it has never seen. We will call it good enough if it scores: {score}.", checklist: ["The task is small enough to judge right or wrong", "The number of trials is stated", "Somebody who dislikes the system would accept the test as fair"] },
      { id: 'my-question', stage: 'reflect', type: 'reflection', question: "What is one thing about how AI works, or how people use it, that you want to be able to explain by the end of this level? Why that one?", starters: ["I have always wondered how…", "People around me say AI…, and I want to find out whether…"], minWords: 15 },
      { id: 'family', stage: 'reflect', type: 'parentDiscussion', question: "Find a strong claim one of you has heard about AI. Together, turn it into something you could test.", tip: "Resist deciding who is right. The aim is a fair test that both of you would accept." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "A poster says a tutoring app is ‘the smartest teacher in Africa’. Which reply gets closest to something testable?", options: [
        { id: 'a', text: "On which questions, compared with whom, and how was it marked?" }, { id: 'b', text: "How many people have downloaded it, and how many gave it five stars?" }, { id: 'c', text: "Does it have a friendly voice?" },
      ], answer: 'a', explanation: "It asks for the task, the comparison and the measurement. Many downloads show that an app is popular, not that it teaches well.", hints: ["Which reply would lead to a score sheet?"] },
      { id: 'q2', type: 'trueFalse', statement: "If a model handles a difficult task well, you can safely assume it will handle easier tasks well.", answer: false, explanation: "AI ability is uneven. A model can do something people find hard and fail at something people find easy, so each task needs its own check.", hints: ["Think about the word that was used to describe AI ability."] },
      { id: 'q3', type: 'matching', prompt: "Match each statement to the best description.", pairs: [
        { left: "It transcribed 88 of 100 recordings correctly", right: 'A result that can be repeated' }, { left: "Within five years it will replace radio", right: 'A guess about the future' }, { left: "It is next-level technology", right: 'Praise with no clear meaning' },
      ], explanation: "Numbers with a task can be repeated, time words point to predictions, and pure praise cannot be right or wrong.", hints: ["Start with the one that mentions years."] },
      { id: 'q4', type: 'multipleChoice', question: "What is the main reason recent AI systems can do more than earlier ones?", options: [
        { id: 'a', text: "Programmers wrote a rule for each new skill" }, { id: 'b', text: "Computers began to have wishes of their own" }, { id: 'c', text: "They look up a stored answer for every question" }, { id: 'd', text: "More examples, faster computers and better model designs" },
      ], answer: 'd', explanation: "Learning from examples is an old idea. Scale and better designs made it far more useful. Nobody could write a separate rule for each thing these systems do.", hints: ["The basic idea is decades old. What grew?"] },
    ],
    parentQuestion: "How would you turn ‘AI is very clever’ into a claim that somebody could actually test?",
  },
  // ------------------------------------------------------------------ 77
  {
    number: 77,
    description: "Open up a model and there is no tiny person inside, just a recipe for arithmetic and a set of numbers. Set those numbers yourself, by hand and in Python.",
    objectives: ["Describe a model as a fixed calculation plus adjustable numbers called parameters", "Use Python to build a small model with weights and a bias", "Explain why seeing a model's numbers is not the same as understanding it"],
    skills: ['ai-literacy', 'python', 'data'],
    blocks: [
      { id: 'danfo-question', stage: 'discover', type: 'multipleChoice', question: "Chinedu's sister always guesses danfo journey times well. Her secret: ‘5 minutes to get going, 3 for each stop, and 10 extra if it is raining.’ How long does she expect a 6-stop trip in the rain to take?", options: [
        { id: 'a', text: '18 minutes' }, { id: 'b', text: '33 minutes' }, { id: 'c', text: '28 minutes' }, { id: 'd', text: '60 minutes' },
      ], answer: 'b', explanation: "6 stops at 3 minutes is 18, plus 10 for rain, plus 5 to get going: 33. If you got 28, you left out the starting 5 minutes. You have just run a model in your head.", hints: ["There are three parts to add up. Did you use all of them?", "Deal with the stops first, then ask what else is always there or sometimes there."] },
      { id: 'two-parts', stage: 'understand', type: 'richText', body: "Her secret has two parts, and so does nearly every AI model you will meet.\n\n- **The shape of the calculation:** multiply the stops by something, multiply the rain by something, add them, add a starting amount.\n- **The numbers inside it:** 3, 10 and 5.\n\nThe numbers are called **parameters**. A number that multiplies an input is a **weight**: it says how much that input counts. A number added regardless of the input is a **bias**.\n\nKeep the shape and change the numbers, and you have a different model. In a quiet town the weights might be 2, 4 and 3." },
      { id: 'words', stage: 'understand', type: 'glossary', terms: [
        { term: 'Parameter', meaning: "A number stored inside a model that affects its output. Training sets it." }, { term: 'Weight', meaning: "A parameter that multiplies an input, making it count for more or less." }, { term: 'Bias (in a model)', meaning: "A parameter added to the total whatever the inputs are. This is a maths word here; unfair bias is a different idea with the same name." },
      ] },
      { id: 'one-knob', stage: 'experiment', type: 'simulation', title: 'A model with one parameter', instructions: "This tiny model sorts mangoes using a single number: the dividing line. Slide it until at least 7 of the 8 mangoes are sorted correctly. **One mango will not cooperate.** See if you can work out why.", setup: { simulation: 'classification', config: {
        feature: 'Softness when pressed', lowLabel: 'Not ripe', highLabel: 'Ripe', min: 0, max: 10, unit: '', targetAccuracy: 0.87, items: [
          { name: 'Mango A', value: 1, label: 'low' }, { name: 'Mango B', value: 2.5, label: 'low' }, { name: 'Mango C', value: 3.5, label: 'low' }, { name: 'Mango D', value: 4.2, label: 'low' },
          { name: 'Mango E', value: 6, label: 'high' }, { name: 'Mango F', value: 7, label: 'high' }, { name: 'Mango G (bruised, unripe)', value: 8, label: 'low' }, { name: 'Mango H', value: 9, label: 'high' },
        ] } }, takeaway: "Your line is the model's only parameter. No position is right for the bruised mango, because softness alone cannot tell a bruise from ripeness. Better numbers cannot rescue a model that is missing the information it needs.", hints: ["Look at where the ripe mangoes begin.", "Do not chase the bruised mango. What happens to the others when you do?"] },
      { id: 'code-model', stage: 'experiment', type: 'python', title: 'The journey model in Python', instructions: "Turn the danfo rule into a function. The three parameters are already set at the top. Finish `predict` so that it uses **both inputs and all three parameters**. `rain` is 1 when it is raining and 0 when it is dry.", starterCode: `w_stops = 3
w_rain = 10
bias = 5

def predict(stops, rain):
    # Right now the model ignores its inputs.
    return bias

print("4 stops, dry:", predict(4, 0))
print("4 stops, rain:", predict(4, 1))
`, solution: `w_stops = 3
w_rain = 10
bias = 5

def predict(stops, rain):
    return w_stops * stops + w_rain * rain + bias

print("4 stops, dry:", predict(4, 0))
print("4 stops, rain:", predict(4, 1))
`, tests: [
        { kind: 'expression', expression: 'predict(4, 0)', equals: '17', label: 'A dry 4-stop trip takes 17 minutes' }, { kind: 'expression', expression: 'predict(4, 1)', equals: '27', label: 'Rain adds 10 minutes to the same trip' }, { kind: 'expression', expression: 'predict(0, 0)', equals: '5', label: 'With no stops and no rain, only the bias is left' }, { kind: 'source', pattern: 'w_stops\\s*\\*|\\*\\s*w_stops', label: 'The function uses the named weights' },
      ], explanation: "Using 0 and 1 for a yes/no input is a neat trick: multiplying by 0 switches the rain weight off, so no `if` is needed. Real models do this constantly.", hints: ["What does each weight get multiplied by?", "What is w_rain multiplied by 0? Does that match a dry day?"] },
      { id: 'black-box', stage: 'create', type: 'richText', body: "You can read this model at a glance. Now picture a language model with **billions** of parameters. Nothing in the file is secret from the computer; you could print every number. But a line such as `0.0137` does not come with a label saying what it is for.\n\nSo people call large models *black boxes*. The box is not locked. It is just that seeing the parts does not tell you why they gave this answer. Researchers are working on ways to explain them, and progress is real but partial." },
      { id: 'own-model', stage: 'create', type: 'reflection', question: "Design a small model on paper: choose something to predict (how long homework takes, how much garri to soak…). Name two inputs, give each a weight, add a bias, and work out one example.", starters: ["My model predicts…", "Input 1 is… and its weight is… because…", "For example, if…, the model says…"], minWords: 25 },
      { id: 'missing-input', stage: 'reflect', type: 'trueFalse', statement: "If the danfo model is wrong every Friday evening because of heavy traffic, adjusting its three numbers is enough to fix it properly.", answer: false, explanation: "The model has no input that tells it the day or the traffic. Raising the bias would help on Fridays and spoil every other day. It needs new information, like the bruised mango did.", hints: ["Can this model tell a Friday from a Tuesday?"] },
      { id: 'home', stage: 'reflect', type: 'parentDiscussion', question: "What do you estimate without a calculator, such as a taxi fare or how much rice to cook? What inputs do you use, and which one has the biggest ‘weight’?", tip: "Experienced people often find their own rule hard to put into words. That is worth talking about too." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "A model predicts exam readiness as: 2 × hours revised + 5 × practice papers + 10. Which part is the bias?", options: [
        { id: 'a', text: '2' }, { id: 'b', text: '5' }, { id: 'c', text: '10' }, { id: 'd', text: 'Hours revised' },
      ], answer: 'c', explanation: "The bias is added whatever the inputs are. 2 and 5 are weights because they multiply an input, and hours revised is an input.", hints: ["Which number would still be there for somebody who did nothing?"] },
      { id: 'q2', type: 'dragDrop', prompt: "In a model that predicts the price of a bag of tomatoes, sort each item.", categories: [{ id: 'input', label: 'Input (changes with every case)' }, { id: 'param', label: 'Parameter (stored in the model)' }], items: [
        { id: 'i1', text: "The month the tomatoes are sold", category: 'input' }, { id: 'i2', text: "The number that multiplies the weight of the bag", category: 'param' }, { id: 'i3', text: "How heavy this bag is", category: 'input' }, { id: 'i4', text: "The fixed amount added to every price", category: 'param' },
      ], explanation: "Inputs describe the bag in front of you. Parameters stay the same from bag to bag until the model is trained again.", hints: ["Ask of each: would it be different for the next bag?"] },
      { id: 'q3', type: 'trueFalse', statement: "Two models can use exactly the same calculation and still give different answers to the same question.", answer: true, explanation: "The shape is only half of a model. With different weights and biases, the same shape gives different results.", hints: ["Compare the danfo model for a big city with the one for a quiet town."] },
      { id: 'q4', type: 'multipleChoice', question: "Why do people call very large models ‘black boxes’, even when the file is open for anyone to read?", options: [
        { id: 'a', text: "What each number contributes is hard to interpret" }, { id: 'b', text: "The model hides some of its numbers from its makers" }, { id: 'c', text: "The computers they run on are painted black" }, { id: 'd', text: "They do not follow any calculation" },
      ], answer: 'a', explanation: "The model is a calculation, and its numbers can be read. The hard part is linking billions of numbers to a reason a person can follow.", hints: ["The difficulty is about understanding, not permission."] },
    ],
    parentQuestion: "What are the two parts of an AI model, and which part does training change?",
  },
  // ------------------------------------------------------------------ 78
  {
    number: 78,
    description: "A neural network is built from one simple part, repeated. Tune an artificial neuron by hand until it makes the decision you want, then write one in Python.",
    objectives: ["Follow the three steps inside an artificial neuron: weigh, add, activate", "Choose weights, including a negative one, to get a chosen behaviour", "Describe how layers of neurons pass numbers forward"],
    skills: ['ai-literacy', 'logic', 'python'],
    blocks: [
      { id: 'lamps', stage: 'discover', type: 'image', src: 'art:neural-lamps', alt: 'Rows of lamps joined by lines, with some lamps glowing and others dark', caption: "Each lamp lights up only if enough light reaches it from the row before." },
      { id: 'umbrella-tale', stage: 'discover', type: 'story', title: "Mama Efe's one question", panels: [
        { text: "Every morning Mama Efe decides whether her son carries the big umbrella. She looks at the sky. She listens to the radio forecast." },
        { speaker: 'Efe', text: "The sky is dark, so I take it?" },
        { speaker: 'Mama Efe', text: "Dark sky alone, no. The radio alone, no. That radio man has embarrassed me before. When both agree, carry it." },
        { text: "Two signals come in. One decision goes out. Before you read on: how could you make a sum that behaves like Mama Efe?" },
      ] },
      { id: 'inside', stage: 'understand', type: 'richText', body: "An **artificial neuron** does what you did with the danfo model, plus one more step.\n\n1. **Weigh:** multiply each input by its weight.\n2. **Add:** sum the results and add the bias.\n3. **Activate:** pass the total through an *activation function*, which decides what signal goes out.\n\nThe simplest activation is a step: if the total is above 0, send 1 (the neuron ‘fires’), otherwise send 0. A negative bias makes a neuron hard to convince. A **negative weight** lets an input argue *against* firing." },
      { id: 'quick-sum', stage: 'understand', type: 'multipleChoice', question: "A neuron has weights 2 and 2 and a bias of -3. Only its first input is on (1); the second is off (0). What happens?", options: [
        { id: 'a', text: "The total is 4, so it fires" }, { id: 'b', text: "The total is 1, so it fires" }, { id: 'c', text: "There is no total, because one input is off" }, { id: 'd', text: "The total is -1, so it stays quiet" },
      ], answer: 'd', explanation: "2×1 + 2×0 − 3 = −1, which is not above 0. An input that is off still takes part in the sum; it just adds nothing.", hints: ["Work out each weight times its input, then remember the bias."] },
      { id: 'layers', stage: 'understand', type: 'richText', body: "One neuron makes a small decision. A **neural network** arranges many in **layers**. The first layer receives the input numbers. Its outputs become the inputs of the next layer, and so on until the last layer gives the answer.\n\nTwo honest notes. Real networks usually use smoother activations than a plain on/off step. One popular choice, called ReLU, passes positive totals through unchanged and turns negative ones into 0.\n\nAnd the name is borrowed from biology, but living brain cells are far more complicated. ‘Inspired by’ is fair. ‘A digital brain’ is not." },
      { id: 'tune-both', stage: 'experiment', type: 'simulation', title: "Build Mama Efe's neuron", instructions: "Choose two weights and a bias so that the neuron fires **only when both signals are on**. Change one number at a time and watch which of the four cases flips.", setup: { simulation: 'neural-network', config: {
        inputs: ['The sky is dark', 'The radio says rain'], output: 'Carry the umbrella', rows: [{ a: 0, b: 0, fires: false }, { a: 0, b: 1, fires: false }, { a: 1, b: 0, fires: false }, { a: 1, b: 1, fires: true }],
      } }, takeaway: "Neither weight is strong enough to beat the bias alone, but together they are. Several different settings work. Training does not hunt for one magic answer; it looks for numbers that do the job.", hints: ["The bias has to resist each signal when it is alone.", "If one signal alone makes it fire, is the bias too weak or the weight too strong?"] },
      { id: 'tune-against', stage: 'experiment', type: 'simulation', title: 'A signal that argues back', instructions: "A phone should switch to battery saver when the battery is low, **unless** it is charging. Being on the charger must be able to cancel a low battery.", setup: { simulation: 'neural-network', config: {
        inputs: ['The battery is low', 'The phone is charging'], output: 'Turn on battery saver', rows: [{ a: 0, b: 0, fires: false }, { a: 0, b: 1, fires: false }, { a: 1, b: 0, fires: true }, { a: 1, b: 1, fires: false }],
      } }, takeaway: "A negative weight turns an input into evidence against. Real networks are full of them: whiskers may count for ‘cat’ while a steering wheel counts against it.", hints: ["Should the second input push the total up or pull it down?", "Get the ‘battery low, not charging’ case working first."] },
      { id: 'neuron-code', stage: 'create', type: 'python', title: 'One neuron, any number of inputs', instructions: "Your simulated neuron had two inputs. Write one that copes with **any** number. `inputs` and `weights` are lists of the same length.\n\n- Start `total` at the bias.\n- Loop over the positions, adding each input times its weight.\n- Return 1 if the total is above 0, otherwise 0.", starterCode: `def neuron(inputs, weights, bias):
    total = bias
    for i in range(len(inputs)):
        pass  # add this input times its weight
    return 0  # change this so the neuron can fire

# Umbrella: sky dark, radio says rain, but Efe is only walking next door
print(neuron([1, 1, 1], [2, 2, -3], -1))
`, solution: `def neuron(inputs, weights, bias):
    total = bias
    for i in range(len(inputs)):
        total = total + inputs[i] * weights[i]
    if total > 0:
        return 1
    return 0

# Umbrella: sky dark, radio says rain, but Efe is only walking next door
print(neuron([1, 1, 1], [2, 2, -3], -1))
`, tests: [
        { kind: 'expression', expression: 'neuron([1, 1], [2, 2], -3)', equals: '1', label: 'Fires when both signals are on' }, { kind: 'expression', expression: 'neuron([1, 0], [2, 2], -3)', equals: '0', label: 'Stays quiet for one signal' }, { kind: 'expression', expression: 'neuron([1, 1, 1, 1], [1, 1, 1, -5], 1)', equals: '0', label: 'Handles four inputs, one with a negative weight' }, { kind: 'expression', expression: 'neuron([1], [2], -2)', equals: '0', label: 'A total of exactly 0 does not fire' },
      ], explanation: "Weigh, add, activate: that loop is the core of a neural network. Large networks run it for huge numbers of neurons, using chips that do many multiplications at once.", hints: ["inputs[i] and weights[i] belong together.", "Read the rule for firing again. What should happen when the total is exactly 0?"] },
      { id: 'own-neuron', stage: 'reflect', type: 'reflection', question: "Describe a decision you make that weighs several signals. Which signal has a strong weight? Which one has a negative weight?", starters: ["I decide whether to…", "The strongest signal is…", "…counts against it because…"], minWords: 15 },
      { id: 'talk-lamps', stage: 'reflect', type: 'parentDiscussion', question: "Pick a family decision, such as whether to travel this weekend. What are the inputs, and does anyone in the family give them different weights?" },
    ],
    quiz: [
      { id: 'q1', type: 'ordering', prompt: "Put the work of one artificial neuron in order.", items: ["Receive the input numbers", "Multiply each input by its weight", "Add the results together with the bias", "Pass the total through the activation function", "Send the output to the next layer"], explanation: "Weigh, add, activate, with receiving before and sending after. The activation needs the finished total, so it cannot come earlier.", hints: ["The activation function needs something to act on. What?"] },
      { id: 'q2', type: 'multipleChoice', question: "A neuron decides whether to water a garden. Its inputs are ‘the soil is dry’ and ‘rain is expected’. Which weights make sense?", options: [
        { id: 'a', text: "Both positive" }, { id: 'b', text: "Positive for dry soil, negative for expected rain" }, { id: 'c', text: "Negative for dry soil, positive for expected rain" }, { id: 'd', text: "Both zero" },
      ], answer: 'b', explanation: "Dry soil is a reason to water; expected rain is a reason not to. With both positive, a rain forecast would make the neuron keener to water.", hints: ["For each input, ask: is this a reason for or against watering?"] },
      { id: 'q3', type: 'trueFalse', statement: "Because it is called a neural network, it works the same way as a human brain.", answer: false, explanation: "The idea was loosely inspired by brain cells. Artificial neurons are short sums, and networks learn in ways quite unlike a growing child.", hints: ["Compare ‘inspired by’ with ‘the same as’."] },
      { id: 'q4', type: 'multipleChoice', question: "A neuron with two positive weights fires in all four cases, even when both inputs are 0. Which single change is most likely to help?", options: [
        { id: 'a', text: "Lower the bias" }, { id: 'b', text: "Raise the first weight" }, { id: 'c', text: "Raise both weights" },
      ], answer: 'a', explanation: "With both inputs at 0 the weights add nothing, so only the bias can be causing the firing. No weight change will affect that case.", hints: ["When both inputs are 0, what is left in the total?"] },
    ],
    parentQuestion: "What does a negative weight do inside an artificial neuron? Can you give an everyday example?",
  },
  // ------------------------------------------------------------------ 79
  {
    number: 79,
    description: "Nobody types in a big model's weights. Follow the loop that finds them: guess, measure the error, nudge, repeat. Then make the loop fail on purpose.",
    objectives: ["Explain loss as a measure of how wrong a model is", "Write a training loop in Python that improves one weight", "Predict what goes wrong when the learning steps are too large"],
    skills: ['data', 'python', 'ai-literacy'],
    blocks: [
      { id: 'radio-dial', stage: 'discover', type: 'story', title: 'Finding the station', panels: [
        { text: "Grandpa Danjuma's radio has a dial and no screen. Hadiza wants the football commentary. All she hears is hiss." },
        { text: "She turns the dial a little to the right. More hiss. She goes left. Less hiss. Left again. A voice. A bit more, and the hiss comes back, so she eases right." },
        { speaker: 'Grandpa Danjuma', text: "You did not know where the station was." },
        { speaker: 'Hadiza', text: "No. But I always knew if I was getting warmer." },
      ] },
      { id: 'dial-guess', stage: 'discover', type: 'multipleChoice', question: "What made it possible for Hadiza to find the station without knowing its number?", options: [
        { id: 'a', text: "The sound told her, after each turn, whether things had improved" }, { id: 'b', text: "She tried every position in turn, from one end to the other" }, { id: 'c', text: "The radio remembered where the station was" },
      ], answer: 'a', explanation: "The hiss was feedback. She did not need the answer in advance, only a signal that said better or worse. Training a model depends on the same kind of signal.", hints: ["What changed each time she moved the dial?"] },
      { id: 'loss', stage: 'understand', type: 'richText', body: "In machine learning, the hiss has a name: **loss**. It is a single number that says how wrong the model's answers are on the training examples. Perfect answers give a loss of 0. Terrible answers give a large one.\n\nA common recipe: for each example, take the difference between the model's guess and the true answer, and square it. Squaring means that too high and too low both count as wrong, and big mistakes count for much more than small ones.\n\nTraining has one aim: **make the loss smaller**." },
      { id: 'steps', stage: 'understand', type: 'ordering', prompt: "A model is about to learn from one small batch of examples. Put one round of training in order.", items: ["Take a batch of examples with known answers", "Let the model make its guesses", "Compare the guesses with the answers to get the loss", "Work out which direction each weight should move", "Nudge every weight a small amount"], explanation: "You cannot measure error before there is a guess, and you cannot choose a direction before you have measured the error. After the nudge, the loop begins again with another batch.", hints: ["What must exist before you can compare anything?", "The weights change only once in a round. When is there enough information to do that?"] },
      { id: 'downhill', stage: 'understand', type: 'richText', body: "How does the computer know which way to nudge? For each weight it calculates a slope: ‘if this weight goes up a little, does the loss rise or fall, and how steeply?’ Then it moves the weight the way that lowers the loss. This is called **gradient descent**, like walking downhill in fog by feeling the slope under your feet.\n\nThe size of each step is the **learning rate**. Too small, and learning crawls. Too large, and you leap over the valley and land higher on the other side.\n\nHadiza had one dial. A large model has billions, all nudged together." },
      { id: 'loss-loop', stage: 'experiment', type: 'python', title: 'Watch a weight being learned', instructions: "One stick of suya costs 2 (in hundreds of naira), but the program does not know that. It only has examples. Its model is `guess = w * sticks`, and `w` starts at 0.\n\nThe loop measures the error but never learns. Add **one line** where the comment is: take `rate * error * sticks[i]` away from `w`. Then read the printed losses.", starterCode: `sticks = [1, 2, 3]
price = [2, 4, 6]
w = 0
rate = 0.05

for round_number in range(20):
    loss = 0
    for i in range(len(sticks)):
        guess = w * sticks[i]
        error = guess - price[i]
        loss = loss + error * error
        # nudge w here
    print("Round", round_number + 1, "loss", round(loss, 3), "w", round(w, 3))
`, solution: `sticks = [1, 2, 3]
price = [2, 4, 6]
w = 0
rate = 0.05

for round_number in range(20):
    loss = 0
    for i in range(len(sticks)):
        guess = w * sticks[i]
        error = guess - price[i]
        loss = loss + error * error
        w = w - rate * error * sticks[i]
    print("Round", round_number + 1, "loss", round(loss, 3), "w", round(w, 3))
`, tests: [
        { kind: 'expression', expression: 'round(w, 2)', equals: '2.0', label: 'The weight has settled at 2' }, { kind: 'expression', expression: 'loss < 0.001', equals: 'True', label: 'The final loss is close to zero' }, { kind: 'expression', expression: 'price', equals: '[2, 4, 6]', label: 'The examples have not been changed' },
      ], explanation: "Nobody told the program the price of one stick. When a guess is too low, the error is negative, and taking away a negative number pushes w up. When it is too high, w comes down. The loss shrinks quickly at first and then slowly, because small errors cause small nudges.", hints: ["The new line belongs inside the inner loop, at the same indent as the line above the comment.", "The new value of w should be the old value with something taken away."] },
      { id: 'break-it', stage: 'create', type: 'python', title: 'Now make it fail', instructions: "Good engineers know how their tools break. This is the finished learner. **Change only the learning rate** so that training goes badly wrong: after 10 rounds, `w` should be more than 10 away from the right answer. Try a few values and watch what the numbers do.", starterCode: `rate = 0.05

sticks = [1, 2, 3]
price = [2, 4, 6]
w = 0
for round_number in range(10):
    for i in range(len(sticks)):
        error = w * sticks[i] - price[i]
        w = w - rate * error * sticks[i]
    print("Round", round_number + 1, "w =", round(w, 2))
`, solution: `rate = 0.5

sticks = [1, 2, 3]
price = [2, 4, 6]
w = 0
for round_number in range(10):
    for i in range(len(sticks)):
        error = w * sticks[i] - price[i]
        w = w - rate * error * sticks[i]
    print("Round", round_number + 1, "w =", round(w, 2))
`, tests: [
        { kind: 'expression', expression: 'abs(w - 2) > 10', equals: 'True', label: 'Training has gone badly wrong' }, { kind: 'expression', expression: 'rate > 0', equals: 'True', label: 'The learning rate is still a positive number' }, { kind: 'source', pattern: 'w = w - rate \\* error \\* sticks\\[i\\]', label: 'The learning line is unchanged' },
      ], explanation: "Each nudge overshoots so far that the next error is bigger than the last one, which makes the next nudge bigger still. The data was perfect and the code was correct. One badly chosen setting ruined it.", hints: ["You want steps so big that they jump past the answer.", "Is a rate of 0.3 bad enough? Look at whether w is running away or still settling.", "A rate of exactly 1 lands on the answer by luck, because these numbers are so tidy. Explore other values."] },
      { id: 'memorise', stage: 'reflect', type: 'trueFalse', statement: "If the training loss reaches zero, the model is guaranteed to do well on new examples.", answer: false, explanation: "The loss here is measured on examples the model has practised. It may have fitted their quirks. Only fresh test examples show whether it learned something general. The name for the problem is overfitting.", hints: ["Think of a pupil who has memorised last year's answers."] },
      { id: 'warmer', stage: 'reflect', type: 'reflection', question: "Think of something you got better at by trying, checking and adjusting. What was your ‘loss’, the signal that told you how far off you were?", starters: ["I was learning to…", "I could tell I was wrong because…"], minWords: 15 },
      { id: 'feedback-talk', stage: 'reflect', type: 'parentDiscussion', question: "Which helps you learn more: being told ‘wrong’, or being told ‘a bit too high’? How is that like loss and direction in training?" },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "During training the printed losses are 40, 95, 310, 1200. What is the most likely cause?", options: [
        { id: 'a', text: "The model has finished learning" }, { id: 'b', text: "The model needs more rounds" }, { id: 'c', text: "The learning rate is too large" }, { id: 'd', text: "The examples are too easy" },
      ], answer: 'c', explanation: "Loss that grows faster and faster is the sign of steps that overshoot. More rounds would only take it further away.", hints: ["Is the model getting warmer or colder?"] },
      { id: 'q2', type: 'matching', prompt: "Match each training word to its meaning.", pairs: [
        { left: 'Loss', right: "One number for how wrong the guesses are" }, { left: 'Learning rate', right: "How big each nudge is" }, { left: 'Gradient descent', right: "Moving weights in the direction that lowers the error" }, { left: 'Weight', right: "A number in the model that gets adjusted" },
      ], explanation: "Loss measures, gradient descent picks the direction, the learning rate sets the step, and the weights are what move.", hints: ["Which word measures, and which ones describe movement?"] },
      { id: 'q3', type: 'trueFalse', statement: "In the training loop, a person decides the final value of every weight.", answer: false, explanation: "People choose the examples, the model's shape and settings such as the learning rate. The loop finds the weights.", hints: ["Who set w to 2 in your program?"] },
      { id: 'q4', type: 'multipleChoice', question: "Two guesses miss the true answer by 1 and by 10. If each error is squared, how do they compare in the loss?", options: [
        { id: 'a', text: "They count the same, because both are wrong" }, { id: 'b', text: "The second counts 100 times as much" }, { id: 'c', text: "The second counts 10 times as much" },
      ], answer: 'b', explanation: "1 squared is 1 and 10 squared is 100. Squaring makes training pay special attention to large mistakes.", hints: ["Work out both squares before you compare."] },
    ],
    parentQuestion: "How can a computer find the right number when nobody has told it the answer to the question ‘what should the weight be’?",
  },
  // ------------------------------------------------------------------ 80
  {
    number: 80,
    description: "A stair light with two switches defeats any single neuron. Add one more layer and the problem falls. That is the idea behind the word ‘deep’.",
    objectives: ["Show that some problems need more than one layer of neurons", "Explain what ‘deep’ means in deep learning, and what it does not mean", "Combine three neurons in Python to solve a problem that one cannot"],
    skills: ['ai-literacy', 'logic', 'python'],
    durationMinutes: 25,
    blocks: [
      { id: 'stairs', stage: 'discover', type: 'richText', body: "Look at a staircase with a light switch at the bottom and another at the top. In many houses, flipping **either** switch changes the light.\n\nSay the light is on when *exactly one* switch is up. Both down: dark. Both up: dark." },
      { id: 'stairs-guess', stage: 'discover', type: 'multipleChoice', question: "You want one neuron to decide if the stair light is on. Each ‘switch is up’ signal alone must make it fire. What goes wrong?", options: [
        { id: 'a', text: "Nothing goes wrong, as long as both weights are positive numbers" }, { id: 'b', text: "Both signals together push harder than one, when it should go quiet" }, { id: 'c', text: "A neuron cannot have two inputs" },
      ], answer: 'b', explanation: "Each switch alone must beat the bias, so both weights have to pull upwards. Together they pull up even more. Yet with both switches up, the light should be off. No choice of two weights and a bias can satisfy all four cases.", hints: ["Picture the total with one switch up. Now add the second weight. Which way does it move?"] },
      { id: 'more-layers', stage: 'understand', type: 'richText', body: "This puzzle is famous. It is called **XOR**, short for ‘exclusive or’. One neuron can only draw a single straight dividing line through its cases, and XOR needs more than one line.\n\nThe way out is teamwork. Let two neurons each answer an easier question:\n\n- Is **at least one** switch up?\n- Are **both** switches up?\n\nThen a third neuron looks only at *their* answers: yes to the first and no to the second means light on. The middle neurons are a **hidden layer**. They turn a hard question into two easy ones." },
      { id: 'deep-word', stage: 'understand', type: 'richText', body: "**Deep learning** means training neural networks with many layers. ‘Deep’ counts layers. It does not mean deep thoughts.\n\nIn a network that reads photos, researchers have found that early layers often respond to simple things such as edges and colours, middle layers to textures and parts, and later ones to whole objects. Nobody assigns those jobs. They come out of training. This tidy story is a simplification, and plenty of neurons respond to mixtures that have no neat name.\n\nOne ingredient is essential: the activation between layers. Without it, a tall stack of weighted sums collapses into a single weighted sum, and depth gains you nothing." },
      { id: 'layer-sort', stage: 'understand', type: 'dragDrop', prompt: "A deep network is looking at photos of vehicles. Using the simplified picture above, where would you expect each pattern to be picked up?", categories: [{ id: 'early', label: 'Early layers' }, { id: 'middle', label: 'Middle layers' }, { id: 'late', label: 'Late layers' }], items: [
        { id: 'edge', text: "A slanted edge between light and dark", category: 'early' }, { id: 'wheel', text: "A round wheel shape", category: 'middle' }, { id: 'keke', text: "A whole keke seen from the side", category: 'late' }, { id: 'yellow', text: "A patch of yellow", category: 'early' }, { id: 'window', text: "A window with a frame", category: 'middle' }, { id: 'bus', text: "A bus, whatever its colour", category: 'late' },
      ], explanation: "Each layer works with what the layer before it found. Edges and colour patches combine into parts, and parts combine into whole things.", hints: ["Which of these could you spot through a tiny hole in a sheet of paper?", "Which need several other patterns to be found first?"] },
      { id: 'first-helper', stage: 'experiment', type: 'simulation', title: 'Helper one: at least one switch', instructions: "Tune the first hidden neuron. It should fire when **at least one** switch is up. Write your three numbers down; you may want them for the next activity.", setup: { simulation: 'neural-network', config: {
        inputs: ['Bottom switch is up', 'Top switch is up'], output: 'At least one is up', rows: [{ a: 0, b: 0, fires: false }, { a: 0, b: 1, fires: true }, { a: 1, b: 0, fires: true }, { a: 1, b: 1, fires: true }],
      } }, takeaway: "This helper is wrong about the light when both switches are up, and that is fine. It does not need to solve the whole problem, only to hand something useful to the next layer.", hints: ["With both switches down, only the bias is left. What must it not be?", "Each weight has to be able to win on its own."] },
      { id: 'xor-code', stage: 'create', type: 'python', title: 'Three neurons on the stairs', instructions: "`fires` is one neuron with two inputs. In `stair_light`, the first helper is finished.\n\n1. Give the second helper, `both`, numbers that make it fire only when **both** switches are up.\n2. Give the output neuron numbers so that it fires when `any_up` is 1 **and** `both` is 0.\n\nReplace only the zeros.", starterCode: `def fires(a, b, w1, w2, bias):
    if a * w1 + b * w2 + bias > 0:
        return 1
    return 0

def stair_light(bottom, top):
    any_up = fires(bottom, top, 1, 1, 0)
    both = fires(bottom, top, 0, 0, 0)
    return fires(any_up, both, 0, 0, 0)

for bottom in [0, 1]:
    for top in [0, 1]:
        print(bottom, top, "light:", stair_light(bottom, top))
`, solution: `def fires(a, b, w1, w2, bias):
    if a * w1 + b * w2 + bias > 0:
        return 1
    return 0

def stair_light(bottom, top):
    any_up = fires(bottom, top, 1, 1, 0)
    both = fires(bottom, top, 1, 1, -1)
    return fires(any_up, both, 1, -2, 0)

for bottom in [0, 1]:
    for top in [0, 1]:
        print(bottom, top, "light:", stair_light(bottom, top))
`, tests: [
        { kind: 'expression', expression: 'stair_light(0, 0)', equals: '0', label: 'Both down: dark' }, { kind: 'expression', expression: '[stair_light(0, 1), stair_light(1, 0)]', equals: '[1, 1]', label: 'Exactly one up: light' }, { kind: 'expression', expression: 'stair_light(1, 1)', equals: '0', label: 'Both up: dark' }, { kind: 'source', pattern: 'return fires\\(any_up, both', label: 'The output neuron still listens to the two helpers' },
      ], explanation: "You chose nine numbers by hand for a network with three neurons. Training would find them from the four examples. Notice that the output neuron never sees the switches; it only sees what the hidden layer made of them.", hints: ["You built a neuron that needs both signals in the neural networks lesson. What did its bias do?", "For the output neuron, is ‘both’ evidence for the light or against it?"] },
      { id: 'too-deep', stage: 'reflect', type: 'trueFalse', statement: "Adding more layers always makes a model better.", answer: false, explanation: "Extra layers bring more weights to train, so they need more data, time and electricity, and they make it easier to memorise examples. For a simple job, a small model or a plain rule is often the better choice.", hints: ["What does every extra layer cost?"] },
      { id: 'break-down', stage: 'reflect', type: 'reflection', question: "Describe a hard problem that became manageable when you split it into easier questions. What were your ‘hidden layer’ questions?", starters: ["The hard problem was…", "First I asked…, then…"], minWords: 15 },
      { id: 'stairs-home', stage: 'reflect', type: 'parentDiscussion', question: "‘Deep learning’ sounds impressive. How would you explain to a neighbour, in two sentences, what is actually deep about it?", tip: "Other technical words that sound grander than they are make good conversation too." },
    ],
    quiz: [
      { id: 'q1', type: 'multipleChoice', question: "What does ‘deep’ refer to in ‘deep learning’?", options: [
        { id: 'a', text: "How profound the answers are" }, { id: 'b', text: "How much the system understands" }, { id: 'c', text: "How long training takes" }, { id: 'd', text: "How many layers the network has" },
      ], answer: 'd', explanation: "It is a description of the network's structure. Training often does take long, but that is a result and not the meaning.", hints: ["It describes how the network is built."] },
      { id: 'q2', type: 'trueFalse', statement: "A stack of layers with no activation functions between them can do no more than one layer of weighted sums.", answer: true, explanation: "Weighted sums of weighted sums can always be rewritten as one weighted sum. The activation breaks that chain and makes depth useful.", hints: ["Recall the ‘essential ingredient’ from the reading."] },
      { id: 'q3', type: 'multipleChoice', question: "A gate should open when exactly one of two guards presses a button. How many layers of neurons does that need?", options: [
        { id: 'a', text: "One neuron is enough if the weights are large" }, { id: 'b', text: "A hidden layer plus an output neuron" }, { id: 'c', text: "It cannot be done with neurons" },
      ], answer: 'b', explanation: "‘Exactly one of two’ is the stair-light problem in new clothes. Large weights do not help a single neuron, because two signals together always push harder than one.", hints: ["Have you met ‘exactly one of two’ before?"] },
      { id: 'q4', type: 'dragDrop', prompt: "Would a large deep network be a sensible first choice for each job?", categories: [{ id: 'deep', label: 'Sensible to consider' }, { id: 'simple', label: 'A simple rule will do' }], items: [
        { id: 'a', text: "Describing what is happening in a photo", category: 'deep' }, { id: 'b', text: "Ringing the school bell at 8:00", category: 'simple' }, { id: 'c', text: "Turning speech in a noisy market into text", category: 'deep' }, { id: 'd', text: "Adding up a shopping list", category: 'simple' },
      ], explanation: "Photos and speech have too many variations for hand-written rules. A timetable and a sum have exact rules, so learning from examples would add cost and mistakes.", hints: ["For which jobs could you write the complete rule on one line?"] },
    ],
    parentQuestion: "Why can't a single neuron work out a stair light with two switches, and what fixes it?",
  },
];
