import React, { useState } from 'react';
import { PICTOGRAM_ROUTINES, getItemPictogram } from '../data/pictogramas.js';
import { getMulberryPictogram } from '../data/mulberryPictogramas.js';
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
              style={{ borderColor: `${routine.accent}26`, backgroundColor: '#FFFFFF' }}
              aria-label={routine.title}
            >
              <header className="pictogramas-routine-head">
                <span
                  className="pictogramas-routine-badge"
                  style={{
                    backgroundColor: `${routine.accent}1F`,
                    border: `1px solid ${routine.accent}55`,
                    color: routine.accent,
                  }}
                >
                  {routine.title}
                </span>
                <p style={{ color: routine.accent }}>{routine.description}</p>
              </header>
              <ol className="pictogramas-steps">
                {[...new Map(routine.steps.map((step) => [step.label, step])).values()].map((step, index) => {
                  const picto = step.mulberry
                    ? { mulberry: getMulberryPictogram(step.mulberry), icon: null, bg: '#FFFFFF', border: '#E2E8F0', color: '#94A3B8' }
                    : getItemPictogram({ pictograma: step.pictograma, nombre: step.label });
                  const imgSrc = picto.mulberry?.src || picto.src || null;
                  const StepIcon = picto.icon;
                  return (
                    <li
                      key={`${routine.id}-${index}`}
                      className="pictogramas-step"
                      style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }}
                    >
                      <span
                        className="pictogramas-step-icon"
                        style={{ backgroundColor: '#FFFFFF', borderColor: imgSrc ? '#E2E8F0' : picto.border, color: imgSrc || step.pictograma === 'pendiente' ? '#94A3B8' : picto.color }}
                        aria-hidden="true"
                      >
                        {imgSrc ? (
                          <img className="pictogramas-step-img" src={imgSrc} alt="" />
                        ) : (
                          <StepIcon size={step.pictograma === 'pendiente' ? 24 : 22} strokeWidth={step.pictograma === 'pendiente' ? 1.75 : 1.8} />
                        )}
                      </span>
                      <span className="pictogramas-step-label">
                        {step.label}
                        {step.pictograma === 'pendiente' && (
                          <span className="pictogramas-step-note">pictograma pendiente</span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>

        <footer className="pictogramas-credits">
          <p>
            Los pictogramas de las rutinas de mañana y noche son de{' '}
            <strong>Mulberry Symbols</strong> (Steve Lee), bajo licencia{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.
            {' '}<a href="https://mulberrysymbols.org/" target="_blank" rel="noreferrer">mulberrysymbols.org</a>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Pictogramas;
