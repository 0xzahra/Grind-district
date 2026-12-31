// Server-only adapter. Do not import this module into the browser bundle.
// The caller must authenticate the player and pass only the submitted choice.
import { courseById } from '../../src/courses.ts'
import type { SkillId } from '../../src/logic.ts'
export function checkCourseStep(courseId:unknown,index:unknown,choice:unknown) {
 if(typeof courseId!=='string'||!/^[a-zA-Z0-9_-]{1,40}$/.test(courseId))throw Error('unknown course')
 const course=courseById(courseId as SkillId)
 if(!course||!Number.isSafeInteger(index)||!Number.isSafeInteger(choice))throw Error('invalid step')
 const i=index as number,c=choice as number,q=course.questions[i]
 if(!q||c<0||c>=q.choices.length)throw Error('invalid step')
 // Only these server-derived values are passed to the isolated RPC.
 return {course:course.id,total:course.questions.length,question:i,correct:c===q.answer}
}
