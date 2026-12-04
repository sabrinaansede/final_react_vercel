import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/logo-horizontal.png";
import communityIllustration from "../assets/autismo/comunidad.png";
import { Eye, EyeOff, Check } from "lucide-react";
import { PERFILES_ONBOARDING } from "../utils/userRoles.js";
import "./AuthLanding.css";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const AuthLanding = ({ initialTab = "login" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, enterGuestMode } = useAuth();

  const [activeTab, setActiveTab] = useState(initialTab);

  // Estados Registro
  const [regForm, setRegForm] = useState({
    nombre: "",
    email: "",
    password: "",
    tipoUsuario: "persona",
  });
  const [regErrors, setRegErrors] = useState({});
  const [regLoading, setRegLoading] = useState(false);
  const [regMsg, setRegMsg] = useState("");

  // Estados Login
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginMsg, setLoginMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const onRegChange = (e) => {
    const { name, value } = e.target;
    setRegForm((p) => ({ ...p, [name]: value }));
    setRegErrors((p) => ({ ...p, [name]: "" }));
  };

  const continuarDespuesDelRegistro = (tipoUsuario) => {
    const nextRoute = tipoUsuario === 'padre' ? '/' : '/onboarding/preferences';
    setTimeout(() => navigate(nextRoute, { replace: true }), 500);
  };

  const validarRegistro = () => {
    const errors = {};
    if (!regForm.nombre.trim()) errors.nombre = "El nombre es obligatorio";
    if (!regForm.email.trim()) errors.email = "El email es obligatorio";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regForm.email.trim())) {
      errors.email = "Ingresá un email válido";
    }
    if (!regForm.password) errors.password = "La contraseña es obligatoria";
    else if (regForm.password.length < 6) {
      errors.password = "La contraseña debe tener al menos 6 caracteres";
    }
    return errors;
  };

  const onLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((p) => ({ ...p, [name]: value }));
  };

  const submitRegistro = async (e) => {
    e.preventDefault();
    const fieldErrors = validarRegistro();
    setRegErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setRegMsg("Revisá los campos del formulario");
      return;
    }

    setRegLoading(true);
    setRegMsg("");
    try {
      const payload = {
        nombre: regForm.nombre.trim(),
        email: regForm.email.trim(),
        password: regForm.password,
        tipoUsuario: regForm.tipoUsuario,
      };

      const res = await axios({
        method: 'post',
        url: `${API_URL}/api/usuarios/register`,
        data: payload,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (res.status === 201) {
        setRegMsg("Cuenta creada. Ingresando...");
        if (res.data?.user && res.data?.token) {
          login(res.data.user, res.data.token);
          localStorage.setItem('userProfileType', res.data.user.tipoUsuario || regForm.tipoUsuario);
          continuarDespuesDelRegistro(res.data.user.tipoUsuario || regForm.tipoUsuario);
        } else {
          const { data } = await axios.post(`${API_URL}/api/usuarios/login`, {
            email: payload.email,
            password: payload.password,
          });
          login(data.user, data.token);
          localStorage.setItem('userProfileType', data.user.tipoUsuario || regForm.tipoUsuario);
          continuarDespuesDelRegistro(data.user.tipoUsuario || regForm.tipoUsuario);
        }
      }
    } catch (err) {
      console.error('Error en el registro:', err);
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && typeof apiErrors === "object" && !Array.isArray(apiErrors)) {
        setRegErrors(apiErrors);
      }
      const errorMessage = err.response?.data?.message ||
                         err.message ||
                         "Error al crear cuenta. Por favor intenta de nuevo.";
      setRegMsg(errorMessage);
    } finally {
      setRegLoading(false);
    }
  };

  const submitLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginMsg("");
    try {
      const { data } = await axios.post(`${API_URL}/api/usuarios/login`, {
        email: loginForm.email,
        password: loginForm.password,
      });
      login(data.user, data.token);

      // Check if user has completed onboarding
      const hasProfileType = localStorage.getItem('userProfileType');
      const redirectTo = location.state?.from?.pathname ||
                        (hasProfileType ? "/" : "/onboarding/profile-type");

      navigate(redirectTo, { replace: true });
    } catch (err) {
      console.error('Error en login:', err);
      const errorMessage = err.response?.data?.message ||
                         "Email o contraseña incorrectos";
      setLoginMsg(errorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGuestAccess = () => {
    enterGuestMode();
    navigate("/", { replace: true });
  };

  return (
    <div className="auth-landing-container">
      <div className="auth-landing-wrapper">
        <aside className="auth-visual-panel" aria-hidden="true">
          <div className="auth-visual-copy">
            <span className="auth-visual-eyebrow">AUTISI</span>
            <h2>Un espacio para acompañarte a tu manera</h2>
            <p>Encontrá herramientas, información y una comunidad pensadas para vos.</p>
          </div>
          <img src={communityIllustration} alt="" className="auth-visual-illustration" />
        </aside>
        {/* Formulario centrado de una columna */}
        <div className={`auth-form-card auth-form-card--${activeTab}`}>
          {/* Encabezado con logo */}
          <div className="auth-header">
            <img
              src={logo}
              alt="AutiSi Logo"
              className="auth-header-logo"
            />
            <p className="auth-header-subtitle">
              Tu calma, a tu manera
            </p>
            <h1 className="auth-header-title">
              {activeTab === "registro" ? "Crear tu cuenta" : "Iniciar sesión"}
            </h1>
          </div>

          {/* Formulario */}
          {activeTab === "registro" ? (
            <form onSubmit={submitRegistro} className="auth-form" noValidate>
              {/* Selector de perfil */}
              <div className="auth-form-group profile-selector">
                <p className="auth-label" id="profile-selector-label">
                  ¿Cómo vas a usar AutiSi?
                </p>
                <div className="auth-profile-grid" role="radiogroup" aria-labelledby="profile-selector-label">
                  {PERFILES_ONBOARDING.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      className={`auth-profile-card ${regForm.tipoUsuario === profile.id ? 'selected' : ''}`}
                      onClick={() => setRegForm({ ...regForm, tipoUsuario: profile.id })}
                      aria-pressed={regForm.tipoUsuario === profile.id}
                      aria-label={profile.title}
                    >
                      <span className="auth-profile-icon" aria-hidden="true">
                        {regForm.tipoUsuario === profile.id && <Check size={16} />}
                      </span>
                      <span className="auth-profile-name">{profile.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="auth-form-group">
                <label className="auth-label" htmlFor="reg-nombre">
                  Nombre
                </label>
                <input
                  id="reg-nombre"
                  type="text"
                  name="nombre"
                  value={regForm.nombre}
                  onChange={onRegChange}
                  className={`auth-input ${regErrors.nombre ? "has-error" : ""}`}
                  aria-invalid={Boolean(regErrors.nombre)}
                  aria-describedby={regErrors.nombre ? "error-nombre" : undefined}
                />
                {regErrors.nombre && (
                  <p id="error-nombre" className="auth-field-error">{regErrors.nombre}</p>
                )}
              </div>

              <div className="auth-form-group">
                <label className="auth-label" htmlFor="reg-email">
                  Correo electrónico
                </label>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  value={regForm.email}
                  onChange={onRegChange}
                  className={`auth-input ${regErrors.email ? "has-error" : ""}`}
                  aria-invalid={Boolean(regErrors.email)}
                  aria-describedby={regErrors.email ? "error-email" : undefined}
                />
                {regErrors.email && (
                  <p id="error-email" className="auth-field-error">{regErrors.email}</p>
                )}
              </div>

              <div className="auth-form-group">
                <label className="auth-label" htmlFor="reg-password">
                  Contraseña
                </label>
                <div className="auth-password-wrapper">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={regForm.password}
                    onChange={onRegChange}
                    className={`auth-input ${regErrors.password ? "has-error" : ""}`}
                    aria-invalid={Boolean(regErrors.password)}
                    aria-describedby={regErrors.password ? "error-password" : undefined}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {regErrors.password && (
                  <p id="error-password" className="auth-field-error">{regErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="auth-button"
              >
                {regLoading ? "Creando cuenta..." : "Crear cuenta"}
              </button>

              {regMsg && (
                <p className={`auth-message ${
                  regMsg.includes("cuenta") || regMsg.includes("Ingresando")
                    ? "success"
                    : "error"
                }`}>
                  {regMsg}
                </p>
              )}

              {/* Enlace a inicio de sesión */}
              <div className="auth-switch">
                <p className="auth-switch-text">
                  ¿Ya tenés cuenta?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("login");
                    setRegMsg("");
                    setLoginMsg("");
                  }}
                  className="auth-switch-button"
                >
                  Iniciá sesión
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={submitLogin} className="auth-form">
              <div className="auth-form-group">
                <label className="auth-label" htmlFor="login-email">
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  value={loginForm.email}
                  onChange={onLoginChange}
                  required
                  className="auth-input"
                />
              </div>

              <div className="auth-form-group">
                <label className="auth-label" htmlFor="login-password">
                  Contraseña
                </label>
                <div className="auth-password-wrapper">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={loginForm.password}
                    onChange={onLoginChange}
                    required
                    className="auth-input"
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="auth-button"
              >
                {loginLoading ? "Iniciando sesión..." : "Iniciar sesión"}
              </button>

              {loginMsg && (
                <p className="auth-message error">
                  {loginMsg}
                </p>
              )}

              {/* Enlace a registro */}
              <div className="auth-switch">
                <p className="auth-switch-text">
                  ¿No tenés cuenta?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("registro");
                    setRegMsg("");
                    setLoginMsg("");
                  }}
                  className="auth-switch-button"
                >
                  Crear cuenta
                </button>
              </div>
            </form>
          )}

          {/* Guest access */}
          <div className="auth-guest-access">
            <button
              type="button"
              onClick={handleGuestAccess}
              className="auth-guest-button"
            >
              Explorar sin iniciar sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLanding;


