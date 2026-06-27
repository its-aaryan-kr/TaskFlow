import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';

const NotFound = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '2rem', textAlign: 'center' }}>
      <div className="glass-panel animate-slide-up" style={{ padding: '3.5rem 2.5rem', borderRadius: 'var(--radius-lg)', maxWidth: '500px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', width: '70px', height: '70px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Compass size={36} className="spinner" style={{ animationDuration: '6s' }} />
        </div>
        
        <div>
          <h1 style={{ fontSize: '5rem', fontWeight: 800, lineHeight: 1, margin: 0, background: 'var(--gradient-accent)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            404
          </h1>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '1rem', marginBottom: '0.5rem' }}>
            Lost in Space?
          </h2>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
            The board or resource you are looking for does not exist, has been relocated, or is temporarily out of reach.
          </p>
        </div>

        <Link 
          to="/" 
          className="btn btn-primary" 
          style={{ textDecoration: 'none', width: '100%', padding: '0.75rem', gap: '0.5rem', marginTop: '1rem' }}
        >
          <Home size={18} />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
