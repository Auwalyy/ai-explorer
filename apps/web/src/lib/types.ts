import type { Avatar, LevelSlug, Permission, ProjectSlug, StaffRole } from '@aen/shared';
import type { PublicBlock, PublicQuestion } from '@aen/engine';

export interface ChildView { id: string; displayName: string; ageBand: string; avatar: Avatar; levelSlug: LevelSlug; username: string; preferences: { openNavigation: boolean; readAloud: boolean; reduceMotion: boolean; language: 'en' | 'ha' }; status: 'active' | 'paused' | 'consent-withdrawn'; hasSeat: boolean; lastActiveAt: string | null; purgeAfter: string | null }
export interface UserView { id: string; name: string; email: string; phone: string; role: 'parent' | StaffRole; emailVerified: boolean; marketingOptIn: boolean; permissions: Permission[] }
export type Me = { kind: 'guest' } | { kind: 'learner'; child: ChildView } | { kind: 'parent' | 'staff'; user: UserView };
export interface LessonRow { id: string; number: number; slug: string; levelSlug: LevelSlug; title: string; description: string; durationMinutes: number; skills: string[]; isFreePreview: boolean; projectSlug: ProjectSlug | null; state: 'complete' | 'started' | 'open' | 'locked'; lockReason: 'purchase' | 'prerequisite' | null; quizBest: number | null; completedAt: string | null }
export interface LevelRow { slug: LevelSlug; number: number; title: string; ages: string; tagline: string; description: string; colour: string; project: { slug: ProjectSlug; title: string }; total: number; completed: number; requirements: { met: boolean; lessonsLeft: number; average: number; projectComplete: boolean } }
export interface AchievementRow { id: string; title: string; description: string; icon: string; earnedAt: string | null }
export interface CertificateRow { code: string; title: string; displayName?: string; issuedAt: string }
export interface ProjectRow { _id: string; childId?: string; childName?: string; slug: ProjectSlug; title: string; status: 'draft' | 'complete'; updatedAt: string; createdAt: string }
export interface Summary { child: ChildView; hasCourse: boolean; lessons: LessonRow[]; levels: LevelRow[]; overall: { completed: number; total: number }; continueLesson: LessonRow | null; recommended: LessonRow | null; skills: { id: string; name: string; done: number; total: number }[]; achievements: AchievementRow[]; certificates: CertificateRow[]; projects?: ProjectRow[]; discovery?: string | null }
export interface GradeView { correct: boolean; score: number; feedback: string; explanation?: string; details?: string[] }
export interface ProgressView { status: 'started' | 'complete'; completedBlockIds: string[]; drafts?: Record<string, unknown>; lastBlockId: string | null; quizBest: number | null; quizPassed: boolean; quizAttempts: number; complete: boolean; missing: string[]; quizMissing: boolean; percent: number }
export interface Unlocked { achievements: { id: string; title: string; description: string; icon: string }[]; certificates: { code: string; title: string }[] }
export interface QuizView { id: string; title: string; passMark: number; questions: PublicQuestion[] }
export interface LessonView { id: string; number: number; levelSlug: LevelSlug; title: string; description: string; objectives: string[]; durationMinutes: number; projectSlug: ProjectSlug | null; parentQuestion: string; blocks: PublicBlock[]; completion: { requiredBlockIds: string[]; quizRequired: boolean } }
export interface LessonPayload { lesson: LessonView; quiz: QuizView | null; progress: ProgressView; next: { id: string; title: string; levelSlug: LevelSlug } | null; previous: { id: string; title: string } | null }
export interface ProductRow { slug: string; name: string; description: string; kind: string; priceKobo: number; learnerCount: number; features: string[]; highlight: boolean; quoteOnly: boolean }
export interface SeatsView { total: number; taken: number; free: number; profileLimit: number }
