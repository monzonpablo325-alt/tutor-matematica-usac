# Spanish-language math tutor for USAC engineering students

This independent prototype explores a way to make guided math practice available to students in introductory engineering courses at the Universidad de San Carlos de Guatemala (USAC). The first version focuses on basic algebra. Students can work through practice problems in Spanish, ask for progressively more specific hints, and get feedback on their answers.

The tutor uses eight original exercises on linear, quadratic, and rational equations and checks numeric answers with exact rational arithmetic. It can identify incomplete solution sets and values excluded by a denominator. The demo runs with Node.js 22 or later and a browser. The browser generates all feedback locally and keeps practice progress in memory for the current page.

## Inicio rápido para estudiantes

1. Abre una terminal en la carpeta del proyecto y ejecuta `node scripts/servidor.mjs`.
2. Abre [el tutor](http://127.0.0.1:8080) en el navegador.
3. Elige un ejercicio y escribe los valores que encontraste, por ejemplo `1/2` o `-2, 3`. También puedes escribir `sin solución` cuando corresponda. Si te atoras, pide una pista y vuelve a intentarlo.

## Reproduce the demo and inspect the evidence

Run the automated checks from the repository root. The command uses Node's built-in test runner.

```sh
node --test prueba/tutor.test.mjs
```

- Read the exercise statements, worked solutions, and hint sequences in [the practice set](data/ejercicios.json).
- Inspect the example inputs and expected responses in [the evaluation cases](data/casos.json).
- Trace how the tutor interprets answers, compares rational values, and selects feedback in [the tutor module](src/tutor.mjs).
- Check which behavior the test suite verifies in [the automated tests](prueba/tutor.test.mjs).

For a manual check, choose the exercise `3x − 12 = 0` and click **Pedir pista** twice. The first hint points to the constant term and the second points to division by the coefficient of `x`. Submit `-4` to see feedback for a wrong answer, then `4` to see the confirmation. Compare the responses with `lineal-entera` in the practice set and evaluation cases.

The automated suite checks 23 answer cases and checks that each exercise has a unique ID, an explanation, progressive hints, and at least one correct-answer case. The test results describe the behavior of the software on these examples.

## What remains to evaluate

The project asks whether guided, Spanish-language practice could help students work through foundational math with more independence. Establishing that would require an evaluation with students using suitable consent, authorization, and data protection. A pilot could compare performance on equivalent pre- and post-practice questions and have an educator review the quality of the hints and feedback.

A later experiment could compare Claude-generated guidance with the local tutor using the same practice cases. Mathematical accuracy, fidelity to authorized course materials, time per response, and cost per practice session would all be measured during that experiment. The current baseline gives reviewers a concrete implementation against which to compare future results.

## Review prompt for Claude

> Review this repository as an independent prototype reviewer. Run `node --test prueba/tutor.test.mjs` and inspect the tutor module, exercise set, and evaluation cases. If you can open a browser, replay one session with sequential hints and both an incorrect and a correct answer. Cite the files, cases, and commands that support each conclusion. State which behavior you directly verified, what the test cases cover, and what further evidence you would need to assess Claude integration, operating costs, institutional adoption, or improvements in student learning.
