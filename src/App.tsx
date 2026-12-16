import React, { useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { ExploreDistribution } from './components/ExploreDistribution';
import { CompareDistributions } from './components/CompareDistributions';
import { Flashcards } from './components/Flashcards';
import { Home } from './components/Home';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="main-content">
        <div style={{ display: activeTab === 'home' ? 'block' : 'none' }}>
          <Home onNavigate={setActiveTab} />
        </div>
        <div style={{ display: activeTab === 'explore' ? 'block' : 'none' }}>
          <ExploreDistribution />
        </div>
        <div style={{ display: activeTab === 'compare' ? 'block' : 'none' }}>
          <CompareDistributions />
        </div>
        <div style={{ display: activeTab === 'flashcards' ? 'block' : 'none' }}>
          <Flashcards />
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div>
            <strong>BIOSTAT 615 Final Project</strong>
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
