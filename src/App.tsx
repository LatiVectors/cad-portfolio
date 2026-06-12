import { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectGallery } from './components/ProjectGallery';
import { ContactForm } from './components/ContactForm';
import { Dashboard } from './components/Dashboard';
import ClockWidget from './components/ClockWidget';

function App() {
  const [currentTab, setCurrentTab] = useState<'portfolio' | 'admin'>('portfolio');

  return (
    <>
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <ClockWidget />


      {currentTab === 'portfolio' ? (
        <main style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
          {/* Hero & Three.js Workstation Viewport */}
          <div style={{ paddingTop: '6.5rem' }}>
            <Hero />
          </div>

          {/* Grid Gallery View of projects */}
          <div style={{ marginTop: '2rem' }}>
            <ProjectGallery />
          </div>

          {/* Custom Contact Form */}
          <div style={{ marginTop: '2rem' }}>
            <ContactForm />
          </div>
        </main>
      ) : (
        <Dashboard />
      )}

      <footer className="footer">
        <div className="container footer-container">
          <div className="footer-copyright">
            <span className="status-dot" style={{ backgroundColor: 'var(--accent-cyan)', boxShadow: '0 0 6px var(--accent-cyan)' }}></span>
            <span>&copy; {new Date().getFullYear()} CAD Portfolio Workstation. All designs are functional models.</span>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>SolidWorks</span>
            <span>Fusion 360</span>
            <span>Inventor</span>
            <span>AutoCAD</span>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
