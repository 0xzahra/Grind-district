// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Derived from the same content players see in the Campus reader. No question or answer-key field is indexed.
import { COURSES } from './courses.ts'
import { SKILL_META } from './logic.ts'
import { PATH_LESSONS } from './worlds.ts'
import { makeMentorLessonSearch } from './mentorLessonSearch.ts'

export const guestLessonAnswer = makeMentorLessonSearch(COURSES
  .filter(course => PATH_LESSONS.includes(course.id))
  .map(course => ({ id: course.id, title: SKILL_META[course.id].title, cv: SKILL_META[course.id].cv, paragraphs: course.paragraphs })))
