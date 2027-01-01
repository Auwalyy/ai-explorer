import type { z } from 'zod';
import type { blockSchema, questionSchema, Lesson, LessonSkill, ProjectSlug, Quiz } from '@aen/shared';
import { isInteractive } from '@aen/shared';
import { FREE_PREVIEW, LEVELS, TITLES } from './outline';

export type BlockSource = z.input<typeof blockSchema>;
export type QuestionSource = z.input<typeof questionSchema>;

/** What an author writes. Everything repetitive is derived by `build`. */
export interface LessonSource {
  number: number;
  description: string;
  objectives: string[];
  skills: LessonSkill[];
  durationMinutes?: number;
  blocks: BlockSource[];
  /** Interactive blocks that are bonus work and not needed to finish the lesson. */
  optional?: string[];
  quiz: QuestionSource[];
  passMark?: number;
  projectSlug?: ProjectSlug;
  parentQuestion: string;
}

export const pad = (n: number) => String(n).padStart(3, '0');
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Unvalidated on purpose: the schema check in validate.ts reports every problem at once. */
export function build(s: LessonSource): { lesson: Lesson; quiz: Quiz } {
  const level = LEVELS[Math.floor((s.number - 1) / 25)]!;
  const title = TITLES[s.number - 1]!;
  const id = `lesson-${pad(s.number)}`;
  const quizId = `quiz-${pad(s.number)}`;
  const optional = new Set(s.optional ?? []);
  return {
    lesson: {
      id, number: s.number, slug: slugify(title), levelSlug: level.slug, title, description: s.description, ageBand: level.ages,
      objectives: s.objectives, skills: s.skills, durationMinutes: s.durationMinutes ?? 22,
      prerequisites: (s.number - 1) % 25 === 0 ? [] : [`lesson-${pad(s.number - 1)}`],
      isFreePreview: FREE_PREVIEW.has(s.number), blocks: s.blocks as Lesson['blocks'], quizId,
      completion: { requiredBlockIds: s.blocks.filter((b) => isInteractive(b.type) && !optional.has(b.id)).map((b) => b.id), quizRequired: true },
      projectSlug: s.projectSlug ?? null, parentQuestion: s.parentQuestion,
    },
    quiz: { id: quizId, lessonId: id, title: `${title}: check your thinking`, passMark: s.passMark ?? 60, questions: s.quiz as Quiz['questions'] },
  };
}
