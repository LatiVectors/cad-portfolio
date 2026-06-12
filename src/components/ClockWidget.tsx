import React, { useState, useEffect } from 'react';

const ClockWidget: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  const secDeg = (seconds / 60) * 360;
  const minDeg = ((minutes + seconds / 60) / 60) * 360;
  const hourDeg = ((hours % 12 + minutes / 60) / 12) * 360;

  return (
    <div style={{
      position: 'fixed',
      top: '5.5rem',
      right: '2rem',
      zIndex: 900,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.75rem',
      background: 'var(--bg-card)',
      backdropFilter: 'blur(8px)',
      padding: '0.75rem',
      borderRadius: '12px',
      border: '1px solid var(--border-glass)',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)'
    }}>
      {/* Analog Clock */}
      <div style={{
        position: 'relative',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        border: '2px solid rgba(37, 99, 235, 0.8)', // Matching blue
        background: 'rgba(255, 255, 255, 0.9)',
        boxShadow: 'inset 0 0 8px rgba(0,0,0,0.1), 0 0 8px rgba(37, 99, 235, 0.1)'
      }}>
        {/* Tick marks for hours */}
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: '4px',
            left: '50%',
            width: '2px',
            height: i % 3 === 0 ? '6px' : '3px',
            background: i % 3 === 0 ? 'var(--accent-blue)' : 'var(--text-muted)',
            transformOrigin: '50% 26px',
            transform: `translateX(-50%) rotate(${i * 30}deg)`
          }} />
        ))}
        {/* Center dot */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '8px',
          height: '8px',
          background: '#FFD700', // Gold center
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          boxShadow: '0 0 5px rgba(255, 215, 0, 0.5)'
        }} />
        {/* Hour Hand */}
        <div style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          width: '4px',
          height: '25%',
          background: 'var(--text-primary)',
          transformOrigin: 'bottom center',
          transform: `translateX(-50%) rotate(${hourDeg}deg)`,
          borderRadius: '2px',
          zIndex: 7
        }} />
        {/* Minute Hand */}
        <div style={{
          position: 'absolute',
          top: '12%',
          left: '50%',
          width: '3px',
          height: '38%',
          background: 'var(--text-secondary)',
          transformOrigin: 'bottom center',
          transform: `translateX(-50%) rotate(${minDeg}deg)`,
          borderRadius: '1.5px',
          zIndex: 8
        }} />
        {/* Second Hand */}
        <div style={{
          position: 'absolute',
          top: '8%',
          left: '50%',
          width: '2px',
          height: '42%',
          background: 'var(--accent-cyan)',
          transformOrigin: 'bottom center',
          transform: `translateX(-50%) rotate(${secDeg}deg)`,
          zIndex: 9
        }} />
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.15rem'
      }}>
        {/* Digital Clock */}
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          color: 'var(--text-primary)',
          letterSpacing: '1px',
          textShadow: 'none'
        }}>
          {time.toLocaleTimeString([], { hour12: false })}
        </div>

        {/* Date */}
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.65rem',
          color: 'var(--accent-blue)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          {time.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </div>
    </div>
  );
};

export default ClockWidget;
