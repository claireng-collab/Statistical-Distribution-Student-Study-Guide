import React from 'react';
import { Compass, GitCompare, GraduationCap } from 'lucide-react';
import { ActiveTab } from './Navbar';

interface HomeProps {
  onNavigate: (tab: ActiveTab) => void;
}

const sections: {
  id: ActiveTab;
  title: string;
  description: string;
  Icon: typeof Compass;
}[] = [
  {
    id: 'explore',
    title: 'Explore Distributions',
    description: 'Adjust parameters, explore probabilities, and connect plots to R.',
    Icon: Compass,
  },
  {
    id: 'compare',
    title: 'Compare Distributions',
    description: 'See how important distributions and statistical ideas are related.',
    Icon: GitCompare,
  },
  {
    id: 'flashcards',
    title: 'Concept Flashcards',
    description: 'Practice choosing a distribution for a real-world scenario.',
    Icon: GraduationCap,
  },
];

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="home-grid">
      <section className="card home-explanation" aria-labelledby="probability-distribution-title">
        <h2 id="probability-distribution-title">What is a probability distribution?</h2>
        <p>
          A probability distribution describes the possible values of a random variable and how
          likely they are. It helps us understand what outcomes to expect and how likely different
          results are. <strong className="home-accent-discrete">Discrete distributions</strong>{' '}
          describe countable outcomes, such as patient counts, while{' '}
          <strong className="home-accent-continuous">continuous distributions</strong> describe
          measurements, such as waiting times; for continuous outcomes, probabilities refer to
          ranges rather than exact values.
        </p>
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
