import assert from 'node:assert/strict'
import { companyCase, companyDecisions, corporateRecordsCourse } from '../src/corporateRecordsData.ts'
import { courseById, grade, everySkillHasCourse } from '../src/courses.ts'
import { campusTopics, campusTopicLessons, sectionCredential } from '../src/campusSections.ts'
import { SKILL_ORDER, SKILL_META } from '../src/logic.ts'
import { EXAM_BANK } from '../api/_certExamBank.ts'
import { MCP_LESSONS } from '../api/_mcpLessons.ts'
const number=(x:string)=>Number(x.replace(/\((.+)\)/,'-$1'))
assert.equal(number(companyCase.income[0][1])+number(companyCase.income[1][1])+number(companyCase.income[2][1]),number(companyCase.income[3][1]))
for(const column of [1,2] as const){
 const rows=companyCase.balance
 assert.equal(number(rows[0][column])+number(rows[1][column])+number(rows[2][column]),number(rows[3][column]))
 assert.equal(number(rows[4][column])+number(rows[5][column]),number(rows[6][column]))
 assert.equal(number(rows[6][column])+number(rows[7][column]),number(rows[3][column]))
}
assert.equal(companyCase.cash.slice(0,-1).reduce((s,row)=>s+number(row[1]),0),number(companyCase.cash[4][1]))
assert.equal(15+5-(40-10)+(17-5),2)
assert.equal(20+15-5,30)
assert.equal(25+15,40)
assert.equal(everySkillHasCourse(),true)
assert.equal(SKILL_ORDER.filter(x=>x==='corporateRecords').length,1)
assert.equal(courseById('corporateRecords'),corporateRecordsCourse)
assert.match(SKILL_META.corporateRecords.cv,/reconciles cash/)
assert.equal(grade(corporateRecordsCourse,corporateRecordsCourse.questions.map(q=>q.answer)).ok,true)
assert.equal(grade(corporateRecordsCourse,corporateRecordsCourse.questions.map(q=>(q.answer+1)%q.choices.length)).ok,false)
assert.equal(grade(corporateRecordsCourse,[]).ok,false)
const topic=campusTopics.find(x=>x.n===5)!
assert.ok(campusTopicLessons(topic).includes('corporateRecords'))
assert.ok(!campusTopicLessons(topic,true).includes('corporateRecords'))
assert.equal(sectionCredential('section-career-web3')!.required.length,9)
assert.ok(!sectionCredential('section-career-web3')!.required.includes('corporateRecords'))
assert.equal(EXAM_BANK.corporateRecords.length,5)
assert.equal(MCP_LESSONS.find(x=>x.id==='corporateRecords')?.part,'deep dive')
assert.equal(companyDecisions.length,5)
assert.equal(new Set(companyDecisions.map(x=>x.document)).size,5)
for(const d of companyDecisions){assert.ok(d.answer>=0 && d.answer<d.choices.length);assert.ok(d.feedback.length>30)}
console.log('PASS optional company records lesson, 5 graded checks, 5 evidence files, cash/profit/equity reconcile, existing credential gates unchanged')
