import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { PERFILES_ONBOARDING } from '../utils/userRoles.js';
import './OnboardingProfileType.css';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const PROFILE_ICONS = {
  persona: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="#43A1F2" fillOpacity="0.2"/>
      <circle cx="24" cy="18" r="8" fill="#43A1F2"/>
      <path d="M12 40C12 32 16 28 24 28C32 28 36 32 36 40" stroke="#43A1F2" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  ),
  padre: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="#59C2BA" fillOpacity="0.2"/>
      <circle cx="18" cy="16" r="6" fill="#59C2BA"/>
      <circle cx="30" cy="20" r="5" fill="#59C2BA"/>
      <path d="M10 40C10 34 14 30 18 30" stroke="#59C2BA" strokeWidth="3" strokeLinecap="round"/>
      <path d="M22 40C22 36 26 32 30 32" stroke="#59C2BA" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  ),
  local: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="#EC7054" fillOpacity="0.2"/>
      <rect x="14" y="18" width="20" height="16" rx="2" fill="#EC7054"/>
      <path d="M24 18V14" stroke="#EC7054" strokeWidth="3" strokeLinecap="round"/>
      <path d="M18 34V28H22V34" fill="#F8FAFC"/>
    </svg>
  ),
};

const OnboardingProfileType = () => {
  const navigate = useNavigate();
  const { token, updateUser } = useAuth();
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleContinue = async () => {
    if (!selectedProfile) return;
    setSaving(true);
    setError("");

    try {
      localStorage.setItem('userProfileType', selectedProfile);

      if (token) {
        const { data } = await axios.patch(
          `${API_URL}/api/usuarios/me`,
          { tipoUsuario: selectedProfile },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (data?.data) {
          updateUser(data.data);
        } else {
          updateUser({ tipoUsuario: selectedProfile });
        }
      }

      navigate('/onboarding/preferences');
    } catch (err) {
      console.error('Error al guardar el tipo de perfil:', err);
      setError(err.response?.data?.message || "No se pudo guardar el tipo de perfil. Intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    navigate('/onboarding/preferences');
  };

  const selectedProfileData = PERFILES_ONBOARDING.find(p => p.id === selectedProfile);

  return (
    <div className="profile-type-container">
      <div className="profile-type-wrapper">
        <div className="profile-type-header">
          <h1 className="profile-type-title">¿Qué tipo de perfil sos?</h1>
          <p className="profile-type-subtitle">Elegí la opción que mejor te represente</p>
        </div>

        <div className="profile-type-grid" role="radiogroup" aria-label="Tipo de perfil">
          {PERFILES_ONBOARDING.map((profile) => (
            <button
              type="button"
              role="radio"
              aria-checked={selectedProfile === profile.id}
              key={profile.id}
              onClick={() => setSelectedProfile(profile.id)}
              className={`profile-type-card ${profile.id} ${selectedProfile === profile.id ? 'selected' : ''}`}
            >
              <div className="profile-type-checkmark">
                <Check size={16} />
              </div>
              <div className="profile-type-icon">
                {PROFILE_ICONS[profile.id]}
              </div>
              <p className="profile-type-name">{profile.title}</p>
            </button>
          ))}
        </div>

        {selectedProfileData && (
          <div className="profile-type-description">
            {selectedProfileData.description}
          </div>
        )}

        {error && <p className="profile-type-error">{error}</p>}
      </div>

      <div className="profile-type-actions">
        <button
          onClick={handleContinue}
          disabled={!selectedProfile || saving}
          className="profile-type-continue-button"
        >
          {saving ? "Guardando..." : "Continuar"}
        </button>

        <button
          onClick={handleSkip}
          className="profile-type-skip-button"
        >
          Saltar
        </button>
      </div>
    </div>
  );
};

export default OnboardingProfileType;
