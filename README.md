# Statistical Distributions Study App

> **BIOSTAT 615 Final Project — Interactive Web Application**  
> An educational, self-guided study tool for learning probability distributions, exploring the effects of changing parameters while observing corresponding R syntax, and comparing the probability distributions to one another.

---

*Live App URL*: `[https://<your-project-name>.vercel.app](https://statistical-distribution-student-st.vercel.app/)`

## Overview

The **Statistical Distributions Study App** is an interactive web application built with **React**, **Vite**, **TypeScript**, and **Recharts**. It is designed for undergraduate and graduate statistics students to explore a variety of probability distributions and learn through visualizations and simulations. 

Rather than presenting static formula sheets, the application emphasizes:
1. **Parameter Interpretation**: Dynamically observe how changing parameters affects center, spread, skewness, and tail behavior.
2. **Probability Reasoning**: Drag bounds or select tails to see exact regions shaded under the curve with real-time numeric calculations.
3. **Course-Facing R Code Callouts**: Every visual computation generates reactive base R code (e.g., `dnorm()`, `pnorm()`, `qnorm()`, `dbinom()`, `ppois()`, `dnbinom()`) with line-by-line syntax explanations.
4. **Probability Theorems**: The app explores several key probability principles through descriptions, mathematical formulas, and graphical visualizations.
5. **Distribution Comparisons**: Overlay different distributions on shared axes to explore phenomena such as Poisson vs. Negative Binomial overdispersion, Exponential vs. Gamma arrival waiting times, and Binomial-Poisson limits.
6. **Applied Scenario Flashcards**: Test conceptual model selection through applied scenarios and generate realistic R simulation inputs (e.g., `rpois()`, `rbinom()`).

---

## Covered Distributions (10 Total)

The application provides complete implementations for the following 10 distributions:

### Continuous Distributions
- **Normal (Gaussian)**: Location $\mu$, scale $\sigma > 0$
- **Exponential**: Rate $\lambda > 0$
- **Uniform (Continuous)**: Bounded interval $[a, b]$
- **Gamma**: Shape $\alpha > 0$, rate $\beta > 0$

### Discrete Distributions
- **Bernoulli**: Single trial binary success probability $p \in [0, 1]$
- **Binomial**: Number of successes in $n$ independent Bernoulli trials
- **Poisson**: Event counts in fixed intervals at rate $\lambda > 0$
- **Negative Binomial**: Number of failures before $r$ successes 
- **Geometric**: Number of failures before the 1st success
- **Uniform (Discrete)**: Equally likely discrete integers $a \le k \le b$ 

---

## Key Features

### 1. Explore Distributions Tab
- **Interactive Parameter Sliders**: Real-time reactive updates to plots and theoretical summary metrics (Mean $E[X]$, Variance $\text{Var}(X)$, Standard Deviation $\sigma$, Support).
- **Dynamic Probability Shading**:
  - Interval Probability: $P(a \le X \le b)$ with shaded region.
  - Left Tail: $P(X \le b)$ (CDF mode).
  - Right Tail: $P(X \ge a)$ 
  - Quantile / Percentile: Finds $x_p$ such that $P(X \le x_p) = p$ with reference lines.
- **Toggle Density vs. Cumulative**: Switch between PDF/PMF and CDF views.
- **Reactive Base R Code Box**: Syntax-highlighted R snippet updating in real time, with a one-click copy button and pedagogical explanation.

### 2. Compare Distributions Tab
- **Preconfigured Pedagogical Scenarios**:
  - *Central Limit Theorem*: Showing how sample averages from skewed populations converge to a Normal curve as $n$ grows.
  - *Law of Large Numbers*: Tracking how a running sample average stabilizes around the true population mean as observations accumulate.
  - *Normal Spread & Precision*: Visualizing how changing $\sigma$ alters curve width while preserving area $= 1$.
  - *Sum of Two Normal Distributions*:  Demonstrating closure under addition—means add ($\mu_1 + \mu_2$) and variances add ($\sigma_1^2 + \sigma_2^2$).
  - *Binomial vs. Poisson*: Demonstration of the Law of Rare Events.
  - *Poisson vs. Negative Binomial*: Illustrating overdispersion ($\text{Var} > \text{Mean}$) under matching means.
  - *Exponential vs. Gamma*: Comparing 1 arrival vs. $\alpha$ arrivals.

### 3. Concept Flashcards Tab
- **Scenario-Based Questions**: Multiple-choice prompts describing real-world experiments, clinical trials, and engineering situations.
- **Diagnostic Signal Highlighting**: Teaches students what keywords signal specific distributions.
- **R Simulation Generator**: Generates executable simulation snippets (e.g., `rbinom()`, `rpois()`) matching the scenario.
- **Progress & Score Tracking**: Keeps tally of correct vs. total attempted cards.
- **Review Filter**: Bookmark challenging scenarios to review later.

---

## Technology Stack

- **Framework**: React 18
- **Build Tool**: Vite 5
- **Language**: TypeScript 5 (Strict Mode)
- **Charting**: Recharts (Declarative SVG-based charts)
- **Statistical Engine**: Custom tested library + jStat
- **Icons**: Lucide React
- **Testing**: Vitest (Unit & Statistical correctness suite)
- **Deployment**: Vercel (Static SPA)

---

## Local Setup & Development

### Prerequisites
- Node.js (v18 or higher recommended; developed on Node v26)
- npm (v9 or higher)

### Installation
```bash
# Clone the repository
git clone <your-repository-url>
cd "615 project"

# Install dependencies
npm install
```

### Running the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to view the application with Hot Module Replacement (HMR).

### Running Automated Tests
```bash
npm test
```
Runs 17 unit tests verifying PDF, CDF, quantiles, interval bounds, parameter validation, and summary statistics across all 10 distributions.

### Production Build
```bash
npm run build
```
Typechecks via `tsc` and creates an optimized static build in the `dist/` directory ready for deployment.

---

## Deployment Instructions (Vercel)

This application is configured for zero-configuration deployment to **Vercel**:

1. Push your repository to **GitHub**:
   ```bash
   git add .
   git commit -m "feat: complete MVP for checkpoint"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Log in to [Vercel](https://vercel.com).
3. Click **Add New Project** and import your GitHub repository.
4. Framework Preset: **Vite** (auto-detected).
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Click **Deploy**. Vercel will provide your live public URL.

