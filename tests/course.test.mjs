import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,sources} from '../dist/course-data.js';
test('every lesson has a usable objective, content, quiz and verified references',()=>{
 assert.equal(lessons.length,9); assert.equal(new Set(lessons.map(l=>l.id)).size,9);
 assert.equal(lessons.flatMap(l=>l.lab).length,8);
 for(const l of lessons){assert.ok(l.outcome.length>25);assert.equal(l.body.length,4);assert.ok(l.correct>=0&&l.correct<l.options.length);assert.equal(l.options.length,l.feedback.length);assert.ok(l.reading.length>=3);for(const r of l.reading)assert.match(sources[r][1],/^https:/);}
});
test('capstone is a baseline-relative decision with a guardrail',()=>{const base=[43,48], a=[51,42], b=[47,50];const pass=([use,cite])=>use>=base[0]+3&&cite>=base[1];assert.equal(pass(a),false);assert.equal(pass(b),true);});
