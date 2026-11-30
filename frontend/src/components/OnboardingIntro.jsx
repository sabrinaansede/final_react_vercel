import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Map, Calendar, MessageSquare, Heart } from 'lucide-react';
import './OnboardingIntro.css';

const OnboardingIntro = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      icon: Map,
      title: 'Encontrá lugares que se adapten a vos',
      description: 'Descubrí espacios y lugares pensados para diferentes necesidades sensoriales.',
      color: '#59C2BA',
    },
    {
      icon: Calendar,
      title: 'Prepará tus salidas',
      description: 'Organizá lo que necesitás antes de salir con checklists personalizados.',
      color: '#43A1F2',
    },
    {
      icon: MessageSquare,
      title: 'Conectate con la comunidad',
      description: 'Compartí experiencias, recomendaciones y encontrá acompañamiento.',
      color: '#961E67',
    },
    {
      icon: Heart,
      title: 'Cuidá tu bienestar',
      description: 'Registrá tus emociones y descubrí recursos para tu calma diaria.',
      color: '#EC7054',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigate('/auth');
    }
  };

  const handleSkip = () => {
    navigate('/auth');
  };

  const currentStepData = steps[currentStep];
  const Icon = currentStepData.icon;

  return (
    <main className="onboarding-intro">
      {/* Progress indicator */}
      <div className="onboarding-intro-progress" aria-label={`Paso ${currentStep + 1} de ${steps.length}`}>
        {steps.map((_, index) => (
          <div
            key={index}
            className="h-1 rounded-full transition-all duration-300"
            style={{
              width: index === currentStep ? '32px' : '8px',
              backgroundColor: index === currentStep ? 'var(--color-brand)' : 'var(--color-text-light)',
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="onboarding-intro-content" key={currentStep}>
        {/* Icon container */}
        <div 
          className="onboarding-intro-illustration"
          style={{
            backgroundColor: `${currentStepData.color}20`,
            animation: 'scaleIn 0.5s ease',
          }}
        >
          <Icon size={64} style={{ color: currentStepData.color }} />
        </div>

        {/* Title */}
        <h1 
          className="onboarding-intro-title"
          style={{ 
            color: 'var(--color-ink)',
            animation: 'fadeInUp 0.5s ease 0.1s both'
          }}
        >
          {currentStepData.title}
        </h1>

        {/* Description */}
        <p 
          className="onboarding-intro-description"
          style={{ 
            color: 'var(--color-text-secondary)',
            animation: 'fadeInUp 0.5s ease 0.2s both'
          }}
        >
          {currentStepData.description}
        </p>
      </div>

      {/* Bottom actions */}
      <div className="onboarding-intro-actions">
        <button
          onClick={handleNext}
          className="onboarding-intro-next"
          style={{
            backgroundColor: 'var(--color-brand)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {currentStep === steps.length - 1 ? 'Comenzar' : 'Siguiente'}
          <ChevronRight size={20} />
        </button>

        <div className="onboarding-intro-footer">
        <button
          onClick={handleSkip}
          className="onboarding-intro-skip"
          style={{
            backgroundColor: 'transparent',
            color: 'var(--color-text-secondary)',
          }}
        >
          Saltar
        </button>
        <div className="onboarding-intro-dots" aria-hidden="true">
          {steps.map((_, index) => <span key={index} className={index === currentStep ? 'active' : ''} />)}
        </div>
        </div>
      </div>
    </main>
  );
};

export default OnboardingIntro;
