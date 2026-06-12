import React, { useEffect, useState } from 'react';
import { Download, X, CheckCircle } from 'lucide-react';

interface Project {
  id: number;
  title: string;
  description: string;
  software: string;
  category: string;
  materials: string[];
  features: string[];
  imageUrl: string;
  specs: Record<string, string>;
  blueprintUrl?: string;
}

const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    title: "Heavy-Duty Dual-Drive Gearbox",
    description: "A high-torque mechanical reduction gearbox designed for industrial conveyors. Engineered with helical gears to distribute load evenly, minimize backlash, and lower vibration levels under peak loads.",
    software: "SolidWorks",
    category: "Mechanical Power Transmission",
    materials: ["Steel 4140", "Bronze SAE 660", "Aluminum 6061-T6"],
    features: ["Double reduction gear configuration", "Integrated FEA stress analysis reports", "Oil-bath lubrication pathways", "Fully toleranced assembly clearances"],
    imageUrl: "/renders/gearbox_render.png",
    specs: {
      "Dimensions": "340 x 210 x 180 mm",
      "Operating Torque": "450 N·m",
      "Reduction Ratio": "12.5:1",
      "Tolerance Class": "ISO 2768-m (Medium)",
      "Weight": "14.2 kg"
    },
    blueprintUrl: "/renders/gearbox_blueprint.png"
  },
  {
    id: 2,
    title: "Ergonomic Smart Controller",
    description: "A concept gamepad controller designed for high-performance esports. Focused on hand-mapping ergonomics, optimization of split injection molds, and dynamic internal structural lattice ribs for durability.",
    software: "Fusion 360",
    category: "Consumer Electronics",
    materials: ["ABS Plastic", "Polycarbonate", "Silicone Rubber"],
    features: ["Advanced T-Splines organic modeling", "Injection molding draft angle analysis", "Internal ribbing for drop impact resistance", "Fused textured grip design"],
    imageUrl: "/renders/controller_render.png",
    specs: {
      "Dimensions": "162 x 115 x 63 mm",
      "Battery Capacity": "1200 mAh",
      "Draft Angles": "Minimum 2.5 degrees",
      "Wall Thickness": "Consistent 2.0 mm",
      "Weight": "245 g"
    },
    blueprintUrl: "/renders/controller_blueprint.png"
  },
  {
    id: 3,
    title: "Pneumatic Linear Actuator",
    description: "High-precision double-acting linear actuator designed for automated packaging lines. Focuses on tight fluid seals, anodized wear-resistant slide cylinders, and integrated magnetic position sensors.",
    software: "Autodesk Inventor",
    category: "Mechatronics & Automation",
    materials: ["Titanium Grade 5", "Viton Seals", "Anodized Aluminum 7075"],
    features: ["Dynamic pressure seal assembly", "FEA buckling analysis on rod extension", "Integrated limit switch brackets", "Parametric iParts configuration table"],
    imageUrl: "/renders/actuator_render.png",
    specs: {
      "Bore Diameter": "40 mm",
      "Stroke Length": "150 mm",
      "Max Pressure": "10 bar (145 psi)",
      "Rod Tolerance": "f7 ground precision",
      "Weight": "1.85 kg"
    },
    blueprintUrl: "/renders/actuator_blueprint.png"
  },
  {
    id: 4,
    title: "HVAC Plant Room Layout",
    description: "Comprehensive engineering layout for a commercial building plant room. Integrates complex chillers, hydronic pumps, distribution manifold layouts, and precise schematic piping and instrumentation diagrams (P&IDs).",
    software: "AutoCAD",
    category: "Facility Layout & Drafting",
    materials: ["Not Applicable"],
    features: ["Clean multi-layer organizational system", "Standard ANSI piping symbol library", "True-scale structural grid alignment", "Complete isometric routing schedules"],
    imageUrl: "/renders/hvac_layout_render.png",
    specs: {
      "Drawing Scale": "1:50",
      "Sheet Size": "ISO A0 (1189 x 841 mm)",
      "Active Layers": "36 Layers",
      "Standards": "ASHRAE Standard 15 & 34",
      "Revision Level": "Rev C - Final Coordination"
    },
    blueprintUrl: "/renders/hvac_layout_blueprint.png"
  }
];

export const ProjectGallery: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [filter, setFilter] = useState<string>('ALL');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalTab, setModalTab] = useState<'render' | 'blueprint'>('render');
  const [, setLoading] = useState<boolean>(true);

  // Quick inquiry state directly inside modal
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/projects');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setProjects(data);
          }
        }
      } catch (err) {
        console.warn("Failed to fetch from Flask, using static CAD data as fallback", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = filter === 'ALL' 
    ? projects 
    : projects.filter(p => p.software.toLowerCase().replace(' ', '') === filter.toLowerCase().replace(' ', ''));

  const handleOpenProject = (project: Project) => {
    setSelectedProject(project);
    setModalTab('render');
    setInquiryName('');
    setInquiryEmail('');
    setInquiryMsg(`Hi! I'm interested in downloading the CAD files and design reports for your "${project.title}". Please send over access details. Thanks!`);
    setInquirySuccess(false);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setSubmittingInquiry(true);
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: inquiryName,
          email: inquiryEmail,
          message: inquiryMsg,
          projectTitle: selectedProject.title
        })
      });

      if (res.ok) {
        setInquirySuccess(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingInquiry(false);
    }
  };

  return (
    <section id="projects-section" className="container blueprint-grid" style={{ borderTop: '1px solid var(--border-glass)' }}>
      <span className="section-subtitle">// GALLERY DRAWING INDEX</span>
      <h2 className="section-title">Parametric CAD Portfolio</h2>

      {/* Filter Tabs */}
      <div className="gallery-filters">
        {['ALL', 'SolidWorks', 'Fusion 360', 'Inventor', 'AutoCAD'].map(tab => (
          <button 
            key={tab}
            className={`filter-btn ${filter === tab ? 'active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="projects-grid">
        {filteredProjects.map(project => (
          <div 
            key={project.id} 
            className="project-card"
            onClick={() => handleOpenProject(project)}
          >
            <div className="project-image-container">
              {project.imageUrl && /\.(mp4|webm|ogg)$/i.test(project.imageUrl) ? (
                <video src={project.imageUrl} className="project-img" autoPlay loop muted playsInline style={{ objectFit: 'cover' }} />
              ) : (
                <img 
                  src={project.imageUrl} 
                  alt={project.title} 
                  className="project-img" 
                  onError={(e) => {
                    // Fallback for renders if not loaded
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop';
                  }}
                />
              )}
              <span className={`project-software-badge badge-${project.software.replace(' ', '_')}`}>
                {project.software}
              </span>
            </div>

            <div className="project-info">
              <span className="project-category">{project.category}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              
              <div className="project-card-footer">
                <div className="project-materials">
                  {project.materials.slice(0, 2).map((m, idx) => (
                    <span key={idx} className="material-tag">{m}</span>
                  ))}
                  {project.materials.length > 2 && (
                    <span className="material-tag">+{project.materials.length - 2} more</span>
                  )}
                </div>
                
                <span className="project-action-link">
                  Open Drawing Sheet &rarr;
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Project Detail Overlay Modal */}
      {selectedProject && (
        <div className="modal-overlay" onClick={() => setSelectedProject(null)}>
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close-btn" onClick={() => setSelectedProject(null)}>
              <X size={20} />
            </button>

            <div className="modal-body">
              {/* Left Column: Visual Viewport */}
              <div className="modal-visuals">
                <div className="modal-preview-box">
                  {modalTab === 'render' && /\.(mp4|webm|ogg)$/i.test(selectedProject.imageUrl) ? (
                    <video src={selectedProject.imageUrl} className="modal-preview-img" autoPlay loop muted playsInline />
                  ) : (
                    <img 
                      src={modalTab === 'render' ? selectedProject.imageUrl : (selectedProject.blueprintUrl || selectedProject.imageUrl)} 
                      alt={selectedProject.title} 
                      className="modal-preview-img"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop';
                      }}
                    />
                  )}
                </div>
                
                <div className="modal-tabs">
                  <button 
                    className={`modal-tab-btn ${modalTab === 'render' ? 'active' : ''}`}
                    onClick={() => setModalTab('render')}
                  >
                    3D RENDERING
                  </button>
                  <button 
                    className={`modal-tab-btn ${modalTab === 'blueprint' ? 'active' : ''}`}
                    onClick={() => setModalTab('blueprint')}
                  >
                    2D BLUEPRINT VIEW
                  </button>
                </div>
              </div>

              {/* Right Column: Specification Details */}
              <div className="modal-details">
                <div className="modal-header-info">
                  <div className="modal-meta">
                    <span className="project-category">{selectedProject.category}</span>
                    <span className={`project-software-badge badge-${selectedProject.software.replace(' ', '_')}`} style={{ position: 'relative', top: 0, right: 0 }}>
                      {selectedProject.software}
                    </span>
                  </div>
                  <h3 className="modal-title">{selectedProject.title}</h3>
                </div>

                <p className="modal-description">
                  {selectedProject.description}
                </p>

                {/* Technical Specifications */}
                <div className="modal-tech-specs">
                  <h4>Mechanical Specifications</h4>
                  {Object.entries(selectedProject.specs).map(([key, val]) => (
                    <div key={key} className="spec-row">
                      <span className="spec-label">{key}</span>
                      <span className="spec-value">{val}</span>
                    </div>
                  ))}
                </div>

                {/* Key Features */}
                <div>
                  <h4 className="modal-section-title">Design Parameters</h4>
                  <ul className="modal-features-list">
                    {selectedProject.features.map((feature, idx) => (
                      <li key={idx}>{feature}</li>
                    ))}
                  </ul>
                </div>

                {/* Direct File Request Action */}
                <div style={{ marginTop: '1rem', borderTop: '1px dashed var(--border-glass)', paddingTop: '1.5rem' }}>
                  <h4 className="modal-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <Download size={16} className="logo-icon" />
                    Request Native CAD File Archive
                  </h4>
                  
                  {inquirySuccess ? (
                    <div className="form-status-msg success" style={{ marginTop: '0.75rem' }}>
                      <CheckCircle size={16} />
                      <span>Request submitted! Technical support will email you the files shortly.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleInquirySubmit} style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div className="form-grid" style={{ gap: '0.75rem' }}>
                        <div className="form-group">
                          <label style={{ fontSize: '0.65rem' }}>Full Name</label>
                          <input 
                            type="text" 
                            required 
                            className="form-control" 
                            value={inquiryName} 
                            onChange={(e) => setInquiryName(e.target.value)} 
                            style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }} 
                            placeholder="e.g. John Doe"
                          />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: '0.65rem' }}>Email Address</label>
                          <input 
                            type="email" 
                            required 
                            className="form-control" 
                            value={inquiryEmail} 
                            onChange={(e) => setInquiryEmail(e.target.value)} 
                            style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }} 
                            placeholder="e.g. john@company.com"
                          />
                        </div>
                      </div>
                      
                      <button 
                        type="submit" 
                        disabled={submittingInquiry}
                        className="btn btn-primary" 
                        style={{ alignSelf: 'flex-start', padding: '0.5rem 1rem', fontSize: '0.85rem', width: '100%' }}
                      >
                        {submittingInquiry ? 'Submitting...' : 'Request Solid Assembly Files'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
export default ProjectGallery;
