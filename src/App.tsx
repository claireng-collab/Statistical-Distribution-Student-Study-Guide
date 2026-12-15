import React, { useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { ExploreDistribution } from './components/ExploreDistribution';
import { CompareCurves } from './components/CompareCurves';
import { Flashcards } from './components/Flashcards';
import { Home } from './components/Home';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="main-content">
        {activeTab === 'home' && <Home onNavigate={setActiveTab} />}
        {activeTab === 'explore' && <ExploreDistribution />}
        {activeTab === 'compare' && <CompareCurves />}
        {activeTab === 'flashcards' && <Flashcards />}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div>
            <strong>BIOSTAT 615 Final Project</strong> — Interactive Web Application (Track A)
          </div>
          <div>
            Built with React, Vite, TypeScript & Recharts · Deployed to Vercel
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
