import React, { useState } from 'react';
import { PICTOGRAM_PRESETS, PICTOGRAM_ROUTINES } from '../data/pictogramas.js';
import '../styles/pictogramas.css';

const Pictogramas = () => {
  const [filtro, setFiltro] = useState('todas');

  const routines = filtro === 'todas'
    ? PICTOGRAM_ROUTINES
    : PICTOGRAM_ROUTINES.filter((routine) => routine.id === filtro);

  return (
    <div className="pictogramas-page">
      <div className="pictogramas-container">
        <header className="pictogramas-head">
          <h1>Pictogramas</h1>
          <p>Tarjetas visuales para anticipar cada paso de tu rutina, agrupadas por tipo de actividad.</p>
        </header>

        <div className="pictogramas-filters" role="group" aria-label="Filtrar por tipo de rutina">
          <button
            type="button"
            className={`pictogramas-chip ${filtro === 'todas' ? 'is-active' : ''}`}
            onClick={() => setFiltro('todas')}
            aria-pressed={filtro === 'todas'}
          >
            Todas
          </button>
          {PICTOGRAM_ROUTINES.map((routine) => (
            <button
              key={routine.id}
              type="button"
              className={`pictogramas-chip ${filtro === routine.id ? 'is-active' : ''}`}
              onClick={() => setFiltro(routine.id)}
              aria-pressed={filtro === routine.id}
            >
              {routine.title}
            </button>
          ))}
        </div>

        <div className="pictogramas-routines">
          {routines.map((routine) => (
            <section
              key={routine.id}
              className="pictogramas-routine-card"
              style={{ borderColor: `${routine.accent}33`, background: '#ffffff' }}
              aria-label={routine.title}
            >
              <header className="pictogramas-routine-head">
                <span className="pictogramas-routine-badge" style={{ backgroundColor: routine.bg, color: routine.accent }}>
                  {routine.title}
                </span>
                <p>{routine.description}</p>
              </header>
              <ol className="pictogramas-steps">
                {routine.steps.map((step, index) => {
                  const preset = PICTOGRAM_PRESETS[step.pictograma] || PICTOGRAM_PRESETS.general;
                  const StepIcon = preset.icon;
                  return (
                    <li key={`${routine.id}-${index}`} className="pictogramas-step">
                      <span
                        className="pictogramas-step-icon"
                        style={{ backgroundColor: preset.bg, borderColor: preset.border, color: preset.color }}
                        aria-hidden="true"
                      >
                        <StepIcon size={22} strokeWidth={1.8} />
                      </span>
                      <span className="pictogramas-step-label">{step.label}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Pictogramas;
