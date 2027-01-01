'use client';
import { useLearner } from '@/components/guard';
const en = {
  home: 'Home', lessons: 'Lessons', projects: 'Projects', playground: 'Playground', awards: 'Awards', profile: 'Profile', signOut: 'Sign out', more: 'More',
  welcome: 'Hello, {name}', continue: 'Continue', start: 'Start', next: 'Next', back: 'Back', check: 'Check my answer', hint: 'Show a hint', anotherHint: 'Another hint', saved: 'Saved', saving: 'Saving…', unsaved: 'Not saved yet. We will keep trying.',
  discover: 'Discover', understand: 'Understand', experiment: 'Experiment', create: 'Create', reflect: 'Reflect', quiz: 'Quiz', listen: 'Listen', stop: 'Stop', tryAgain: 'Try again', finishQuiz: 'Check my quiz', done: 'Done',
} as const;
type Key = keyof typeof en;
/** Draft Hausa interface text. It needs review by a fluent speaker before it is advertised. Missing keys fall back to English. */
const ha: Partial<Record<Key, string>> = {
  home: 'Gida', lessons: 'Darussa', projects: 'Ayyuka', playground: 'Filin gwaji', awards: 'Lambobin yabo', profile: 'Bayanina', signOut: 'Fita',
  welcome: 'Sannu, {name}', continue: 'Ci gaba', start: 'Fara', next: 'Na gaba', back: 'Koma baya', check: 'Duba amsata', hint: 'Ba ni shawara', saved: 'An ajiye', saving: 'Ana ajiyewa…', quiz: 'Gwaji', listen: 'Saurara', stop: 'Tsaya', tryAgain: 'Sake gwadawa', done: 'An gama',
};
export const dictionaries = { en, ha };
export function useT() {
  const lang = useLearner().preferences.language;
  return (k: Key, vars: Record<string, string> = {}) => (dictionaries[lang][k] ?? en[k]).replace(/\{(\w+)\}/g, (_, v: string) => vars[v] ?? '');
}
