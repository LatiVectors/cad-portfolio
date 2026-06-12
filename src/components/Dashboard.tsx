import React, { useEffect, useState } from 'react';
import { Settings, Plus, Trash2, Database, ShieldAlert, Sparkles } from 'lucide-react';

interface Inquiry {
  id: number;
  name: string;
  email: string;
  company: string;
  message: string;
  projectTitle: string;
  createdAt: string;
}

interface Project {
  id: number;
  title: string;
  software: string;
  category: string;
}

export const Dashboard: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'inquiries' | 'projects'>('inquiries');
  const [loading, setLoading] = useState(true);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // New Project Form State
  const [title, setTitle] = useState('');
  const [software, setSoftware] = useState('SolidWorks');
  const [category, setCategory] = useState('');
  const [materials, setMaterials] = useState('');
  const [features, setFeatures] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const blueprintUrl = '/renders/gearbox_blueprint.png';
  const [description, setDescription] = useState('');

  const [formMsg, setFormMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fetchInquiries = async () => {
    try {
      const res = await fetch('/api/inquiries');
      if (res.ok) {
        const data = await res.json();
        setInquiries(data);
      }
    } catch (err) {
      console.error("Failed to load inquiries", err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.error("Failed to load projects", err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchInquiries(), fetchProjects()]);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleDeleteInquiry = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this inquiry?")) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setInquiries(inquiries.filter(i => i.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProjects(projects.filter(p => p.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);

    let finalImageUrl = '/renders/gearbox_render.png'; // fallback
    if (imageFile) {
      const formData = new FormData();
      formData.append('file', imageFile);
      try {
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          finalImageUrl = uploadData.url;
        } else {
          setFormMsg({ type: 'error', text: 'Media upload failed.' });
          return;
        }
      } catch (err) {
        setFormMsg({ type: 'error', text: 'Media upload connection failed.' });
        return;
      }
    }

    const specsObj: Record<string, string> = {};
    if (specKey1 && specVal1) specsObj[specKey1] = specVal1;
    if (specKey2 && specVal2) specsObj[specKey2] = specVal2;

    const payload = {
      title,
      description,
      software,
      category,
      materials,
      features,
      imageUrl: finalImageUrl,
      specs: specsObj,
      blueprintUrl
    };

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setFormMsg({ type: 'success', text: 'Project registered successfully in sqlite database!' });
        setTitle('');
        setCategory('');
        setMaterials('');
        setFeatures('');
        setSpecVal1('');
        setSpecVal2('');
        setDescription('');
        setImageFile(null);
        setImagePreviewUrl('');
        fetchProjects();
      } else {
        const errorData = await res.json();
        setFormMsg({ type: 'error', text: errorData.error || 'Failed to register project.' });
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: 'Connection timed out. Handshake to database failed.' });
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (authUsername === 'admin' && authPassword === 'password') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Invalid credentials');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', paddingTop: '6rem' }}>
        <div className="glass-card" style={{ width: '100%', maxWidth: '400px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={24} className="logo-icon" />
            Admin Login
          </h2>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                className="form-control" 
                value={authUsername} 
                onChange={e => setAuthUsername(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                className="form-control" 
                value={authPassword} 
                onChange={e => setAuthPassword(e.target.value)} 
                required 
              />
            </div>
            {authError && <p style={{ color: '#f87171', fontSize: '0.85rem' }}>{authError}</p>}
            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '1rem' }}>
              Access Control Station
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container admin-view">
      <div className="admin-header">
        <div className="admin-title-section">
          <span className="section-subtitle">// CONTROL STATION</span>
          <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>CAD Administrative Panel</h2>
        </div>
        
        <div className="system-status">
          <Database size={14} className="logo-icon" />
          <span>DATABASE_PROVIDER: SQLITE3</span>
        </div>
      </div>

      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeSubTab === 'inquiries' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('inquiries')}
        >
          Inquiry Handshakes ({inquiries.length})
        </button>
        <button 
          className={`admin-tab ${activeSubTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('projects')}
        >
          Model Registry ({projects.length})
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <p className="section-subtitle">Executing Database Query...</p>
        </div>
      ) : (
        <div>
          {/* Subtab 1: Inquiries */}
          {activeSubTab === 'inquiries' && (
            <div className="inquiry-list">
              {inquiries.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  <ShieldAlert size={32} style={{ color: 'var(--accent-orange)', marginBottom: '1rem' }} />
                  <p>No active message coordinates found in SQLite database.</p>
                </div>
              ) : (
                inquiries.map(inquiry => (
                  <div key={inquiry.id} className="inquiry-card glass-card">
                    <div className="inquiry-header">
                      <div className="inquiry-sender">
                        <h3>{inquiry.name}</h3>
                        <p>{inquiry.email} {inquiry.company ? `| ${inquiry.company}` : ''}</p>
                      </div>

                      <div className="inquiry-meta">
                        <span className="inquiry-date">
                          {new Date(inquiry.createdAt).toLocaleString()}
                        </span>
                        {inquiry.projectTitle && (
                          <span className="inquiry-tag">
                            Req: {inquiry.projectTitle}
                          </span>
                        )}
                        
                        <button 
                          onClick={() => handleDeleteInquiry(inquiry.id)}
                          className="viewer-btn"
                          title="Delete Inquiry Log"
                          style={{ border: 'none', color: '#f87171' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <p className="inquiry-message">{inquiry.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Subtab 2: Projects */}
          {activeSubTab === 'projects' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem' }}>
              
              {/* Add Project Form */}
              <div className="glass-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
                  <Plus size={20} className="logo-icon" />
                  Register New CAD Assembly
                </h3>

                <form onSubmit={handleAddProjectSubmit} className="form-grid" style={{ gap: '1.25rem' }}>
                  <div className="form-group form-full-width">
                    <label>Assembly Title</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="e.g. Axial Flow Impeller Assembly"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>CAD Platform</label>
                    <select 
                      className="form-control"
                      value={software}
                      onChange={e => setSoftware(e.target.value)}
                    >
                      <option value="SolidWorks">SolidWorks</option>
                      <option value="Fusion 360">Fusion 360</option>
                      <option value="Inventor">Inventor</option>
                      <option value="AutoCAD">AutoCAD</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Assembly Classification</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="e.g. Fluid Mechanics"
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                    />
                  </div>

                  <div className="form-group form-full-width">
                    <label>Material Specifications (comma separated)</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="e.g. Stainless Steel 316, Delrin (Bushing)"
                      value={materials}
                      onChange={e => setMaterials(e.target.value)}
                    />
                  </div>

                  <div className="form-group form-full-width">
                    <label>Key Design parameters (semicolon separated)</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control" 
                      placeholder="e.g. Fully parameterized blade angles;Cavitation flow simulated;Tolerances tight (H7 fits)"
                      value={features}
                      onChange={e => setFeatures(e.target.value)}
                    />
                  </div>

                  {/* Tech specs */}
                  <div className="form-group">
                    <label>Spec 1 Metric / Value</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input type="text" className="form-control" value={specKey1} onChange={e => setSpecKey1(e.target.value)} style={{ width: '40%' }} />
                      <input type="text" className="form-control" placeholder="e.g. 240 mm" value={specVal1} onChange={e => setSpecVal1(e.target.value)} style={{ width: '60%' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Spec 2 Metric / Value</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input type="text" className="form-control" value={specKey2} onChange={e => setSpecKey2(e.target.value)} style={{ width: '40%' }} />
                      <input type="text" className="form-control" placeholder="e.g. 2.4 kg" value={specVal2} onChange={e => setSpecVal2(e.target.value)} style={{ width: '60%' }} />
                    </div>
                  </div>

                  <div className="form-group form-full-width">
                    <label>Project Media (Image or Video)</label>
                    <div 
                      style={{
                        border: '2px dashed var(--border-glass-active)',
                        borderRadius: '8px',
                        padding: '2rem',
                        textAlign: 'center',
                        background: 'rgba(255, 255, 255, 0.02)',
                        cursor: 'pointer',
                        transition: 'var(--transition-snappy)'
                      }}
                      onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--accent-blue)'; }}
                      onDragLeave={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--border-glass-active)'; }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = 'var(--border-glass-active)';
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          const file = e.dataTransfer.files[0];
                          setImageFile(file);
                          setImagePreviewUrl(URL.createObjectURL(file));
                        }
                      }}
                      onClick={() => document.getElementById('media-upload')?.click()}
                    >
                      <input 
                        type="file" 
                        id="media-upload"
                        accept="image/*,video/*" 
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            setImageFile(file);
                            setImagePreviewUrl(URL.createObjectURL(file));
                          }
                        }}
                      />
                      {imagePreviewUrl ? (
                        <div style={{ marginTop: '1rem' }}>
                          <p style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>{imageFile?.name}</p>
                          {imageFile?.type.startsWith('video/') ? (
                            <video src={imagePreviewUrl} style={{ maxHeight: '150px', borderRadius: '4px' }} controls />
                          ) : (
                            <img src={imagePreviewUrl} alt="Preview" style={{ maxHeight: '150px', borderRadius: '4px' }} />
                          )}
                        </div>
                      ) : (
                        <div>
                          <p style={{ color: 'var(--text-secondary)' }}>Drag and drop media here, or click to browse</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Supports images (.png, .jpg) and videos (.mp4, .webm)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="form-group form-full-width">
                    <label>Description & Design Scope</label>
                    <textarea 
                      required 
                      className="form-control" 
                      placeholder="Detail the stress analysis, fits, drafting standards, and software processes involved..."
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      style={{ minHeight: '80px' }}
                    />
                  </div>

                  <div className="form-full-width">
                    {formMsg && (
                      <div className={`form-status-msg ${formMsg.type}`} style={{ marginBottom: '1rem' }}>
                        <span>{formMsg.text}</span>
                      </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                      <Sparkles size={16} />
                      <span>Commit to database</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Current Projects List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
                  <Settings size={20} className="logo-icon" />
                  Database Index Items
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {projects.map(p => (
                    <div 
                      key={p.id} 
                      className="glass-card" 
                      style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div>
                        <h4 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{p.title}</h4>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                          {p.software} | {p.category}
                        </p>
                      </div>

                      <button 
                        onClick={() => handleDeleteProject(p.id)}
                        className="viewer-btn"
                        style={{ border: 'none', color: '#f87171' }}
                        title="Delete CAD Model from Database"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default Dashboard;
