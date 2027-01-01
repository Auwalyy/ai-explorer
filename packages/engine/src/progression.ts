import type { LevelSlug, Lesson, ProjectSlug } from '@aen/shared';
import { LEVEL_SLUGS } from '@aen/shared';

export type LessonOutline = Pick<Lesson, 'id' | 'number' | 'levelSlug' | 'prerequisites' | 'isFreePreview'>;
export interface AccessContext { hasCourse: boolean; openNavigation: boolean; completed: ReadonlySet<string> }
export type LessonAccess = { open: true } | { open: false; reason: 'purchase' | 'prerequisite'; needs?: string };

export function lessonAccess(l: LessonOutline, c: AccessContext): LessonAccess {
  if (!l.isFreePreview && !c.hasCourse) return { open: false, reason: 'purchase' };
  if (c.openNavigation || c.completed.has(l.id)) return { open: true };
  const needs = l.prerequisites.find((p) => !c.completed.has(p));
  return needs ? { open: false, reason: 'prerequisite', needs } : { open: true };
}

/** The next open, unfinished lesson: first in the learner's level, then after it, then anywhere. */
export function recommendLesson<T extends LessonOutline>(lessons: T[], level: LevelSlug, c: AccessContext): T | null {
  const ordered = [...lessons].sort((a, b) => a.number - b.number);
  const from = ordered.findIndex((l) => l.levelSlug === level);
  const rotated = from < 0 ? ordered : [...ordered.slice(from), ...ordered.slice(0, from)];
  return rotated.find((l) => !c.completed.has(l.id) && lessonAccess(l, c).open) ?? null;
}

// ---------------------------------------------------------------- certificates

export const CERTIFICATE_KINDS = ['level-1', 'level-2', 'level-3', 'full-course'] as const;
export type CertificateKind = (typeof CERTIFICATE_KINDS)[number];
export const LEVEL_PROJECT: Record<LevelSlug, ProjectSlug> = {
  'ai-explorers': 'ai-storybook', 'prompt-creators': 'logic-game', 'ai-builders': 'python-app', 'future-creators': 'mini-ai-agent',
};
export const CERTIFICATE_MIN_AVERAGE = 70;

export interface LevelRecord { levelSlug: LevelSlug; lessonIds: string[]; completed: string[]; quizScores: number[]; quizCount: number; projectComplete: boolean }
export function levelRequirements(r: LevelRecord) {
  const done = new Set(r.completed);
  const lessonsLeft = r.lessonIds.filter((i) => !done.has(i)).length;
  const average = r.quizScores.length ? r.quizScores.reduce((a, b) => a + b, 0) / r.quizScores.length : 0;
  const met = r.lessonIds.length > 0 && lessonsLeft === 0 && r.quizScores.length >= r.quizCount && average >= CERTIFICATE_MIN_AVERAGE && r.projectComplete;
  return { met, lessonsLeft, average: Math.round(average), projectComplete: r.projectComplete };
}
export function earnedCertificates(records: LevelRecord[]): CertificateKind[] {
  const met = LEVEL_SLUGS.map((s) => { const r = records.find((x) => x.levelSlug === s); return !!r && levelRequirements(r).met; });
  const out: CertificateKind[] = [];
  if (met[0]) out.push('level-1');
  if (met[1]) out.push('level-2');
  if (met[2]) out.push('level-3');
  if (met.every(Boolean)) out.push('full-course');
  return out;
}

// ---------------------------------------------------------------- achievements

export interface AchievementFacts {
  completedLessons: number[];
  /** Distinct lesson activities finished, counted by block or simulation type. */
  activityCounts: Record<string, number>;
  simulationCounts: Record<string, number>;
  completedProjects: ProjectSlug[];
}
export const ACHIEVEMENTS = [
  { id: 'first-discovery', title: 'First Discovery', description: 'Finish your first lesson.', icon: 'sparkles' },
  { id: 'curious-explorer', title: 'Curious Explorer', description: 'Finish ten lessons in any level.', icon: 'compass' },
  { id: 'ai-detective', title: 'AI Detective', description: 'Finish The AI Detective and catch invented facts in a simulation.', icon: 'search' },
  { id: 'prompt-master', title: 'Prompt Master', description: 'Build five complete prompts in lessons.', icon: 'message' },
  { id: 'logic-champion', title: 'Logic Champion', description: 'Solve five block puzzles.', icon: 'blocks' },
  { id: 'python-starter', title: 'Python Starter', description: 'Pass every check in your first Python exercise.', icon: 'code' },
  { id: 'bug-detective', title: 'Bug Detective', description: 'Finish the lesson on finding and fixing errors.', icon: 'bug' },
  { id: 'creative-builder', title: 'Creative Builder', description: 'Complete two of the four big projects.', icon: 'hammer' },
  { id: 'responsible-creator', title: 'Responsible Creator', description: 'Finish the lessons on AI ethics and personal privacy.', icon: 'shield' },
  { id: 'future-creator', title: 'Future Creator', description: 'Finish the Future Creator Showcase and your AI agent project.', icon: 'rocket' },
] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];

export function earnedAchievements(f: AchievementFacts): AchievementId[] {
  const done = new Set(f.completedLessons);
  const n = (k: string) => f.activityCounts[k] ?? 0;
  const rules: Record<AchievementId, boolean> = {
    'first-discovery': done.size >= 1,
    'curious-explorer': done.size >= 10,
    'ai-detective': done.has(13) && (f.simulationCounts['hallucination'] ?? 0) >= 1,
    'prompt-master': n('promptBuilder') + (f.simulationCounts['story-prompt'] ?? 0) >= 5,
    'logic-champion': n('blockly') >= 5,
    'python-starter': n('python') >= 1,
    'bug-detective': done.has(63),
    'creative-builder': new Set(f.completedProjects).size >= 2,
    'responsible-creator': done.has(87) && done.has(88),
    'future-creator': done.has(100) && f.completedProjects.includes('mini-ai-agent'),
  };
  return ACHIEVEMENTS.filter((a) => rules[a.id]).map((a) => a.id);
}
