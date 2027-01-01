import type { LevelSlug, ProjectSlug } from '@aen/shared';

export interface LevelDef { slug: LevelSlug; number: number; title: string; ages: string; tagline: string; description: string; project: { slug: ProjectSlug; title: string }; colour: string }
export const LEVELS: LevelDef[] = [
  { slug: 'ai-explorers', number: 1, title: 'AI Explorers', ages: '9–10', tagline: 'Notice AI. Question it.', description: 'Stories, sorting games and detective work that show what AI is, where it hides and when it gets things wrong.', project: { slug: 'ai-storybook', title: 'My AI Discovery Book' }, colour: 'marigold' },
  { slug: 'prompt-creators', number: 2, title: 'Prompt Creators', ages: '10–11', tagline: 'Say what you mean.', description: 'Clear instructions, careful fact checking, and block logic that turns ideas into games that run.', project: { slug: 'logic-game', title: 'My First Interactive AI Experience' }, colour: 'zobo' },
  { slug: 'ai-builders', number: 3, title: 'AI Builders', ages: '11–13', tagline: 'Write code that works.', description: 'Real Python from the first print to a finished app, plus how machines learn from data.', project: { slug: 'python-app', title: 'Python Study Assistant' }, colour: 'palm' },
  { slug: 'future-creators', number: 4, title: 'Future Creators', ages: '12–14', tagline: 'Design AI that helps.', description: 'Inside neural networks, language models and agents, then a solution of your own for a real problem.', project: { slug: 'mini-ai-agent', title: 'My AI Solution' }, colour: 'adire' },
];

export const TITLES: string[] = [
  'Welcome to the World of AI', 'What Is Artificial Intelligence?', 'Where Do We Find AI?', 'Can Machines Think?', 'AI or Not AI?',
  'Meet Your Digital Assistant', 'How Computers Learn Patterns', 'Teach a Robot to Sort', 'The Mystery of Machine Learning', 'How Does AI Recognise Pictures?',
  'How Computers Understand Words', 'Can AI Make Mistakes?', 'The AI Detective', 'AI and Human Creativity', 'The Magic of Recommendations',
  'How Does AI Recognise Voices?', 'Build Your First AI Story', 'The World of Smart Robots', 'Train Your Own Sorting Machine', 'AI Around Our Community',
  'Is Everything Online True?', 'Keep Your Information Safe', 'Being Kind in the Digital World', 'My First AI Discovery Project', 'AI Explorer Challenge',
  'Welcome to Prompt Engineering', 'The Anatomy of a Good Prompt', 'Give AI a Clear Role', 'Add Context to Your Instructions', 'Tell AI What You Want',
  'The Power of Examples', 'Improve a Weak Prompt', 'Create Your Own Story Assistant', 'Prompting for Pictures', 'Design a Digital Character',
  'Ask Better Questions', 'The AI Fact Checker', 'Understanding Data', 'Organising Information', 'Patterns in Numbers',
  'Introduction to Algorithms', 'Build a Decision Tree', 'Introduction to Block Logic', 'Sequences and Events', 'Loops and Repetition',
  'Conditions and Decisions', 'Build a Logic Game', 'Design a Helpful Persona Bot', 'Responsible Prompting', 'Prompt Creator Challenge',
  'Welcome to Python', 'Your First Python Program', 'Variables and Data', 'Working with Text', 'Numbers and Calculations',
  'Getting User Input', 'Making Decisions with If', 'More Decisions with Else', 'Repeating Actions with Loops', 'Python Lists',
  'Functions', 'Building a Quiz with Python', 'Finding and Fixing Errors', 'Python Mini Game', 'What Is Data in AI?',
  'Training and Testing Data', 'How Machines Recognise Patterns', 'Classification and Prediction', 'Introduction to Machine Learning', 'How AI Makes Predictions',
  'Understanding Image Recognition', 'Understanding Language Models', 'Build a Python Study Assistant', 'Build Your First Python Application', 'AI Builder Challenge',
  'Welcome to the Future of AI', 'Inside an AI Model', 'Neural Networks Explained', 'How AI Learns from Examples', 'What Is Deep Learning?',
  'Computer Vision', 'Natural Language Processing', 'Generative AI', 'How AI Creates Images', 'Understanding AI Hallucinations',
  'Understanding AI Bias', 'AI Ethics and Responsibility', 'AI and Personal Privacy', 'AI and Intellectual Property', 'What Is an AI Agent?',
  'How AI Agents Plan Tasks', 'Tools and Actions for AI Agents', 'Build a Mini AI Agent', 'Testing Your AI Agent', 'Human Oversight',
  'AI in Nigerian Communities', 'Design Your Own AI Solution', 'Build Your Final Project', 'Test, Improve and Document', 'Future Creator Showcase',
];
export const FREE_PREVIEW = new Set([1, 2, 3]);
