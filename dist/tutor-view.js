import {buildTutorPack,collectLearnerSnapshot} from './tutor.mjs';

export const tutorPage = '<p class="eyebrow">Take the course to your tutor</p><h1>Tutor handoff</h1><p class="lead">Give an AI agent the whole syllabus, worked references, practice cases, answer keys and instructions for guiding you one step at a time.</p><section class="section"><h2>Start a tutoring session</h2><ol><li>Download the Markdown file. The course-only file contains no browser progress or private draft.</li><li>Attach it in a new chat with the agent you want to use, then send the launch message below.</li><li>At the end, save the tutor’s short checkpoint. Attach it next time if you switch chats or agents.</li></ol><blockquote class="outcome">Use the attached RLHF Lab handoff as your syllabus. Begin with the best next activity for me. Ask one question at a time, wait for my attempt, then adjust the lesson and leave me a short checkpoint I can carry to another agent.</blockquote><p>Your tutor can lead each session. The file cannot start chats, schedule reminders, or update your course progress for you.</p></section><section class="section"><h2>Download the handoff</h2><p>Both options below are off by default. Review anything personal before giving the file to another service. Nothing is sent from this page.</p><fieldset class="checklist"><legend>Optional browser data</legend><label><input id="tutor-progress" type="checkbox"> Include my progress, lab settings and checked answers</label><label><input id="tutor-draft" type="checkbox"> Include my capstone draft</label></fieldset><div class="actions"><button id="tutor-download" type="button">Download Markdown</button><button id="tutor-preview" type="button" class="secondary">Preview the handoff</button></div><p id="tutor-status" class="feedback" role="status"></p><div id="tutor-preview-area" hidden><label for="tutor-text">Markdown preview (select and copy if needed)</label><textarea id="tutor-text" readonly spellcheck="false"></textarea></div><p><a href="tutor-handoff.md" download>Download the course-only Markdown directly</a></p></section>';

export function mountTutor(root,read){
  const progress=root.querySelector('#tutor-progress'),draft=root.querySelector('#tutor-draft');
  const status=root.querySelector('#tutor-status'),preview=root.querySelector('#tutor-preview-area'),textarea=root.querySelector('#tutor-text');
  const selection=()=>({includeProgress:progress.checked,includeDraft:draft.checked});
  const generate=()=>buildTutorPack(collectLearnerSnapshot(read,selection()));
  for(const control of [progress,draft])control.addEventListener('change',()=>{if(!preview.hidden)textarea.value=generate();status.textContent='';});
  root.querySelector('#tutor-preview').addEventListener('click',()=>{textarea.value=generate();preview.hidden=false;textarea.focus();});
  root.querySelector('#tutor-download').addEventListener('click',()=>{
    const options=selection(),snapshot=collectLearnerSnapshot(read,options);
    const url=URL.createObjectURL(new Blob([buildTutorPack(snapshot)],{type:'text/markdown;charset=utf-8'}));
    const a=root.ownerDocument.createElement('a');a.href=url;
    a.download=Object.keys(snapshot).length?'rlhf-lab-tutor-with-progress.md':'rlhf-lab-tutor.md';
    a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    status.textContent=Object.keys(snapshot).length?'Prepared a copy with the selected browser data. Review it before sharing.':(options.includeDraft?'No saved capstone draft was found. Prepared the course-only copy.':'Prepared the course-only copy. No browser data included.');
  });
}
