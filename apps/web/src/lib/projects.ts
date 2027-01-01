import type { ProjectSlug } from '@aen/shared';
export const PROJECTS: Record<ProjectSlug, { name: string; noun: string; first: string; art: string; about: string; colour: string }> = {
  'ai-storybook': { name: 'AI Storybook', noun: 'storybook', first: 'My storybook', art: 'storybook', about: 'Plan a hero, write chapters, choose scenes and save your book as a PDF.', colour: 'marigold' },
  'logic-game': { name: 'Logic Game', noun: 'logic game', first: 'My logic game', art: 'map', about: 'Snap blocks together to guide a character through a maze.', colour: 'zobo' },
  'python-app': { name: 'Python App', noun: 'Python app', first: 'My Python app', art: 'code-screen', about: 'Write, run and explain a real Python program.', colour: 'palm' },
  'mini-ai-agent': { name: 'Mini AI Agent', noun: 'agent', first: 'My agent', art: 'agent-desk', about: 'Design an agent with a goal, tools and safety rules, then test its plan.', colour: 'adire' },
};
