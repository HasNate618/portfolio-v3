---
title: PartCraft
type: project
route: /projects/partcraft
description: A QLoRA fine-tune of Qwen3.5-4B on a 2,578-conversation training set, writing editable CadQuery programs from plain-English 3D-printing requests.
priority: start-here
tags: [fine-tuning, qlora, cad, cadquery, local-ai, evaluation]
related: [index.md, clank.md, campus.md, ../skills.md, ../local-ai.md]
onThisPage: [tl;dr, What I built, How it works, Results, Data and training, Limits]
id: partcraft
dates: "Nov 2026 to present"
role: solo
status: active
rank: featured
updated: 2026-12-14
---
# PartCraft

I fine-tuned Qwen3.5-4B with QLoRA to write editable CAD code from a plain-English 3D-printing request. A request can look like "a wall-mounted coat peg, 60 mm back plate, two screw holes". The model answers with a CadQuery program, which is Python that builds a 3D CAD model. I run the program on OpenCascade, which gives me a solid I can measure when the program works and a failure when it doesn't. PrusaSlicer then checks whether that solid can be printed.

I use those same checks when I pick training examples and when I score the model, so another AI model isn't grading the output.

```figure
src: /projects/partcraft-hero.webp
width: 1600
height: 604
alt: Three cards, each with a held-out prompt and a line drawing of the part made for it: a wall-mounted coat peg with a round back plate and two screw holes, an open desk box, and a round spacer for a 5 mm bolt with a flat along its side.
caption: Three held-out prompts with their renders: a wall-mounted coat peg, an open desk box, and a round spacer for a 5 mm bolt.
```

## tl;dr

- On 150 cases kept out of training, the base model made a working part on 4 of them ({{stat:partcraft.baseExec}}), and the fine-tuned model made one on 80 ({{stat:partcraft.executable}}).
- {{stat:partcraft.printReady}} of the tuned model's parts were print-ready end to end, against {{stat:partcraft.basePrint}} for the base model.
- The model works in a loop with two tools, `build` and `edit`, and gets the check results back after each build, for up to 4 tool calls.
- The training set is {{stat:partcraft.conversations}} conversations written by a larger teacher model, and only turns that led to a part that passed the checks were kept.
- Training ran on two rented NVIDIA A16 cards and cost about $40 of GPU rental, within a $60 budget.

## What I built

I wrote the pipeline that collected and checked the training data, the training code, the harness that runs and judges the programs, and the local web dashboard. The weights, the LoRA adapter and the training data are on Hugging Face: [the model](https://huggingface.co/hasnate/qwen3.5-4b-partcraft-cad) and [the dataset](https://huggingface.co/datasets/hasnate/partcraft-cad).

## How it works

```diagram partcraft
alt: A plain-English request goes to the fine-tuned Qwen3.5-4B model, which calls build or edit to write a CadQuery program. The harness runs the program, OpenCascade measures the solid and a pinned PrusaSlicer profile checks whether it can be printed. The check results go back to the model, which can try again, up to 4 tool calls.
```

The model works in a loop with two tools:

1. `build` submits a complete CadQuery program.
2. `edit` changes one part of the current program and rebuilds it.

After a build, the harness runs the program and tells the model whether it passed, along with the size, the volume, and whether the solid is valid and watertight. The model can try again from that, up to 4 tool calls. A part counts as accepted only when the harness says so.

Each program runs in a separate process with limits. OpenCascade measures the solid, and PrusaSlicer checks whether it can be printed. The training examples use this same loop.

## Results

The 150 test cases are 79 casual requests and 71 that include dimensions. Each model got one attempt per case, and up to 4 tool calls.

- Base Qwen3.5-4B: {{stat:partcraft.baseExec}} execute (4/150), {{stat:partcraft.basePrint}} print-ready (4/150).
- PartCraft v2: {{stat:partcraft.executable}} execute (80/150), {{stat:partcraft.printReady}} print-ready (72/149).
- Teacher (DeepSeek V4.1 Flash): 88.0% execute (132/150), 85.1% print-ready (126/148).

Executes means the program ran and produced one valid solid. Print-ready means that solid also passed the slicer check. The teacher is the larger model that wrote most of the training data, and it's in the table for comparison. It ran with different settings: temperature 0.0 and low reasoning effort, while the 4B models ran at 0.6.

On the same cases, the fine-tuned model was 50.7 points ahead of the base model on execution. It succeeded on 79 cases the base model missed, and missed 3 that the base model got. The 95% confidence interval is [+42.0, +59.3] points.

```figure
src: /projects/partcraft-failures.webp
width: 1800
height: 820
alt: Stacked bars of the 150 held-out cases for the base Qwen3.5-4B and PartCraft v2. The base model executes 4 and fails 96 times by inventing an API. PartCraft v2 executes 80, invents an API 5 times, and has 32 cases with no valid solid.
caption: Where the failures went on the 150 held-out cases, one attempt each. Green is the part that ran.
```

The failures changed too. The base model usually fails before it builds any geometry, often by calling a CadQuery function that doesn't exist, and that happened 96 times. After fine-tuning it happens 5 times. What's left is mostly broken solids, meaning empty, split in pieces or not watertight: 32 of them, up from 5. I'd spend the next pass on those.

## Data and training

A larger teacher model went through that loop on requests picked by a deterministic sampler over part categories and constraints. I ran and checked every program it wrote. A turn only became a training example if it led to a part that passed. I didn't scrape CAD code for this.

```figure
src: /projects/partcraft-training-parts.webp
width: 1600
height: 1240
alt: Four isometric line drawings of parts from the training data, each under its request: a bike stand for "My bike keeps falling over in the garage.", a wall plate with four cable channels for "Something to keep my cables tidy on the wall.", a shallow soap dish with ridges for "A shallow dish for my soap bar by the sink.", and a pulley wheel with a hub for "A pulley wheel with a hub so it spins on a fixed axle."
caption: Four parts from the training data, drawn from the teacher's CadQuery programs. Each one ran as one valid solid and passed the slicer check.
```

- Base model: Qwen3.5-4B.
- Method: QLoRA fine-tune (LoRA on a 4-bit copy of the base model), 2 epochs.
- Training data: {{stat:partcraft.conversations}} conversations, 2,204 of which fit the 24,576-token budget, for 17.2M trained tokens.
- Hardware: rented 2x NVIDIA A16 (16 GB each), about 28 hours for the main training run.
- Cost: about $40 of GPU rental in total, within a $60 budget.
- Released files: GGUF files (Q8_0 and Q4_K_M) and the LoRA adapter.

The A16 was the largest card the account credit would rent, which is also why context stopped at 24,576. Training hit a few bugs that didn't show up in the loss curve, and I spent a lot of time tracking those down.

I tried one more training pass, where the fine-tuned model learned from its own successful attempts. I couldn't tell that it helped, so the released model is the first fine-tune.

## Limits

- A program can run and still not be the part that was asked for. "Executes" means one valid solid, not that every dimension matches the request. Only 19 of the 71 dimensioned test cases had dimension checks, so I don't report a geometry score.
- Print-ready means it slices with one pinned PrusaSlicer profile on a 250 x 210 x 210 mm bed. I didn't print the parts.
- One connected solid per request. Requests that need an assembly are refused.
- Text only. I didn't train or test it on images.
- One training run, and one attempt per case, so I don't know how much the numbers would move if I ran it again.
- Context length stopped at 24,576 tokens, because that was the most that fit on a 16 GB card.
