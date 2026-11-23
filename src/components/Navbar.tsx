import React from 'react';
import { Compass, GitCompare, GraduationCap, BarChart } from 'lucide-react';

export type ActiveTab = 'explore' | 'compare' | 'flashcards';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  return (
    <header className="app-header">
      <div className="header-content">
        {/* Brand and Course Info */}
        <div className="brand-section">
          <div className="brand-icon">
            <BarChart size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div className="brand-title">Statistical Distributions Study App</div>
            <div className="brand-subtitle">BIOSTAT 615 · Statistical Computing</div>
          </div>
        </div>

        {/* Primary Tabs */}
        <nav className="nav-tabs">
          <button
            onClick={() => onTabChange('explore')}
            className={`nav-tab-btn ${activeTab === 'explore' ? 'active' : ''}`}
            id="tab-explore"
          >
            <Compass size={16} />
            <span>1. Explore Distributions</span>
          </button>

          <button
            onClick={() => onTabChange('compare')}
            className={`nav-tab-btn ${activeTab === 'compare' ? 'active' : ''}`}
            id="tab-compare"
          >
            <GitCompare size={16} />
            <span>2. Compare Curves</span>
          </button>

          <button
            onClick={() => onTabChange('flashcards')}
            className={`nav-tab-btn ${activeTab === 'flashcards' ? 'active' : ''}`}
            id="tab-flashcards"
          >
            <GraduationCap size={16} />
            <span>3. Concept Flashcards</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
