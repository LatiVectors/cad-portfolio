import React from 'react';
import { CadViewer } from './CadViewer';
import { ArrowDown, Hammer, Layers, Settings, Compass } from 'lucide-react';

export const Hero: React.FC = () => {
  const scrollToProjects = () => {
    const el = document.getElementById('projects-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="container" style={{ paddingBottom: '3rem' }}>
      <div className="hero-wrapper">
        <div className="hero-content">
          <div className="hero-tag">
            <span>// PRODUCT DESIGNER & CAD ENGINEER</span>
          </div>
          <h1 className="hero-title">
            Transforming Engineering Concepts into <span className="gradient-accent-text">Physical Realities</span>
          </h1>
          <p className="hero-description">
            Specializing in high-precision parametric modeling, complex assembly management, and manufacturing optimization. Hover, pan, and rotate the active model in the workstation viewport to inspect design geometry.
          </p>
          <div className="hero-actions">
            <button onClick={scrollToProjects} className="btn btn-primary">
              Browse Drawings
              <ArrowDown size={16} />
            </button>
            <a href="#contact-section" className="btn btn-secondary">
              Request Technical CAD Files
            </a>
          </div>
        </div>

        {/* Workstation Viewport */}
        <div>
          <CadViewer />
        </div>
      </div>

      {/* Software Badges */}
      <div className="software-grid">
        <div className="software-card">
          <div className="software-logo logo-sw">
            <Settings size={22} />
          </div>
          <h3>SolidWorks</h3>
          <p>Complex weldments, FEA stress analysis, Sheet metal designs & large assemblies.</p>
        </div>

        <div className="software-card">
          <div className="software-logo logo-f360">
            <Layers size={22} />
          </div>
          <h3>Fusion 360</h3>
          <p>T-Splines organic shapes, cloud collaboration, CAM toolpaths & rapid prototyping.</p>
        </div>

        <div className="software-card">
          <div className="software-logo logo-inv">
            <Hammer size={22} />
          </div>
          <h3>Inventor</h3>
          <p>Parametric iParts, professional assembly tolerances, frame analysis & mechanical simulations.</p>
        </div>

        <div className="software-card">
          <div className="software-logo logo-acad">
            <Compass size={22} />
          </div>
          <h3>AutoCAD</h3>
          <p>Detailed 2D engineering schematics, HVAC / MEP layouts & plant floorplans.</p>
        </div>
      </div>
    </section>
  );
};
export default Hero;
