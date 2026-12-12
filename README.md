# RLHF Lab

[Open the course](https://morellid.github.io/rlhf-lab/)

An independent, English-language course on post-training language models, inspired by [Nathan Lambert’s RLHF Book](https://rlhfbook.com/) and grounded in primary sources.

Nine lessons cover SFT and preference data, reward models, policy gradients, PPO and KL, DPO, RLVR and GRPO, AI feedback, and evaluation. Eight numerical labs, four multi-step practice exercises, explained quizzes and a capstone run entirely in the browser. The exercises use synthetic data; no real model is trained. Each lesson links to its sources.

## Use an AI tutor

Open the [Tutor tab](https://morellid.github.io/rlhf-lab/#tutor) to download the whole course and tutor instructions as Markdown. Browser progress and the capstone draft are separate, unchecked options. The site does not send anything to an agent. The public course-only pack is generated with `node scripts/generate-tutor.mjs`; tests detect stale exports.

## Run locally

```sh
python3 -m http.server 4175 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4175/. No dependencies to install. The last lesson, quiz progress, lab controls, practice exercise answers and evaluated results, and capstone draft and rubric checks are saved with browser localStorage. They are restored in the same browser and site, not synchronized across devices. Clearing site data removes them; you can export the capstone as Markdown. If storage is blocked, the course still works in the current tab. There is no backend, telemetry, account or model API.

## Test

```sh
node --test tests/*.test.mjs
```

- `dist/course-data.js` — lessons, explanations and source map
- `dist/labs.mjs` — numerical examples and interactive controls
- `dist/exercises.mjs` — scenario-based practice and per-criterion feedback
- `dist/state.mjs` — local persistence and validation of restored lab values
- `dist/app.js` — browser navigation, quizzes, local progress and capstone
- `.github/workflows/pages.yml` — tests and publication to GitHub Pages
