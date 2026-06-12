import React, { useEffect, useState } from 'react';
import { Cpu, Terminal } from 'lucide-react';

interface HeaderProps {
  currentTab: 'portfolio' | 'admin';
  setCurrentTab: (tab: 'portfolio' | 'admin') => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, setCurrentTab }) => {
  // Backend status check removed

  return (
    <header className="header">
      <div className="container header-container">
        <a href="#" className="logo" onClick={(e) => { e.preventDefault(); setCurrentTab('portfolio'); }}>
          <Cpu className="logo-icon" size={24} />
          <span>CAD<span style={{ color: 'var(--accent-cyan)' }}>_PORTFOLIO</span></span>
        </a>

        <nav>
          <ul className="nav-links">
            <li>
              <span 
                className={`nav-link ${currentTab === 'portfolio' ? 'active' : ''}`}
                onClick={() => setCurrentTab('portfolio')}
              >
                Workstation
              </span>
            </li>
            <li>
              <span 
                className={`nav-link ${currentTab === 'admin' ? 'active' : ''}`}
                onClick={() => setCurrentTab('admin')}
              >
                Admin Panel
              </span>
            </li>
          </ul>
        </nav>


      </div>
    </header>
  );
};
export default Header;
