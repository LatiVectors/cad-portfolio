import React, { useState } from 'react';
import { Mail, Briefcase, FileText, Send, CheckCircle, AlertTriangle } from 'lucide-react';

export const ContactForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [softwareFilter, setSoftwareFilter] = useState('SolidWorks');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          company,
          message: `[Software Interest: ${softwareFilter}]\n\n${message}`
        })
      });

      if (res.ok) {
        setStatus('success');
        setName('');
        setEmail('');
        setCompany('');
        setMessage('');
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <section id="contact-section" className="container" style={{ borderTop: '1px solid var(--border-glass)' }}>
      <div className="contact-wrapper">
        <div className="contact-info">
          <div>
            <span className="section-subtitle">// DISPATCH CHANNELS</span>
            <h2 className="section-title">Technical Consultation</h2>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '1.05rem' }}>
            Interested in reviewing design folders, manufacturing calculations, or looking to collaborate on a physical product design project? Submit a coordinate request below.
          </p>

          <div className="contact-card-item">
            <div className="contact-icon-wrapper">
              <Mail size={20} />
            </div>
            <div className="contact-text-box">
              <h3>Secure Mail Delivery</h3>
              <p>cad.engineer@portfolio.local (Mock System)</p>
            </div>
          </div>

          <div className="contact-card-item">
            <div className="contact-icon-wrapper">
              <Briefcase size={20} />
            </div>
            <div className="contact-text-box">
              <h3>Design Contracts</h3>
              <p>Available for freelance contracting, drafting revisions, and structural stress validation.</p>
            </div>
          </div>

          <div className="contact-card-item">
            <div className="contact-icon-wrapper">
              <FileText size={20} />
            </div>
            <div className="contact-text-box">
              <h3>Available Assets</h3>
              <p>Native Solid Assembly files, STP/IGES models, and drawing sheets can be packaged upon verified inquiry.</p>
            </div>
          </div>
        </div>

        {/* Technical Form Sheet */}
        <div className="glass-card contact-form-card">
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label>Applicant Name</label>
              <input 
                type="text" 
                required 
                className="form-control" 
                placeholder="e.g. Alexis Carter"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Organization / Company</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. Apex Dynamics Ltd."
                value={company}
                onChange={e => setCompany(e.target.value)}
              />
            </div>

            <div className="form-group form-full-width">
              <label>Email Point-of-Contact</label>
              <input 
                type="email" 
                required 
                className="form-control" 
                placeholder="e.g. alexis@apexdynamics.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group form-full-width">
              <label>Target Design Stack</label>
              <select 
                className="form-control"
                value={softwareFilter}
                onChange={e => setSoftwareFilter(e.target.value)}
                style={{ appearance: 'none', background: 'rgba(0,0,0,0.2) url("data:image/svg+xml;utf8,<svg fill=\'%2306b6d4\' height=\'24\' viewBox=\'0 0 24 24\' width=\'24\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>") no-repeat right 12px center' }}
              >
                <option value="SolidWorks">SolidWorks (Parametric Assemblies & FEA)</option>
                <option value="Fusion 360">Autodesk Fusion 360 (T-Splines & CAM)</option>
                <option value="Inventor">Autodesk Inventor (Parametric iParts)</option>
                <option value="AutoCAD">AutoCAD (2D MEP Drafting & Plant Layouts)</option>
              </select>
            </div>

            <div className="form-group form-full-width">
              <label>Consultation Objectives / Message</label>
              <textarea 
                required 
                className="form-control" 
                placeholder="Briefly state your specifications, material goals, tolerances, and design needs..."
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </div>

            <div className="form-full-width">
              {status === 'success' && (
                <div className="form-status-msg success" style={{ marginBottom: '1.25rem' }}>
                  <CheckCircle size={16} />
                  <span>Secure handshake established. Your message has been routed to the database!</span>
                </div>
              )}
              {status === 'error' && (
                <div className="form-status-msg error" style={{ marginBottom: '1.25rem' }}>
                  <AlertTriangle size={16} />
                  <span>Connection timeout. Handshake failed. Make sure Flask backend is running on port 5000.</span>
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={status === 'submitting'}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {status === 'submitting' ? 'Rerouting Transmission...' : (
                  <>
                    <span>Transmit Secure Inquiry</span>
                    <Send size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
export default ContactForm;
