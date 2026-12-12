import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildTutorPack,collectLearnerSnapshot} from '../dist/tutor.mjs';
import {lessons,sources} from '../dist/course-data.js';

test('public Markdown equals the generated course, covers all material, and contains no learner snapshot',async()=>{
  const text=buildTutorPack();
  assert.equal(await readFile(new URL('../dist/tutor-handoff.md',import.meta.url),'utf8'),text);
  assert.equal((text.match(/^## Lesson \d+:/gm)??[]).length,9);
  assert.equal((text.match(/^### Numerical lab:/gm)??[]).length,8);
  assert.equal((text.match(/^### Practice:/gm)??[]).length,4);
  assert.equal((text.match(/^### Knowledge check/gm)??[]).length,9);
  for(const l of lessons) assert.ok(text.includes(l.body[0][1]),l.id);
  for(const [name,url] of Object.values(sources))assert.ok(text.includes('['+name+']('+url+')'),url);
  assert.match(text,/proactive RLHF tutor/);
  assert.match(text,/Three|Release gate and six-line capstone/);
  assert.doesNotMatch(text,/Optional learner snapshot|zynik|chatgpt\.site|vo[xX]technica/i);
  assert.ok(Buffer.byteLength(text)<5*1024*1024);
});

test('export omits browser information by default and opt-ins are independent',()=>{
  const read=(key,fallback)=>({
    done:['reward','unknown','reward'],'quiz-reward':{choice:2,checked:2},'lastLesson':'reward',
    'lab-bt':{a:1.6},'exercise-pipeline':{draft:{format:'sft'},submitted:null},
    'cap-choice':{choice:'B',checked:'B'},plan:'private test draft'
  }[key]??fallback);
  assert.deepEqual(collectLearnerSnapshot(()=>{throw Error('must not read by default');}),{});
  const progress=collectLearnerSnapshot(read,{includeProgress:true});
  assert.deepEqual(progress.completedLessons,['reward']);
  assert.deepEqual(progress.quiz.reward,{selected:'C',lastChecked:'C',correct:true});
  assert.equal(progress.labs.bt.a,1.6);
  assert.equal(progress.practice.pipeline.draft.format,'sft');
  assert.equal(progress.capstone.choice,'B');
  assert.doesNotMatch(buildTutorPack(progress),/private test draft/);
  const draft=collectLearnerSnapshot(read,{includeDraft:true});
  assert.deepEqual(draft,{capstoneDraft:'private test draft'});
  assert.match(buildTutorPack(draft),/Optional learner snapshot[\s\S]+private test draft/);
  const fence=String.fromCharCode(96).repeat(3);
  assert.ok(!buildTutorPack({capstoneDraft:fence+ '<script>'}).includes(fence+'<script>'));
});
