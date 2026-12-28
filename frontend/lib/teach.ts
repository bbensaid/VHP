import courses from "@/content/teach/courses.json";
import questions from "@/content/teach/chapter-questions.json";

export interface CourseWeek {
  title: string;
  question: string;
  topics: string[];
  readings: string[][]; // [narration slug, section text]
  pages?: string[][];   // [platform path, label]
  tools: string[];      // tool ids (lib/taxonomy/tools.ts)
  activity: string;
  discuss: string[];
}
export interface TeachCourse {
  slug: string; title: string; subtitle: string; format: string; audience: string; why: string;
  outcomes: string[]; assessment: string; weeks: CourseWeek[]; sources: string[][];
}
export interface ChapterQuestions { slug: string; title: string; questions: string[]; exercise: string }

/** Course companions. The proposal packets in docs/teaching are generated from the same file. */
export const TEACH_COURSES = courses as TeachCourse[];
export const CHAPTER_QUESTIONS = questions as ChapterQuestions[];
export const getTeachCourse = (slug: string) => TEACH_COURSES.find((c) => c.slug === slug);

export function chapterLabel(slug: string): string {
  const m = /^chapter-0?(\d+)$/.exec(slug);
  return m ? `Chapter ${m[1]}` : slug.charAt(0).toUpperCase() + slug.slice(1);
}
