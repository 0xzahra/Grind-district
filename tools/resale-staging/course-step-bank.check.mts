import assert from 'node:assert/strict'
import {COURSES} from '../../src/courses.ts'
import {checkCourseStep} from './course-step.ts'
let questions=0,choices=0
for(const course of COURSES){
 assert(course.questions.length>0&&course.questions.length<=100)
 for(const [i,q] of course.questions.entries()){
  assert.equal(checkCourseStep(course.id,i,q.answer).correct,true)
  for(let c=0;c<q.choices.length;c++){
   assert.equal(checkCourseStep(course.id,i,c).correct,c===q.answer);choices++
  }
  questions++
 }
 assert.throws(()=>checkCourseStep(course.id,-1,0))
 assert.throws(()=>checkCourseStep(course.id,0,10000))
}
assert.throws(()=>checkCourseStep('not-a-course',0,0))
assert.throws(()=>checkCourseStep('internet',0,NaN))
console.log('PASS actual course bank',COURSES.length,'courses',questions,'questions',choices,'choices')
