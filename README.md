# RLHF Lab

[Open the course](https://morellid.github.io/rlhf-lab/)

An independent, English-language course on post-training language models, inspired by [Nathan Lambert’s RLHF Book](https://rlhfbook.com/) and grounded in primary sources.

Nine lessons cover SFT and preference data, reward models, policy gradients, PPO and KL, DPO, RLVR and GRPO, AI feedback, and evaluation. Eight interactive numerical labs, explained quizzes and a capstone run entirely in the browser. The exercises use synthetic data; no real model is trained. Each lesson links to its sources.

## Run locally

```sh
python3 -m http.server 4175 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4175/. No dependencies to install. Progress and the capstone plan are browser-local; the plan can be exported as Markdown. There is no backend, telemetry, account or model API.

## Test

```sh
node --test tests/*.test.mjs
```

- `dist/course-data.js` — lessons, explanations and source map
- `dist/labs.mjs` — numerical examples and interactive controls
- `dist/app.js` — browser navigation, quizzes, local progress and capstone
- `.github/workflows/pages.yml` — tests and publication to GitHub Pages
