# Statistical Distributions Study App

> **BIOSTAT 615 Final Project — Track A (Interactive Web Application)**  
> An educational, self-guided study tool for mastering probability distributions, parameter intuition, probability calculations, and corresponding R syntax.

---

## 🌟 Overview

The **Statistical Distributions Study App** is an interactive web application built with **React**, **Vite**, **TypeScript**, and **Recharts**. It is designed for undergraduate and graduate statistics students to explore data-generating processes visually and quantitatively.

Rather than presenting static formula sheets, the application emphasizes:
1. **Parameter Interpretation**: Dynamically observe how changing parameters affects center, spread, skewness, and tail behavior.
2. **Probability Reasoning**: Drag bounds or select tails to see exact regions shaded under the curve with real-time numeric calculations.
3. **Course-Facing R Code Callouts**: Every visual computation generates reactive base R code (e.g., `dnorm()`, `pnorm()`, `qnorm()`, `dbinom()`, `ppois()`, `dnbinom()`) with line-by-line syntax explanations.
4. **Distribution Comparisons**: Overlay multiple distributions on shared axes to explore phenomena such as Poisson vs. Negative Binomial overdispersion, Exponential vs. Gamma arrival waiting times, and Binomial-Poisson limits.
5. **Applied Scenario Flashcards**: Test conceptual model selection through applied scenarios and generate realistic R simulation inputs (e.g., `rpois()`, `rbinom()`).

---

## 📊 Covered Distributions (10 Total)

The application provides complete implementations for all 10 required distributions:

### Continuous Distributions
- **Normal (Gaussian)**: Location $\mu$, scale $\sigma > 0$, symmetric empirical rule.
- **Exponential**: Rate $\lambda > 0$, memoryless continuous waiting time.
- **Uniform (Continuous)**: Bounded interval $[a, b]$, maximum entropy flat density.
- **Gamma**: Shape $\alpha > 0$, rate $\beta > 0$, wait time for $\alpha$ Poisson arrivals.

### Discrete Distributions
- **Bernoulli**: Single trial binary success probability $p \in [0, 1]$.
- **Binomial**: Number of successes in $n$ independent Bernoulli trials.
- **Poisson**: Event counts in fixed intervals at rate $\lambda > 0$ (equidispersion).
- **Negative Binomial**: Number of failures before $r$ successes (overdispersion modeling).
- **Geometric**: Number of failures before the 1st success (discrete memoryless).
- **Uniform (Discrete)**: Equiprobable discrete integers $a \le k \le b$ (e.g., fair dice).

---

## 🚀 Key Features

### 1. Explore Distributions Tab
- **Interactive Parameter Sliders**: Real-time reactive updates to plots and theoretical summary metrics (Mean $E[X]$, Variance $\text{Var}(X)$, Standard Deviation $\sigma$, Support).
- **Dynamic Probability Shading**:
  - Interval Probability: $P(a \le X \le b)$ with shaded region.
  - Left Tail: $P(X \le b)$ (CDF mode).
  - Right Tail: $P(X \ge a)$ (Survival probability).
  - Quantile / Percentile: Finds $x_p$ such that $P(X \le x_p) = p$ with reference lines.
- **Toggle Density vs. Cumulative**: Switch between PDF/PMF and CDF views.
- **Reactive Base R Code Box**: Syntax-highlighted R snippet updating in real time, with a one-click copy button and pedagogical explanation.

### 2. Compare Curves Tab
- **Preconfigured Pedagogical Scenarios**:
  - *Poisson vs. Negative Binomial*: Illustrating overdispersion ($\text{Var} > \text{Mean}$) under matching means.
  - *Exponential vs. Gamma*: Comparing 1 arrival vs. $\alpha$ arrivals.
  - *Normal Spread & Precision*: Visualizing how changing $\sigma$ alters curve width while preserving area $= 1$.
  - *Binomial vs. Poisson*: Demonstration of the Law of Rare Events.
- **Overlay Plots**: Color-coded curves on a common horizontal axis.
- **Dynamic Parameter Tweaking**: Adjust parameters per curve to observe divergence.

### 3. Concept Flashcards Tab
- **Scenario-Based Questions**: Multiple-choice prompts describing real-world experiments, clinical trials, and engineering situations.
- **Diagnostic Signal Highlighting**: Teaches students what keywords signal specific distributions.
- **R Simulation Generator**: Generates executable simulation snippets (e.g., `rbinom()`, `rpois()`) matching the scenario.
- **Progress & Score Tracking**: Keeps tally of correct vs. total attempted cards.
- **Review Filter**: Bookmark challenging scenarios to review later.

---

## 🛠️ Technology Stack

- **Framework**: React 18
- **Build Tool**: Vite 5
- **Language**: TypeScript 5 (Strict Mode)
- **Charting**: Recharts (Declarative SVG-based charts)
- **Statistical Engine**: Custom tested library + jStat
- **Icons**: Lucide React
- **Testing**: Vitest (Unit & Statistical correctness suite)
- **Deployment**: Vercel (Static SPA)

---

## 💻 Local Setup & Development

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

## ☁️ Deployment Instructions (Vercel)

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

*Live App URL*: `https://<your-project-name>.vercel.app` *(add URL after Vercel deployment)*

---

## 📋 Checkpoint Status (Nov 23, 2026)

| Milestone Requirement | Status | Details |
|-----------------------|--------|---------|
| App loads successfully | **Working** | Vite dev & production build verified |
| All 10 distributions included | **Working** | Full metadata, PMF/PDF, CDF, quantiles, and parameters |
| Interactive Explore tab | **Working** | Real-time slider controls and dynamic graph rendering |
| Probability shading | **Working** | Intervals, left-tail, right-tail, and quantiles shaded |
| Reactive R code callout | **Working** | Base R snippets dynamically update with bounds and parameters |
| Compare Curves tab | **Working** | Multi-curve overlays with curated pedagogical comparisons |
| Scenario Flashcards | **Working** | 10 real-world scenarios with multiple choice, scoring, and R simulation |
| Documentation & Setup | **Working** | Comprehensive README with setup, testing, and deployment guide |
