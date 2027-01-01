import { lessonSchema, quizSchema, type Lesson, type Quiz } from '@aen/shared';
import { build, type LessonSource } from './define';
import { level1 } from './levels/level1';
import { level2 } from './levels/level2';
import { level3 } from './levels/level3';
import { level4 } from './levels/level4';

export * from './define';
export * from './outline';
export const sources: LessonSource[] = [...level1, ...level2, ...level3, ...level4];

/** Parsed (and therefore schema-valid, with defaults applied) curriculum. */
export function loadCurriculum(): { lessons: Lesson[]; quizzes: Quiz[] } {
  const built = sources.map(build);
  return { lessons: built.map((b) => lessonSchema.parse(b.lesson)), quizzes: built.map((b) => quizSchema.parse(b.quiz)) };
}
