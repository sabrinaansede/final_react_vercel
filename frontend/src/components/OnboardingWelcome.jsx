import React from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo-horizontal.png';
import './OnboardingWelcome.css';

const OnboardingWelcome = () => {
  const navigate = useNavigate();

  return (
    <main className="onboarding-welcome">
      <div className="onboarding-welcome-content">
        {/* Logo */}
        <img 
          src={logo} 
          alt="AutiSi Logo" 
          className="onboarding-welcome-logo"
          style={{ animation: 'fadeInDown 0.6s ease' }}
        />
        
        {/* Título principal */}
        <h1 
          className="onboarding-welcome-title"
          style={{ 
            color: 'var(--color-ink)',
            animation: 'fadeInUp 0.6s ease 0.2s both'
          }}
        >
          Tu calma, a tu manera.
        </h1>
        
        {/* Descripción */}
        <p 
          className="onboarding-welcome-description"
          style={{ 
            color: 'var(--color-text-secondary)',
            animation: 'fadeInUp 0.6s ease 0.4s both'
          }}
        >
          Descubrí lugares adaptados, conectate con la comunidad y encontrá recursos para tu bienestar diario.
        </p>
        
        {/* Botón principal */}
        <button
          onClick={() => navigate('/onboarding/intro')}
          className="onboarding-welcome-button primary"
          style={{
            backgroundColor: 'var(--color-brand)',
            boxShadow: 'var(--shadow-lg)',
            animation: 'fadeInUp 0.6s ease 0.6s both'
          }}
        >
          Comenzar
        </button>
        
        {/* Botón secundario */}
        <button
          onClick={() => navigate('/auth')}
          className="onboarding-welcome-button secondary"
          style={{
            backgroundColor: 'var(--color-white)',
            color: 'var(--color-brand)',
            border: '2px solid var(--color-brand)',
            animation: 'fadeInUp 0.6s ease 0.8s both'
          }}
        >
          Ya tengo cuenta
        </button>
      </div>
      
    </main>
  );
};

export default OnboardingWelcome;

