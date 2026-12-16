import React from 'react';
import { Compass, GitCompare, GraduationCap } from 'lucide-react';
import { ActiveTab } from './Navbar';

interface HomeProps {
  onNavigate: (tab: ActiveTab) => void;
}

const sections: {
  id: ActiveTab;
  title: string;
  description: React.ReactNode;
  Icon: typeof Compass;
}[] = [
  {
    id: 'explore',
    title: 'Explore Distributions',
    description: (
      <>
        <strong>Step 1 — Build intuition:</strong> Learn the distributions and see how changing
        parameters reshapes each curve, calculate tail probabilities, and map concepts directly to
        R functions.
      </>
    ),
    Icon: Compass,
  },
  {
    id: 'compare',
    title: 'Compare Distributions',
    description: (
      <>
        <strong>Step 2 — Connect the dots:</strong> Visualize core limit theorems, explore key
        distribution properties, and see when related distributions approximate one another.
      </>
    ),
    Icon: GitCompare,
  },
  {
    id: 'flashcards',
    title: 'Concept Flashcards',
    description: (
      <>
        <strong>Step 3 — Test yourself:</strong> Read a biostatistics or real-world scenario and
        diagnose which distribution models the data-generating process.
      </>
    ),
    Icon: GraduationCap,
  },
];

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="home-grid">
      <section className="card home-explanation" aria-labelledby="study-probability-title">
        <h2 id="study-probability-title">Studying Probability Distributions</h2>
        <p>
          A probability distribution maps out all possible outcomes of a random variable and how
          likely each one is. In statistical programming, choosing the right distribution starts
          with asking what kind of data you have: <strong className="home-accent-discrete">Discrete
          distributions</strong> model countable events (like patient visits or defective items),
          while <strong className="home-accent-continuous">continuous distributions</strong> model
          measurements on a scale (like wait times or blood pressure), where probabilities are
          measured as areas over ranges rather than exact points.
        </p>
        <h3>Recommended Study Workflow:</h3>
        <ol>
          <li>
            <strong>Start with Explore</strong> to learn more about different distributions.
            Discover how their parameters reshape individual curves and translate into R code.
          </li>
          <li>
            <strong>Move to Compare</strong> to see how limit theorems and parameter changes
            connect one distribution to another.
          </li>
          <li>
            <strong>Finish with Flashcards</strong> to practice identifying which distribution fits
            a real-world problem from scratch.
          </li>
        </ol>
      </section>

      <section className="home-section-links" aria-label="Study sections">
        {sections.map(({ id, title, description, Icon }) => (
          <button
            className="card home-section-button"
            key={id}
            onClick={() => onNavigate(id)}
            type="button"
          >
            <span className="home-section-icon" aria-hidden="true">
              <Icon size={24} />
            </span>
            <span className="home-section-copy">
              <span className="home-section-title">{title}</span>
              <span className="home-section-description">{description}</span>
            </span>
          </button>
        ))}
      </section>
    </div>
  );
};
