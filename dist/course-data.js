export const sources = {
  "manning": [
    "Manning · book description and contents",
    "https://www.manning.com/books/reinforcement-learning-from-human-feedback",
    "Scope of Nathan Lambert’s book."
  ],
  "course": [
    "Nathan Lambert · official companion course",
    "https://rlhfbook.com/course",
    "Videos and slides for deeper study."
  ],
  "intro": [
    "Lambert · training overview",
    "https://rlhfbook.com/c/03-training-overview",
    "Compare recipes and what each stage does."
  ],
  "sft": [
    "Lambert · instruction tuning",
    "https://rlhfbook.com/c/04-instruction-tuning",
    "SFT objectives and how to construct demonstrations."
  ],
  "prefs": [
    "Lambert · the nature of preferences",
    "https://rlhfbook.com/c/10-preferences",
    "Why human preferences cannot always be reduced to one verdict."
  ],
  "rm": [
    "Lambert · reward modeling",
    "https://rlhfbook.com/c/05-reward-models",
    "Pairwise models and how they differ from value models."
  ],
  "pg": [
    "Lambert · policy gradients",
    "https://rlhfbook.com/c/06-policy-gradients",
    "REINFORCE, PPO, estimators and regularization."
  ],
  "ppo": [
    "Schulman et al. · PPO",
    "https://arxiv.org/abs/1707.06347",
    "Section 3: clipped objective and its two terms."
  ],
  "instruct": [
    "Ouyang et al. · InstructGPT",
    "https://arxiv.org/abs/2203.02155",
    "Section 3 and Figure 2: demonstrations, comparisons, reward model and PPO."
  ],
  "dpo": [
    "Rafailov et al. · DPO",
    "https://arxiv.org/abs/2305.18290",
    "Sections 4–5: from a regularized policy to pairwise loss."
  ],
  "direct": [
    "Lambert · direct alignment",
    "https://rlhfbook.com/c/08-direct-alignment",
    "DPO and related alternatives to explicit RL optimization."
  ],
  "reg": [
    "Lambert · regularization",
    "https://rlhfbook.com/c/15-regularization",
    "Why and where distance from the reference is controlled."
  ],
  "rlvr": [
    "Lambert · reasoning and scaling",
    "https://rlhfbook.com/c/07-reasoning",
    "Verifiable rewards, grouped rollouts and inference."
  ],
  "grpo": [
    "Shao et al. · DeepSeekMath",
    "https://arxiv.org/abs/2402.03300",
    "Section 4.1: GRPO and the group baseline."
  ],
  "tulu": [
    "Lambert et al. · Tülu 3",
    "https://arxiv.org/abs/2411.15124",
    "An open recipe for SFT, DPO, RLVR and evaluation."
  ],
  "aifeed": [
    "Bai et al. · Constitutional AI",
    "https://arxiv.org/abs/2212.08073",
    "Supervised critique and revision, then AI-generated preferences."
  ],
  "goodhart": [
    "Gao et al. · reward overoptimization",
    "https://arxiv.org/abs/2210.10760",
    "A controlled experiment in which proxy reward diverges from the target."
  ],
  "eval": [
    "Lambert · evaluation",
    "https://rlhfbook.com/c/16-evaluation",
    "Human reviews, preferences, benchmarks and reliability."
  ],
  "over": [
    "Lambert · over-optimization",
    "https://rlhfbook.com/c/14-over-optimization",
    "How shortcuts emerge when a proxy is optimized."
  ],
  "tools": [
    "Lambert · tool use and structured output",
    "https://rlhfbook.com/c/13-tools",
    "Tool-use training and how to evaluate execution."
  ],
  "data": [
    "Lambert · preference data",
    "https://rlhfbook.com/c/11-preference-data",
    "Collection, annotation and pair selection."
  ],
  "synthetic": [
    "Lambert · synthetic data",
    "https://rlhfbook.com/c/12-synthetic-data",
    "How to generate and filter synthetic examples."
  ],
  "product": [
    "Lambert · post-training for products",
    "https://rlhfbook.com/c/17-product",
    "Character, product requirements and quality signals."
  ],
  "judge": [
    "Zheng et al. · MT-Bench and judge bias",
    "https://arxiv.org/abs/2306.05685",
    "Examples of position and verbosity bias in language-model judges."
  ],
  "open": [
    "AllenAI · Open Instruct",
    "https://github.com/allenai/open-instruct",
    "Code for inspecting and reproducing open training recipes."
  ],
  "rejection": [
    "Lambert · rejection sampling",
    "https://rlhfbook.com/c/09-rejection-sampling",
    "Filtering completions as an alternative or complement to training."
  ]
};
export const lessons = [
  {
    "id": "pipeline",
    "title": "From base model to assistant",
    "minutes": 18,
    "outcome": "Distinguish the data and objectives of pretraining, SFT, preference tuning and RLVR.",
    "body": [
      [
        "What changes",
        "A policy is the model’s distribution over possible responses. Pretraining learns to predict tokens across large corpora. Post-training changes which responses the same architecture tends to produce when prompted. It is not synonymous with RLHF: it also includes SFT, preference tuning and learning with a verifier."
      ],
      [
        "Different signals need different tools",
        "To teach a format or procedure, start with a demonstration (SFT). If several answers are valid but one is preferable, collect comparisons. If an outcome is machine-verifiable, such as a test of structured output, you can assign a reward without asking a rater to choose."
      ],
      [
        "Two recipes, not a mandatory formula",
        "InstructGPT uses SFT, comparisons, a reward model and PPO. Tülu 3 uses SFT, DPO and RLVR. They differ in cost and signal: many preferences are subjective, a verifier covers only what it can test, and improving the prompt or retrieval may outperform fine-tuning."
      ],
      [
        "Running example",
        "A fictional support assistant must cite a policy and ask a clarifying question when information is missing. Valid JSON, a genuine citation and suitable tone are different metrics. Start with a better prompt and policy retrieval, then train only for errors that persist."
      ]
    ],
    "formula": null,
    "lab": [],
    "prompt": "The assistant returns valid JSON but cites a policy that does not exist. What do you measure first?",
    "options": [
      "Percentage of valid JSON only",
      "Citation accuracy against the actual source material",
      "Average response length"
    ],
    "correct": 1,
    "feedback": [
      "Format does not measure source fidelity.",
      "Correct. Separate syntactic validity from whether the reference can be verified.",
      "Length cannot tell you whether the reference exists."
    ],
    "reading": [
      "manning",
      "intro",
      "instruct",
      "tulu"
    ]
  },
  {
    "id": "data",
    "title": "Data, SFT and preferences",
    "minutes": 27,
    "outcome": "Design a traceable dataset with a rubric, a split and reproducible labels.",
    "body": [
      [
        "Demonstration versus comparison",
        "In SFT, the policy learns from the reference completion tokens. A chat dataset can mask loss on context tokens; document which tokens are included. In preference tuning, retain the chosen and rejected answers to the same prompt. A pair tells you which is better in context, not that the winner is good in absolute terms."
      ],
      [
        "Write the rubric before collecting examples",
        "Define source fidelity, clarification and tone as distinct criteria. Allow ties, not assessable and disagreement instead of forcing a verdict. Include hard negatives that are fluent but misleading; record display order, annotator, provenance, rubric version and reason for the label."
      ],
      [
        "Split for the risk you actually face",
        "Deduplicate before splitting and group by prompt family, customer or time, depending on what must generalize. A near-identical paraphrase must not end up on the other side of the split. Use validation for choices and a frozen test set for the final estimate."
      ],
      [
        "Human and synthetic signals",
        "An explicit human correction is a strong label for that criterion. A session opened but not edited is at most weak evidence; a session never opened is AI-only. Track the original label, override and provenance separately. Do not rely on the same synthetic judge for both training and evaluation."
      ]
    ],
    "formula": "L_SFT = − Σ log πθ(yₜ | x, y<t)  ·  sum over supervised tokens",
    "lab": [],
    "prompt": "Two near-identical templates are randomly split between train and test. What is the best fix?",
    "options": [
      "Group by template family and split again",
      "Increase the evaluation temperature",
      "Count each copy as an independent vote"
    ],
    "correct": 0,
    "feedback": [
      "Correct. The family is the unit through which information can leak.",
      "That changes response sampling but does not remove contamination.",
      "Copies inflate apparent coverage and confidence."
    ],
    "reading": [
      "sft",
      "prefs",
      "instruct",
      "tulu",
      "data"
    ]
  },
  {
    "id": "reward",
    "title": "Reward models: from comparisons to scores",
    "minutes": 28,
    "outcome": "Calculate a preference probability and recognize when the score is a biased proxy.",
    "body": [
      [
        "Bradley–Terry",
        "Give each response a scalar score r(x,y). The probability that the chosen answer wins is the sigmoid of the score difference. Training lowers the log loss of observed pairs; you do not need absolute human scores. Adding the same constant to both scores does not change the comparison."
      ],
      [
        "What a pair cannot identify",
        "A reward model can learn that ‘longer’ means ‘better’ if length correlates with labels or candidate quality. The score is not a reading of genuine intent. Compare otherwise equivalent answers of different lengths, alternate their order and check for cases where a longer but incorrect answer wins."
      ],
      [
        "Three different objects",
        "A reward model gives a response a score; a value model estimates expected return from a state under a policy; an LLM judge is an evaluation procedure that can give a score or preference. They can share an architecture while learning different quantities."
      ],
      [
        "Test before optimizing",
        "Measure agreement with independent reviewers on separate data, by criterion and subgroup. Look beyond aggregate accuracy to calibration. Keep a human check independent of the reward used in training: the reward is not the final KPI."
      ]
    ],
    "formula": "P(w ≻ l | x) = σ(rw − rl)   ·   loss = −log P(w ≻ l | x)",
    "lab": [
      "bt"
    ],
    "prompt": "Scores change from (2, 1) to (12, 11). What happens to the pairwise probability?",
    "options": [
      "It becomes almost 1",
      "It falls",
      "It stays the same"
    ],
    "correct": 2,
    "feedback": [
      "The sigmoid uses the difference, not the higher score alone.",
      "The difference remains +1.",
      "Correct: σ(1) ≈ 0.731 in both cases."
    ],
    "reading": [
      "rm",
      "instruct",
      "goodhart"
    ]
  },
  {
    "id": "rl",
    "title": "Policy gradients, PPO and KL",
    "minutes": 43,
    "outcome": "Read the sign of the advantage, understand clipping and distinguish the two reference policies.",
    "body": [
      [
        "From reward to an update",
        "Sample a response from the current policy and observe a reward. Increase the probability of actions that did better than expected. In REINFORCE, the log-probability gradient is weighted by the return, often minus an action-independent baseline. The baseline reduces variance; it is not the reward."
      ],
      [
        "Small numbers, precise effect",
        "In a binary toy policy, if A was sampled with probability 0.30, the derivative of log π(A) with respect to the logit is 0.70. With reward 0.8 and baseline 0.5, the contribution is +0.21. With reward 0.2 it is −0.21. Real decoders generate sequences, and credit assignment is still approximate."
      ],
      [
        "PPO does not clamp the policy",
        "The PPO ratio uses the rollout policy, πold. The objective takes the smaller of ratio × A and clipped ratio × A. With positive A it caps the incentive for an excessively high ratio; with negative A it caps the benefit of an excessively low ratio. It is not a hard bound on the final ratio or KL."
      ],
      [
        "The other reference",
        "RLHF can penalize D_KL(πθ || πref) from a fixed reference model, often the SFT checkpoint. That is a different role from πold. A higher KL weight discourages leaving the reference in the regularized objective; it does not necessarily improve real quality. Test that independently."
      ]
    ],
    "formula": "A = R − b  ·  ρ = πθ(a|s)/πold(a|s)  ·  L_clip = min(ρA, clip(ρ,1−ε,1+ε)A)",
    "lab": [
      "pg",
      "ppo",
      "kl"
    ],
    "prompt": "With ρ=0.6, A=−1 and ε=0.2, what is the PPO term to maximize?",
    "options": [
      "−0.6",
      "−0.8",
      "0.8"
    ],
    "correct": 1,
    "feedback": [
      "−0.6 ignores the clipped term. Take the smaller, not the more favorable one.",
      "Correct: min(−0.6, −0.8) = −0.8.",
      "Multiplication by A keeps the sign negative."
    ],
    "reading": [
      "pg",
      "ppo",
      "reg",
      "instruct"
    ]
  },
  {
    "id": "dpo",
    "title": "DPO and direct alignment",
    "minutes": 32,
    "outcome": "Interpret DPO loss as a preference margin relative to a reference, not simply as a higher probability for the chosen answer.",
    "body": [
      [
        "Start from four log-probabilities",
        "For one prompt, take the log-probabilities of the chosen and rejected answers under the policy you are updating and under the fixed reference. Subtract the reference margin from the policy margin, multiply by β and apply a logistic loss."
      ],
      [
        "Why the reference matters",
        "If the policy favors the chosen answer by 1 nat but the reference already favored it by 2, the relative margin is −1. DPO is not saying the rejected response is more probable in absolute terms. It says the policy shifted the odds the wrong way relative to the reference."
      ],
      [
        "What you save and what you give up",
        "Vanilla DPO uses offline preference pairs without a separate learned reward model or online rollouts at each update. This makes coverage and quality of those pairs important. Collect candidates resembling outputs the model will actually produce and test out-of-distribution behavior."
      ],
      [
        "When to choose something else",
        "Compare SFT if you have demonstrations but few pairs, rejection sampling if you can afford to sample and filter, or RLVR if you have a reliable verifier. Use the same baseline and test set, and state your compute budget."
      ]
    ],
    "formula": "Δ = (logπθ(w)−logπθ(l)) − (logπref(w)−logπref(l))  ·  L_DPO = −log σ(βΔ)",
    "lab": [
      "dpo"
    ],
    "prompt": "Policy margin: +1. Reference margin: +2. β = 1. What is the DPO loss?",
    "options": [
      "About 0.31",
      "About 1.31",
      "Exactly 0"
    ],
    "correct": 1,
    "feedback": [
      "0.31 is what you get at Δ=+1. Here it is −1.",
      "Correct: −log σ(−1) ≈ 1.313.",
      "The absolute preference under the policy does not zero the relative loss."
    ],
    "reading": [
      "dpo",
      "direct",
      "tulu",
      "rejection"
    ]
  },
  {
    "id": "rlvr",
    "title": "RLVR, GRPO and verifiers",
    "minutes": 33,
    "outcome": "Design a verifier that rejects plausible-looking but wrong answers, then inspect group-relative advantages.",
    "body": [
      [
        "A verifiable reward",
        "RLVR uses an outcome you can compute, such as the exact numerical solution to a problem or the result of code tests in an authorized environment. ‘Verifiable’ does not guarantee validity: check the parser, edge cases and test coverage separately."
      ],
      [
        "GRPO is not the verifier",
        "GRPO is an optimizer. It samples several completions per prompt and constructs a relative advantage from the group’s rewards without training a separate critic in the original formulation. Equal rewards give no relative signal; a regularization term could still contribute an update."
      ],
      [
        "A concrete edge case",
        "If the target is 42 and the verifier accepts any string containing 42, then ‘the answer is not 42’ and ‘142’ both pass. Define a parsing contract, positive and negative cases, permitted equivalences and hidden tests. Check for unusable outputs that still satisfy the test."
      ],
      [
        "Use rewards for the right criteria",
        "You can verify schema validity and identifiable citations, then use sampled human reviews for criteria that resist automated testing, such as clarity and usefulness. Do not turn the verifier’s result into a complete evaluation of the model."
      ]
    ],
    "formula": "Aᵢ ≈ (Rᵢ − mean(R)) / (std(R) + δ)   ·   toy example, not the full GRPO loss",
    "lab": [
      "rlvr",
      "grpo"
    ],
    "prompt": "A rollout group earns [1,1,1,1]. What differential information does it provide?",
    "options": [
      "The fourth sample is best",
      "None from the group’s rewards",
      "Everyone has an advantage of +1"
    ],
    "correct": 1,
    "feedback": [
      "Order does not introduce information.",
      "Correct. The rewards are all equal to the mean.",
      "Reward and mean-centered advantage are different quantities."
    ],
    "reading": [
      "rlvr",
      "grpo",
      "tulu"
    ]
  },
  {
    "id": "synthetic",
    "title": "AI feedback, distillation and recipes",
    "minutes": 27,
    "outcome": "Distinguish synthetic demonstrations, AI preferences, automatic verification and product style.",
    "body": [
      [
        "Constitutional AI has two stages",
        "In the original work, a model critiques and revises responses using a set of principles, and the revisions feed a supervised stage. In the RL stage, preferences generated with model assistance train the reward model. A constitution makes criteria inspectable, but you still have to measure errors and conflicts."
      ],
      [
        "Three ways to synthesize data",
        "A teacher can generate SFT demonstrations, a judge can compare candidates for DPO or reward modeling, and a verifier can calculate a testable outcome. Distilling from a teacher also transfers its habits and mistakes. A judge can favor length, order or style, so its labels are not a sufficient success test."
      ],
      [
        "Character and tools",
        "A consistent voice is a product requirement, not a reason to reward tone over accuracy. For tool use, distinguish tool choice, arguments, actual results and behavior on failure. Use realistic fictional failures that contain no sensitive data."
      ],
      [
        "Study a real recipe",
        "Tülu 3 documents datasets, SFT→DPO→RLVR stages and benchmarks. Record checkpoint, dataset, reference policy, verifier, cost and evaluation suite. Published results do not carry over to your own domain without testing."
      ]
    ],
    "formula": null,
    "lab": [],
    "prompt": "The model and judge descend from the same teacher. How do you avoid circular evaluation?",
    "options": [
      "Use independent human labels and separate verifiers where applicable",
      "Run the same judge twice",
      "Select only cases the judge already approves"
    ],
    "correct": 0,
    "feedback": [
      "Correct. Keep provenance and inspect disagreements and failures.",
      "Two measurements of the same error do not become independent.",
      "That hides false positives and disagreements."
    ],
    "reading": [
      "aifeed",
      "tulu",
      "course",
      "eval",
      "synthetic",
      "product",
      "tools"
    ]
  },
  {
    "id": "eval",
    "title": "Evaluation and reward hacking",
    "minutes": 36,
    "outcome": "Recognize apparent improvements and specify a release gate you can actually test.",
    "body": [
      [
        "Set decision rules before seeing results",
        "Define a frozen suite, baseline, primary outcome, guardrail metrics and thresholds. Compare responses on the same prompts, randomize presentation for judges and break results down by stratum. Decide beforehand what to do if two measures diverge."
      ],
      [
        "Over-optimization",
        "More steps or more samples against an imperfect reward can raise the proxy while degrading out-of-distribution quality. In Gao et al., ‘ground truth’ is a separate reward model, not direct human opinion. This deliberately controlled setup isolates the phenomenon."
      ],
      [
        "Uncertainty and paired estimates",
        "A 60% win rate from 10 cases does not carry the same evidence as 60% from 1,000. Report wins, ties, losses, uncertainty and sample size. If baseline and candidate answer the same prompts, analyze paired differences. Related examples need grouping when resampling."
      ],
      [
        "A minimum test battery",
        "Include cases the AI did not flag, otherwise you cannot estimate false negatives. Retain the original judgments, human corrections and evidence. If the rubric or suite composition changes, reevaluate baseline and candidate before comparing scores."
      ]
    ],
    "formula": null,
    "lab": [
      "eval"
    ],
    "prompt": "Training reward rises, but the new model gets more citations wrong on the frozen test. What do you do?",
    "options": [
      "Release: training reward takes priority",
      "Pause, inspect the trade-off and use the predeclared thresholds",
      "Remove the difficult examples from the test"
    ],
    "correct": 1,
    "feedback": [
      "The reward is a proxy, not a release verdict.",
      "Correct. A breached guardrail needs a diagnosis before release.",
      "Editing the test after seeing results invalidates the comparison."
    ],
    "reading": [
      "eval",
      "goodhart",
      "over",
      "judge"
    ]
  },
  {
    "id": "capstone",
    "title": "Capstone: choose a pipeline",
    "minutes": 35,
    "outcome": "Produce a post-training plan with data, baseline, stop criteria and a falsifiable test.",
    "body": [
      [
        "Scenario",
        "A fictional support assistant must produce valid JSON, cite a policy that actually exists and ask a clarifying question rather than inventing missing details. You have 100 prompts with known families and two reviewers. You have no GPU for the first pass."
      ],
      [
        "Choose the smallest useful intervention",
        "Try better prompting and retrieval first, then measure remaining errors. If repetitive formatting errors dominate, collect demonstrations and consider SFT. If style varies while answers are factually sound, build rubric-based pairs. If citations and schema are deterministically checkable, use the verifier in evaluation first; propose RLVR only if its benefits justify the cost."
      ],
      [
        "Deliver six lines",
        "1. Behavior and success criterion. 2. Baseline. 3. Data provenance, rubric and split. 4. Selected method and alternative. 5. Release metrics and independent sample. 6. Failure mode, stop and rollback. Compare recipes against the same task and coverage."
      ],
      [
        "A falsifiable test",
        "Use the same grouped holdout for baseline and candidate. For example, improve correct and helpful answers without worsening citation accuracy. Agree on a threshold with reviewers before seeing results. Include a long but wrong answer and a short but correct one as controls."
      ]
    ],
    "formula": null,
    "lab": [],
    "prompt": "What would count as convincing evidence?",
    "options": [
      "Higher training reward without a baseline",
      "A paired comparison on the same holdout with independent checks",
      "A hand-picked successful demo"
    ],
    "correct": 1,
    "feedback": [
      "That does not establish that the desired behavior improved.",
      "Correct. Add thresholds, edge cases and a stop plan.",
      "That measures neither frequency of success nor regressions."
    ],
    "reading": [
      "tulu",
      "eval",
      "intro",
      "open"
    ]
  }
];

export const capstoneStudy = {
  description:"Synthetic experiment, same 60 held-out prompts. Predeclared rule: at least three more helpful answers than baseline, with no drop in correct citations. The judge score is diagnostic only.",
  headers:["Checkpoint","Judge /100","Helpful /60","Citations /60"],
  rows:[["Baseline",66,43,48],["A · DPO",88,51,42],["B · SFT",75,47,50]]
};
