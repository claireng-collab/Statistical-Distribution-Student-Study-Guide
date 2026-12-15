# Statistical Distributions Study App — Project Specification

> **Updated product direction (Dec 15, 2026):** The app opens to a Home page, with a hamburger dropdown for navigation to Home and the three learning sections. Compare Curves is now Compare Distributions and presents its teaching examples as a scrollable sequence with a table of contents. See the section requirements below for the updated layouts and interactions.
>
> **Implementation and deployment:** This project uses React and Vite as the primary implementation and will be deployed to Vercel. R Shiny is not the primary platform, but R remains the course context and the app will show corresponding R probability and simulation code. GitHub Pages will not be used for the live app or the main deployment.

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
- parameter description
- formula summary
- plot(s) showing distribution behavior
- summary statistics (mean, variance, support, parameter names)
- one general real-world scenario

## App Structure and Navigation
The app should have four destinations:

1. Home
2. Explore Distributions
3. Compare Distributions
4. Concept Flashcards

The app opens to Home. A hamburger button should open a dropdown navigation menu available from every destination, with links to Home and all three learning sections. Students should be able to return Home or move directly to any section from anywhere in the app.

The header subtitle should read “BIOSTAT 615 · Statistical Programming.” The footer should show “BIOSTAT 615 Final Project” without the “Interactive Web Application (Track A)” label.

### Home
Use a two-column layout on larger screens. The left side contains one large educational block headed “What is a probability distribution?” Give a brief, beginner-friendly explanation of what a distribution communicates to a student, then include one sentence distinguishing discrete outcomes from continuous measurements.

The right side contains three large, icon-bearing buttons linking to Explore Distributions, Compare Distributions, and Concept Flashcards. The layout should adapt to smaller screens without losing the content or navigation.

## Required App Sections

### 1) Explore Distributions
This should be the main learning surface.

Page flow and layout:
- The first task is selecting a distribution.
- List discrete distributions before continuous distributions, with Bernoulli first, and show the distribution type only once.
- Directly below the selector, show the selected distribution’s concept overview and application.
- Render the distribution’s probability function, expected-value formula, and variance formula as formatted mathematical notation in the concept overview.
- Show the formulas on the left side of the overview and a short description plus one general real-world scenario on the right. Do not show a common-use-cases list. Keep the existing discrete descriptions and use beginner-friendly descriptions for continuous distributions.
- Below that, show parameter sliders on the left and the distribution chart on the right on larger screens. Stack the controls and chart on smaller screens.
- Place the reactive R code callout below the chart and the summary statistics after the code callout.
- Keep the existing PDF/PMF and CDF view toggle in this section.
- Show a short explanation beneath the view toggle that updates for the selected view and distinguishes discrete PMF/CMF bars from continuous PDF/CDF curves.
- Label the cumulative view CMF for discrete distributions and CDF for continuous distributions. Show continuous CDFs as lines with the selected range filled beneath the curve.
- Mark the theoretical mean on PDF/PMF plots with a labeled vertical reference line, including when a discrete distribution’s mean falls between integer outcomes. Do not show the mean marker on the CDF view.
- Parameter controls should update the plot dynamically. Keep the interface interactive but not overwhelming.
- Include dynamic probability shading: users can set a probability range by adjusting bounds, and the selected region is shaded while the calculated probability is displayed.

Required probability features:
- support both left-tail probability commands and interval probability calculations
- allow the user to specify a lower bound and/or upper bound for a region of interest
- keep plot shading in sync with the selected mode: shade between both bounds for intervals, from the plot minimum to the upper bound for left tails, and from the lower bound to the plot maximum for right tails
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
- top: distribution selector
- directly below: concept overview and application
- main workspace: parameter/probability controls on the left; plot on the right, with the R code directly beneath it
- summary statistics below the plot and R code

For each distribution, the agent should define reusable logic for:
- parameter validation
- plotting function
- probability shading logic
- reactive probability calculation
- quantile calculation
- summary metrics
- formula metadata

### 2) Compare Distributions
This section teaches important distribution relationships through a scrollable sequence of examples, rather than a top-level preset selector.

Page structure and behavior:
- Begin with a brief overview of the section.
- Show a side table of contents with links to each concept section so students can jump to it.
- Present all concept sections in the page for students to explore by scrolling.
- Each concept section includes a short explanation, an appropriate chart, and interactive controls. Use consistent labels, colors, and axes where they aid comparison.
- Show PDF/PMF comparisons only. Do not include a CDF/CMF toggle on this page.
- Present the concepts in this order:
  1. Binomial versus Poisson
  2. Central Limit Theorem (CLT)
  3. Law of Large Numbers (LLN)
  4. The sum of two Normal distributions
  5. The effect of standard deviation on a Normal distribution
  6. Exponential versus Gamma
  7. Poisson versus Negative Binomial

Concept-specific interactions:
- **Binomial versus Poisson:** Let students adjust the Binomial sample size \(n\) and success probability \(p\). Link the Poisson rate to \(\lambda = n p\) so it remains the matching approximation.
- **CLT:** Let students choose any of the app’s 10 distributions as the source population and adjust sample size. Update one chart showing the distribution of many simulated sample averages, with a Normal curve overlay. Include a short prompt encouraging students to try the skewed Exponential distribution.
- **LLN:** Let students choose any of the app’s 10 distributions. Provide Run and Reset controls and chart the running sample average approaching the theoretical mean as observations accumulate.
- **Sum of two Normals:** Show two independent Normal component distributions and their resulting sum together. Let students adjust the mean and standard deviation of each component; show the sum’s theoretical mean and variance.
- **Normal standard deviation:** Overlay multiple Normal curves so students can compare the effect of different standard deviations at once. Allow the standard deviations to be adjusted.
- **Exponential versus Gamma:** Use a shared, adjustable rate for both distributions and let students adjust the Gamma shape, emphasizing the relationship between Exponential and Gamma with shape 1.
- **Poisson versus Negative Binomial:** Keep the means matched. Hold the Poisson rate fixed and let students adjust the Negative Binomial size/dispersion parameter, linking its success probability as needed to preserve the shared mean.

### 3) Concept Flashcards
This is a lightweight active-learning component, but it should primarily use real-world scenarios rather than abstract definition recall.

Begin the section with an overview such as: “Try It! Practice identifying which distribution should be used for each scenario described.”

Question bank and set flow:
- Maintain a curated bank of 50 realistic scenario cards, balanced overall with five cards for each of the 10 distributions.
- Present cards in sets of 10. Randomly select 10 unseen cards from the remaining bank without replacement; individual sets do not need to include one card per distribution.
- Do not repeat cards until all 50 have been used. Once the bank is exhausted, start a newly shuffled cycle.
- Require the student to answer all 10 cards before starting the next set.
- Track the score per set and reset it for each new set.
- Students can flag cards they do not understand. Keep flagged cards in a separate review mode.
- Preserve the current set, answers, and flags while navigating between app sections during the current session; reset them on a full browser reload.

Required flashcard logic:
- Ask: “Which probability distribution best models this random variable?”
- Each scenario should map clearly to one target distribution, and the answer should be multiple choice, not free text.
- After answering, reveal the correct distribution, a brief justification, diagnostic signals, R simulation code, and a graph for the scenario.
- The graph should visualize simulated sample values with the corresponding theoretical distribution overlaid, using a suitable discrete or continuous chart.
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
- hamburger dropdown navigation should be available on Home and all learning sections
- use responsive layouts for Home, comparison sections, controls, and charts
- use the existing blue/purple foundation with consistent, higher-contrast semantic accents to draw attention to important concepts, values, controls, and chart elements
- keep body text readable against its background; color should reinforce meaning and should not be the only way information is conveyed

The app should support a simple but polished learning flow:
1. Start on Home and choose one of the three learning sections, or navigate with the hamburger menu.
2. Select a distribution or concept.
3. Adjust parameters or run a simulation.
4. Observe the curve, comparison, or probability region change.
5. Read the explanation and view the matching R code where applicable.

## Correctness and Validation
Correctness should be checked in three ways:
1. visual verification: the plot, shaded region, parameter controls, and explanation all match the selected distribution and bounds
2. automated JavaScript/TypeScript tests: verify probabilities, quantiles, distributions, and parameter defaults
3. cross-validation: compare a representative set of app calculations with trusted R outputs where appropriate

Recommended validation tasks:
- verify probability calculations satisfy 0 <= P <= 1 for valid bounds
- verify interval probabilities for both discrete and continuous distributions
- verify that displayed R code exactly matches the selected distribution and parameter values
- verify the CLT and LLN simulations show their stated theoretical behavior
- verify each flashcard graph matches its scenario parameters and overlays simulated values with the corresponding theoretical distribution
- verify flashcard sets contain 10 unique unseen cards, require all answers before advancing, and track scores and flags as specified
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
The required scope is the full app described in this document: all 10 distributions, the Home page and three learning sections, probability shading, reactive R code examples, interactive distribution comparisons, and the 50-card scenario-based flashcard bank with randomized sets and simulation graphs.

A working R Shiny implementation is not required for the final React submission. It may be pursued only as an optional stretch prototype after the React application is complete.

Recommended stretch goals:
- additional simulation-based teaching tools beyond the required CLT and LLN examples
- flashcard difficulty tags or other filtered-deck options
- more advanced comparison views or richer annotation
- an optional R Shiny prototype, if time permits

These features should not block the required core experience.

### App architecture
The project should use modular, maintainable pieces. Recommended structure:

- `src/main.jsx` or `src/main.tsx`
- `src/App.jsx` or `src/App.tsx`
- `src/components/`
  - `Home.tsx`
  - `ExploreDistribution.tsx`
  - `CompareDistributions.tsx`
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
  - `simulation.ts`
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
- the app opens to Home and provides navigation from every section to Home and the three learning sections
- Home contains one plain-language probability-distribution explanation, a sentence distinguishing discrete and continuous distributions, and three icon-bearing section buttons
- semantic accent colors are used consistently to emphasize important information across all sections while maintaining readable text contrast
- each distribution includes an explanatory panel and interactive parameter controls
- each Explore panel supports dynamic probability shading across a user-selected range
- each Explore panel includes a React-generated R code callout that matches the slider values and selected calculation
- Explore marks the theoretical mean on PDF/PMF plots and retains its CDF view
- Compare Distributions presents the seven specified concepts in a scrollable page with an overview, side table of contents, appropriate controls, and PDF/PMF-only visualizations
- the CLT, LLN, and distribution-comparison controls preserve the parameter relationships specified in this document
- flashcards contain scenario-based distribution choice questions rather than abstract memorization prompts
- flashcards use the requested prompt, a 50-card bank balanced across the 10 distributions, and randomized sets of 10 unseen cards
- flashcards require all answers before advancing, score each set, provide a separate flagged-card review mode, and preserve progress across in-app navigation for the current session
- answered flashcards reveal the correct answer, explanation, R simulation code, and a graph of simulated values with the theoretical distribution overlaid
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

### Milestone 2: Home and Explore sections
- build the Home page and shared hamburger navigation
- build distribution selector and parameter controls
- implement plot and summary panels
- add dynamic probability shading and calculation logic
- mark the theoretical mean on PDF/PMF plots
- add the R code callout beneath the plot
- verify all distributions work correctly

### Milestone 3: Compare Distributions section
- build the scrollable concept sections and side table of contents
- implement the seven specified comparisons and simulation demonstrations
- implement section-specific controls and preserve required parameter relationships
- verify plots and interpretations are statistically correct

### Milestone 4: Concept Flashcards section
- create the 50-card scenario-based question bank
- implement multiple-choice answer flow
- reveal the correct answer, explanation, R simulation code, and matching graph
- implement randomized sets, per-set scoring, flagged-card review, and in-session progress

### Milestone 5: Nov 23 checkpoint
- confirm the React app loads successfully
- demonstrate initial React/Vite setup and app navigation
- include as many complete Explore distributions and probability calculations as feasible
- demonstrate at least one distribution-comparison workflow and basic flashcards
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
