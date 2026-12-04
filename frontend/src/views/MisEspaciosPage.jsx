import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './MisEspaciosPage.css';
import MisLugaresPropuestos from '../components/dashboard/MisLugaresPropuestos.jsx';
import VinculacionesPersona from './VinculacionesPersona.jsx';

const EspacioHeader = ({ title, description }) => {
  const navigate = useNavigate();
  return (
    <header className="mis-espacio-header">
      <button
        type="button"
        className="mis-espacio-back"
        onClick={() => navigate('/perfil')}
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Volver al perfil
      </button>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  );
};

export const MisLugaresPage = () => (
  <div className="mis-espacio-page">
    <EspacioHeader
      title="Mis lugares propuestos"
      description="Seguí tus propuestas y descubrí cuáles ya forman parte del mapa inclusivo."
    />
    <MisLugaresPropuestos />
  </div>
);

export const VinculosFamiliaresPage = () => {
  const token = localStorage.getItem('token');
  return (
    <div className="mis-espacio-page">
      <EspacioHeader
        title="Vínculos familiares"
        description="Generá y administrá los enlaces de acompañamiento con tus vínculos."
      />
      <VinculacionesPersona token={token} />
    </div>
  );
};
