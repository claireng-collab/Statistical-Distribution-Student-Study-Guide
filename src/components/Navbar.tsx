import React from 'react';
import { useState } from 'react';
import { BarChart, Compass, GitCompare, GraduationCap, Menu, X } from 'lucide-react';

export type ActiveTab = 'home' | 'explore' | 'compare' | 'flashcards';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigateTo = (tab: ActiveTab) => {
    onTabChange(tab);
    setIsMenuOpen(false);
  };

  return (
    <header className="app-header">
      <div className="header-content">
        {/* Brand and Course Info */}
        <div className="brand-section">
          <button
            aria-label="Go to homepage"
            className="brand-icon"
            onClick={() => navigateTo('home')}
            type="button"
          >
            <BarChart size={20} strokeWidth={2.5} />
          </button>
          <div>
            <div className="brand-title">Statistical Distributions Study App</div>
            <div className="brand-subtitle">BIOSTAT 615 · Statistical Programming</div>
          </div>
        </div>

        <div className="navigation-menu">
          <button
            aria-controls={isMenuOpen ? 'primary-navigation' : undefined}
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="menu-toggle"
            onClick={() => setIsMenuOpen((open) => !open)}
            type="button"
          >
            {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          {isMenuOpen && (
            <nav aria-label="Main navigation" className="navigation-dropdown" id="primary-navigation">
              <button
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className={`navigation-link ${activeTab === 'home' ? 'active' : ''}`}
                onClick={() => navigateTo('home')}
                type="button"
              >
                Home
              </button>
              <button
                aria-current={activeTab === 'explore' ? 'page' : undefined}
                className={`navigation-link ${activeTab === 'explore' ? 'active' : ''}`}
                onClick={() => navigateTo('explore')}
                type="button"
              >
                <Compass size={16} />
                <span>Explore Distributions</span>
              </button>
              <button
                aria-current={activeTab === 'compare' ? 'page' : undefined}
                className={`navigation-link ${activeTab === 'compare' ? 'active' : ''}`}
                onClick={() => navigateTo('compare')}
                type="button"
              >
                <GitCompare size={16} />
                <span>Compare Distributions</span>
              </button>
              <button
                aria-current={activeTab === 'flashcards' ? 'page' : undefined}
                className={`navigation-link ${activeTab === 'flashcards' ? 'active' : ''}`}
                onClick={() => navigateTo('flashcards')}
                type="button"
              >
                <GraduationCap size={16} />
                <span>Concept Flashcards</span>
              </button>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
};
