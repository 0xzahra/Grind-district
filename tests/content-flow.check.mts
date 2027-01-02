import assert from 'node:assert/strict'
import { WORLD_ORDER, PATH_LESSONS, GUIDED_ORDER } from '../src/worlds.ts'
import { campusTopics, campusTopicLessons, sectionCredential } from '../src/campusSections.ts'
import { nextLesson } from '../src/lessonSequence.ts'
import { storyLessons, storiesForLesson } from '../src/contentConnections.ts'
import { cryptoStories } from '../src/cryptoStoriesData.ts'
import { topicCases } from '../src/topicPractice.ts'
import { LIFE } from '../src/lifeLessons.ts'
assert.deepEqual(campusTopics.map(t=>t.n),[1,7,2,3,5,6])
assert.deepEqual(new Set(WORLD_ORDER),new Set(PATH_LESSONS))
assert.equal(WORLD_ORDER.length,new Set(WORLD_ORDER).size)
assert(GUIDED_ORDER.indexOf('tradeFoundations') < GUIDED_ORDER.indexOf('spot'))
assert(GUIDED_ORDER.indexOf('wallets') < GUIDED_ORDER.indexOf('earnWays'))
assert(!WORLD_ORDER.includes('solCheck'))
assert.deepEqual(sectionCredential('section-7')!.required,['wallets','custody','explorer','records'])
for(const [a,b] of [['internet','wallets'],['wallets','earnWays'],['scams','spot'],['tradeFoundations','spot']] as const)
 assert(WORLD_ORDER.indexOf(a)<WORLD_ORDER.indexOf(b),a+' must precede '+b)
for(const t of campusTopics)for(const id of campusTopicLessons(t))assert(WORLD_ORDER.includes(id))
for(const id of WORLD_ORDER)assert.notEqual(nextLesson(id).id,id)
assert.equal(nextLesson('solCheck').id,'custody')
for(const story of cryptoStories){
 assert(storyLessons[story.id]?.length)
 for(const id of storyLessons[story.id]){assert(WORLD_ORDER.includes(id));assert(storiesForLesson(id).includes(story.id))}
}
for(const x of LIFE)assert(topicCases[x.id],x.id+' needs matching practice')
for(const [id,c] of Object.entries(topicCases)){assert.equal(c.choices.length,3);assert(c.answer>=0&&c.answer<3,id);assert(c.reason.length>10)}
console.log('Content flow: order, hidden lesson, four-lesson wallet certificate, stories and topic practice verified')
