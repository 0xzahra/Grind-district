import assert from 'node:assert/strict'
import {createStudioPerformanceGovernor} from '../src/studioPerformanceGovernor.ts'
const g=createStudioPerformanceGovernor();let now=0
const base={active:true,auto:true,coarse:true,graphics:'high' as const,lite:false}
const frames=(n:number,ms:number,patch={})=>{const result=[];for(let i=0;i<n;i++){now+=ms;const v=g.observe({...base,...patch,now,frameMs:ms});if(v)result.push(v)}return result}
assert.deepEqual(frames(400,33.3),[],'steady 30 Hz is healthy')
assert.deepEqual(frames(120,50,{active:false}),[],'idle or modal cannot downgrade')
assert.deepEqual(frames(30,250,{auto:false}),[],'explicit Full never downgrades')
assert.deepEqual(frames(100,60),['medium'],'sustained slow active play steps high to medium')
assert.deepEqual(frames(100,60,{graphics:'medium'}),[],'cooldown prevents immediate cascades')
frames(150,20,{active:false});assert.deepEqual(frames(20,300,{coarse:false,graphics:'medium'}),['low'],'repeated >250ms frames are not silently ignored')
frames(500,20,{active:false});assert.deepEqual(frames(1,2000,{coarse:false,graphics:'low'}),[],'single hitch not a performance verdict');assert.deepEqual(frames(150,16,{coarse:false,graphics:'low'}),[])
frames(500,20,{active:false});assert.deepEqual(frames(20,300,{coarse:false,graphics:'low'}),['light'],'sustained slow Low becomes Light')
assert.deepEqual(frames(100,100,{lite:true}),[])
console.log('PASS High-first Auto, Full override, healthy 30 Hz, menu/idle exclusions, one-off hitch, sustained severe-frame downgrade, cooldown, Low to Light')
