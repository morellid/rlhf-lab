import {writeFile} from 'node:fs/promises';
import {buildTutorPack} from '../dist/tutor.mjs';
await writeFile(new URL('../dist/tutor-handoff.md',import.meta.url),buildTutorPack(),'utf8');
