# Statistical Distributions Study App — Project Specification

> **Revised implementation plan:** This project will use React and Vite as the primary implementation. The app will be deployed to Vercel. R Shiny is not the primary platform, but R remains the course context and the app will show the corresponding R probability/code syntax. GitHub Pages will not be used for the live app or the main deployment.

## Purpose
This project is an educational React/Vite web app for exploring statistical distributions used in introductory and intermediate statistics courses. The app is designed as a study guide and self-learning tool for undergraduate and graduate students. It emphasizes visual intuition, parameter sensitivity, probability calculations, and quick concept checks rather than heavy statistical analysis.

The app should be responsive, deployable on Vercel, and easy to run locally with Node.js. An R Shiny implementation may be considered only as an optional stretch prototype after the React requirements are complete.

## Target Audience
- Undergraduate students learning foundational probability and distributions
- Graduate students reviewing distributions in applied statistics or data science
- Instructors looking for a teaching supplement or live demo tool

## Core Learning Goal
Students should be able to:
- understand what a distribution represents and when it is appropriate
- see how parameters affect shape, center, spread, and tail behavior
- compare distributions visually and quantitatively
- compute and interpret probabilities and quantiles for a selected range
- connect statistical models to realistic scenarios and decision-making
- review and test conceptual understanding through scenario-based flashcards and short quizzes

## Goal and Users
The primary user group is students learning probability and statistical distributions in an undergraduate or graduate course. The app is intended to support self-guided learning and light classroom discussion. It should help students answer practical questions such as:
- Which distribution matches this data-generating process?
- How does changing a parameter affect shape, spread, and tail behavior?
- What is the probability of a value falling in a given interval?
- How do two distributions differ in interpretation and use?

Secondary users may include instructors who want a visual teaching aid or a study supplement for recitation or office hours.

## Statistical Method and Teaching Focus
The app is not simply a catalog of formulas. It is a teaching tool centered on three core statistical competencies:
1. Parameter interpretation: how the value of a parameter changes the distribution
2. Probability reasoning: how to compute and interpret probabilities and quantiles for a selected range
3. Model choice: how to recognize which distribution fits a real-world process or scenario

The app should emphasize conceptual differences among distributions rather than only mathematical notation. Students should be able to compare distributions side by side and connect those differences to the structure of the data-generating process.

## Checkpoint Plan (Nov 23)
The project should be organized around a clear checkpoint milestone. By Nov 23, the essential project must be functioning and demonstrably usable.

Minimum viable checkpoint requirements:
- the app loads successfully in a browser
- all 10 distributions are included in the app
- the Explore tab works for at least the core distributions and supports parameter changes
- the probability shading feature is implemented for at least the major continuous and discrete distributions
- a reactive R code callout is visible beneath the plot and updates with the selected parameters
- the Compare Curves tab supports at least a few key distribution comparisons
- the flashcards tab works in basic multiple-choice scenario mode with feedback and explanation
- documentation includes setup steps and hosting information

A project should be considered successful by the checkpoint if the app is usable for instruction and demonstrates the main learning goals, even if a few polish features are still being refined.

## Distribution Coverage
The app must highlight the following distributions:
- Bernoulli
- Binomial
- Poisson
- Negative binomial
- Geometric
- Normal
- Exponential
- Uniform (continuous)
- Uniform (discrete)
- Gamma

Each distribution should have:
- a short definition/explanation
- common use cases
- parameter description
- formula summary
- plot(s) showing distribution behavior
- summary statistics (mean, variance, support, parameter names)
- one or more example scenarios

## App Structure
The app should include three tabs:

1. Explore Distributions
2. Compare Curves
3. Concept Flashcards

## Required Tabs

### 1) Explore Distributions
This should be the main learning surface.

Recommended behavior:
- User selects one distribution from a sidebar or tab drop-down
- A panel displays:
  - distribution overview
  - formula and notation
  - assumptions and use cases
  - parameter controls
  - distribution plot
  - CDF or cumulative plot (optional but recommended)
  - summary card showing mean, variance, support, and parameter values
  - short worked example
- Parameter controls should update the plot dynamically
- The interface should feel interactive but not overwhelming
- The app must include Dynamic Shading for Probabilities: users can set a probability range by dragging sliders or choosing lower and upper bounds, and the exact region under the curve is shaded while the calculated probability is displayed

Required probability features:
- support both left-tail probability commands and interval probability calculations
- allow the user to specify a lower bound and/or upper bound for a region of interest
- display the shaded region explicitly on the plot
- show the numeric probability value in plain language, such as: "P(a <= X <= b) = 0.372"
- show the corresponding quantile if the user chooses a cumulative probability threshold

Required code-callout behavior:
- directly beneath the graphic, include a callout box with a base R code block that updates reactively with the selected parameters and bounds
- the code block should show the exact R commands needed to compute the selected probability or quantile
- the code should demonstrate the underlying distribution function, such as dnorm(), pnorm(), qnorm(), dbinom(), ppois(), etc., as appropriate
- the code snippet should be readable to a student learning the syntax rather than just a black-box output

Example pattern for the code callout:
- for a continuous distribution: `pnorm(upper, mean, sd) - pnorm(lower, mean, sd)`
- for discrete distributions: `pbinom(upper, size, prob) - pbinom(lower - 1, size, prob)`
- for quantiles: `qgamma(prob, shape, rate)` or `qnorm(prob, mean, sd)`
- the callout should clearly explain what each piece of the code is doing in one or two sentences

Recommended layout:
- left panel: distribution selector and parameter controls
- main panel: explanation, plots, probability shading, probability code callout, summary metrics, example

For each distribution, the agent should define reusable logic for:
- parameter validation
- plotting function
- probability shading logic
- reactive probability calculation
- quantile calculation
- summary metrics
- formula metadata

### 2) Compare Curves
This tab should let students compare the behavior of multiple distributions side by side.

Recommended behavior:
- User chooses one or more distributions from a multi-select control
- User picks the plot type:
  - PMF/PDF overlay
  - CDF overlay
  - probability comparison at a selected point
- User sets relevant parameters for each selected distribution
- Results update instantly

Best practice:
- Keep the visual comparison to a small number of distributions at once
- Use consistent axes when possible
- Distinguish curves using color and labels
- Provide a brief interpretation text beneath the plot

Example comparison tasks:
- compare Poisson and negative binomial under different means/dispersion settings
- compare exponential and gamma at different rate and shape values
- compare discrete distributions (Bernoulli, binomial, Poisson) on one plot
- compare normal, uniform, and exponential under chosen parameters

### 3) Concept Flashcards
This is a lightweight active-learning component, but it should primarily use real-world scenarios rather than abstract definition recall.

Recommended functionality:
- card deck of realistic statistical scenarios tied to the distributions
- each card asks the user to choose the best matching distribution from a small set of options
- after submission, the app reveals the correct answer and explains why it fits the scenario
- the explanation should connect the scenario to the distribution’s assumptions, parameter structure, and interpretation
- the app should generate realistic simulation inputs based on the scenario using the correct distribution and the scenario parameters
- example: for a scenario about number of defects per inspection unit, the app generates `rpois(n = 100, lambda = 3)` or equivalent input values as a worked example
- option to mark a card as “favorite” or “need review”
- short quiz mode with score tracking
- progress indicator for card completion

Required flashcard logic:
- each scenario should map clearly to one target distribution
- user answer should be multiple choice, not free text
- after clicking an answer, reveal the correct distribution, a brief justification, and the simulation inputs corresponding to the chosen scenario
- the scenario should show how the exact distribution would be parameterized in R, e.g. `rbinom(n, size, prob)`, `rpois(n, lambda)`, `rexp(n, rate)`, `rnorm(n, mean, sd)`
- the app should emphasize applied reasoning: what kind of outcome is being counted, timed, measured, or classified?

Recommended card categories:
- binary decisions, yes/no outcomes
- counts over a fixed interval
- waiting times until an event
- number of failures before a fixed number of successes
- symmetric measurement error or natural variation
- equally likely discrete or continuous outcomes
- positive skewed time or rate processes

This section should feel like a study aide, not a generic trivia tool. The questions should connect directly to the visual intuition developed in the other tabs and should train students to recognize when a distribution is appropriate in real applied situations.

## Design Principles
- Keep the app educational, not purely technical
- Prioritize clarity and visual readability over excessive complexity
- Use consistent labeling and parameter naming across distributions
- Make expert concepts feel approachable to beginners
- Balance plot interactivity with computational efficiency

## Interface and User Experience
The interface should be intentionally clear and relatively lightweight, with a balanced amount of sophistication. The project should not feel overloaded or overly animated.

Design preferences:
- clean, minimal layout with strong educational emphasis
- consistent sidebar controls across distributions
- readable plots with clear labels and legends
- direct access to probability calculations and code examples without extra navigation
- scenario flashcards that feel contextual and applied, not abstract

The app should support a simple but polished learning flow:
1. Choose a distribution or scenario
2. Adjust parameters
3. see the curve and probability region change
4. read the explanation and formula context
5. view the matching R code needed to reproduce the calculation

## Correctness and Validation
Correctness should be checked in three ways:
1. visual verification: the plot, shaded region, parameter controls, and explanation all match the selected distribution and bounds
2. automated JavaScript/TypeScript tests: verify probabilities, quantiles, distributions, and parameter defaults
3. cross-validation: compare a representative set of app calculations with trusted R outputs where appropriate

Recommended validation tasks:
- verify probability calculations satisfy 0 <= P <= 1 for valid bounds
- verify interval probabilities for both discrete and continuous distributions
- verify that displayed R code exactly matches the selected distribution and parameter values
- verify flashcards reveal the correct answer and a logical explanation
- verify unsupported parameter combinations show validation errors or safe defaults

At minimum, the project should include unit tests for probability, quantile, summary-statistic, and parameter-validation helpers. Tests should run locally and in CI before deployment.

## React/Vite Implementation Requirements

### Technology stack
- React
- Vite
- JavaScript or TypeScript (TypeScript is preferred)
- A charting library such as Recharts or Plotly for React
- A statistical library such as jStat, or well-tested custom implementations for the 10 distributions
- Vitest for unit testing
- React Testing Library for interaction tests
- CSS Modules or plain CSS for a lightweight, maintainable UI

The preferred default is a lean but polished setup. Dependencies should be limited to packages that materially improve statistical correctness or usability.

R is an important course-facing reference language: the app should dynamically display equivalent R expressions (for example, `pnorm()`, `qnorm()`, `dbinom()`, or `rpois()`), but R is not required to run the deployed React app.

### Scope and project boundaries
The required scope is the full app described in this document: all 10 distributions, three tabs, probability shading, reactive R code examples, and scenario-based flashcards.

A working R Shiny implementation is not required for the final React submission. It may be pursued only as an optional stretch prototype after the React application is complete.

Recommended stretch goals:
- simulation-based teaching tools showing repeated draws and convergence behavior
- law of large numbers or sampling variability demonstrations
- flashcard favorites, difficulty tags, or filtered decks
- more advanced comparison views or richer annotation
- an optional R Shiny prototype, if time permits

These features should not block the required core experience.

### App architecture
The project should use modular, maintainable pieces. Recommended structure:

- `src/main.jsx` or `src/main.tsx`
- `src/App.jsx` or `src/App.tsx`
- `src/components/`
  - `ExploreDistribution.tsx`
  - `CompareCurves.tsx`
  - `Flashcards.tsx`
  - `DistributionPlot.tsx`
  - `RCodeCallout.tsx`
- `src/data/`
  - `distributionCatalog.ts`
  - `flashcardBank.ts`
- `src/lib/`
  - `distributions.ts`
  - `probability.ts`
  - `plotting.ts`
  - `validation.ts`
- `src/styles/`
- `README.md`

### Reusable distribution model
The app should define a standard structure for each distribution so the interface remains consistent.

Suggested distribution metadata object:
- name
- family
- type (discrete/continuous)
- support
- parameter names
- parameter defaults
- mean formula
- variance formula
- density or mass function
- common examples
- description
- R probability and quantile function names

Suggested helper functions:
- `getDistributionMeta(name)`
- `computeDistributionStats(name, params)`
- `generatePlotData(name, params, xRange, pointCount)`
- `buildPlotData(name, params, plotType)`
- `validateParams(name, params)`
- `probabilityForInterval(name, params, lower, upper)`
- `quantileForProbability(name, params, probability)`
- `buildRCode(name, params, lower, upper, probability)`

## Deployment Plan
The live application should be deployed to Vercel as a React/Vite static web application. Vercel will provide the public URL and continuous deployment from GitHub.

GitHub remains the source-control and portfolio location. GitHub Pages is not required and should not be described as hosting the live app.

Deployment requirements:
- a Vite production build must complete successfully
- environment values must not contain secrets
- the Vercel project must deploy from the repository's main branch
- the README must contain the public Vercel URL and local setup instructions
- continuous deployment and a basic build/test command should be configured where possible

If a static landing page is later desired, it may be added separately, but it is not necessary for the core deliverable.

## Risks and Mitigations
The primary risks are statistical correctness, probability implementation complexity, and scope growth.

Statistical correctness risk:
- risk: the app may teach incorrect formulas, parameterization, or domain assumptions
- mitigation: centralize distribution metadata and formulas; use trusted references; test against known values and selected R outputs

Implementation risk:
- risk: implementing 10 distributions and probability functions in JavaScript may introduce numerical or type errors
- mitigation: use a reputable library where appropriate and unit-test boundary cases and named examples

Time risk:
- risk: the project may become too ambitious for the course timeline
- mitigation: reach a usable Nov 23 React checkpoint with the full data model and primary tabs, prioritizing correctness and readability. Additional features remain optional.

Deployment risk:
- risk: the app may be confused with a server-based R application
- mitigation: describe the implementation clearly as React/Vite on Vercel and treat R as a course-facing code reference rather than the runtime

## Acceptance Criteria
The implementation is successful if:
- the app contains all 10 target distributions
- all three tabs are present and usable
- each distribution includes an explanatory panel and interactive parameter controls
- each Explore panel supports dynamic probability shading across a user-selected range
- each Explore panel includes a React-generated R code callout that matches the slider values and selected calculation
- the comparison tab allows side-by-side curve comparison
- flashcards contain scenario-based distribution choice questions rather than abstract memorization prompts
- flashcards reveal the correct answer, explain why it is correct, and generate realistic R simulation inputs
- unit and interaction tests cover core calculations and UI behavior
- the app is responsive and visually coherent
- the final deployment is publicly accessible through Vercel

## Milestones for the Coding Agent

### Milestone 1: foundation
- create the React/Vite project structure
- configure TypeScript and test tooling
- define the distribution metadata model
- implement shared plotting and statistical helpers
- establish validation and test scaffolding

### Milestone 2: Explore tab
- build distribution selector and parameter controls
- implement plot and summary panels
- add dynamic probability shading and calculation logic
- add the R code callout beneath the plot
- verify all distributions work correctly

### Milestone 3: Compare Curves tab
- build multi-select comparison workflow
- implement overlay plots and parameter controls
- add interpretation text and validation
- confirm parameter and distribution logic are visually interpretable

### Milestone 4: Flashcards tab
- create a scenario-based question bank
- implement multiple-choice answer flow
- reveal the correct answer, explanation, and R simulation inputs
- add review/favorite logic and quiz scoring

### Milestone 5: Nov 23 checkpoint
- confirm the React app loads successfully
- demonstrate initial React/Vite setup and routing/tabs
- include as many complete Explore distributions and probability calculations as feasible
- demonstrate at least one Compare Curves workflow and basic flashcards
- document local setup and planned Vercel deployment

### Milestone 6: final deployment and documentation
- finish all 10 distributions and required tab behavior
- finalize README and usage instructions
- run tests and fix edge cases
- deploy to Vercel and verify the production build

## Implementation Guidance for the Coding Agent
- Prefer modular React components and centralized distribution logic
- Keep statistical and UI logic separated
- Use consistent parameter and control names across distributions
- Design flashcard content to reinforce concepts shown in the plots
- If time is limited, prioritize statistical correctness and the Explore tab over extra visual flourishes
- Do not add R or Shiny deployment requirements unless they are specifically restored as stretch goals

## Final Recommendation
React/Vite with Vercel is the primary implementation. It provides a modern, standalone educational app whose interactive UI can run entirely in the browser. R remains relevant as a course-facing teaching reference in the generated code callouts and flashcard examples. R Shiny should be considered only as an optional later prototype rather than part of the final hosting plan.

## Deliverables Expected from the Build
- working React/Vite app with the three required tabs
- complete support for the 10 distributions
- probability and quantile calculations with dynamic plots
- dynamic R code examples for probability and simulation syntax
- project README with setup, testing, and Vercel deployment instructions
- publicly deployed Vercel URL
- source code organized for maintainability

## Summary
The project should be built as an educational statistical distributions app that helps students understand probability distributions visually and conceptually. The React/Vite implementation should be interactive, concise, and pedagogically clear, with the Explore and Compare tabs supporting visual learning and the Flashcards tab reinforcing active recall.
