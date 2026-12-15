import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/navbar";
import Sidebar from "./components/Sidebar";
import Registro from "./views/registro";
import MapaLugares from "./components/mapalugares";
import Login from "./views/login";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./views/home";
import MisResenas from "./views/misresenas";
import LugaresGuardados from "./views/lugares-guardados.jsx";
import Contacto from "./views/contacto.jsx";
import Perfil from "./components/dashboard/Dashboard";
import TecnicasAutorregulacion from "./views/tecnicas-autorregulacion.jsx";
import ChecklistPersonalizado from "./views/checklist.jsx";
import Profesionales from "./views/profesionales";
import Comunidad from "./views/comunidad.jsx";
import ComunidadPerfil from "./views/ComunidadPerfil.jsx";
import Notificaciones from "./views/Notificaciones.jsx";
import InformacionAutismo from "./views/informacion-autismo.jsx";
import MiFamilia from "./views/MiFamilia.jsx";
import AcompanamientoFamiliar from "./views/AcompanamientoFamiliar.jsx";
import MobileNavigation from "./components/MobileNavigation";
import AdminPageLayout from "./admin/AdminPageLayout";
import Dashboard from "./admin/Dashboard";
import AdminProfesionales from "./admin/Profesionales";
import AdminContenido from "./admin/Contenido";
import Notifications from "./admin/Notifications";
import LugaresModeracion from "./admin/LugaresModeracion";
import ComunidadAdmin from "./admin/ComunidadAdmin";
import { useAuth } from "./context/AuthContext.jsx";
import NotificationPermission from "./components/NotificationPermission.jsx";
import OnboardingWelcome from "./components/OnboardingWelcome";
import OnboardingIntro from "./components/OnboardingIntro";
import OnboardingProfileType from "./components/OnboardingProfileType";
import OnboardingPreferences from "./components/OnboardingPreferences";
import AuthLanding from "./components/AuthLanding";
import HistorialEmociones from "./views/historial-emociones.jsx";
import { MisLugaresPage, VinculosFamiliaresPage } from "./views/MisEspaciosPage.jsx";
import Pictogramas from "./views/pictogramas.jsx";
import AutiSiPlus from "./views/AutiSiPlus.jsx";
import Configuracion from "./views/Configuracion.jsx";
import EstablecimientoInclusivo from "./views/EstablecimientoInclusivo.jsx";
import EspacioCalma from "./views/espacio-calma.jsx";
import "./styles/chips-unificados.css";

const App = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  const { isAdmin, user, guestMode } = useAuth();
  const isAuthenticated = Boolean(user) && !guestMode;
  const canNavigateApp = isAuthenticated || guestMode;
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isAuthRoute = location.pathname.startsWith("/login") || location.pathname.startsWith("/registro");
  const isLoginLanding = location.pathname === "/" && !user && !guestMode;
  const isStandaloneAuth = isAuthRoute || isLoginLanding;
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const showMainNavbar = !location.pathname.startsWith("/onboarding") && !isStandaloneAuth;
  const isMapRoute = location.pathname === "/mapa";
  const showSidebar = isDesktop && canNavigateApp && !location.pathname.startsWith("/onboarding") && !isAdminRoute && !isStandaloneAuth;
  const showMobileNav = !isDesktop && !location.pathname.startsWith("/onboarding") && !isAdminRoute && !isStandaloneAuth;

  // Componente para proteger rutas de admin
  const AdminRoute = ({ children }) => {
    if (!isAdmin) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <>
      {/* Skip link para navegación por teclado */}
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      {!isStandaloneAuth && showSidebar && <Sidebar />}
      {!isStandaloneAuth && !isAdminRoute && !isDesktop && showMainNavbar && <Navbar />}
      <main
        id="main-content"
        className={`app-main${isMapRoute || isStandaloneAuth ? " app-main--flush" : ""}${showSidebar ? " app-main--with-sidebar" : ""}${isAdminRoute ? " app-main--admin" : ""}`}
      >
        <Routes>
          {/* Rutas de autenticación sin layout principal */}
          <Route path="/login" element={<AuthLanding initialTab="login" />} />
          <Route path="/registro" element={<AuthLanding initialTab="registro" />} />

          {/* Rutas principales */}
          <Route path="/" element={<Home />} />
          <Route path="/onboarding" element={<OnboardingWelcome />} />
          <Route path="/onboarding/intro" element={<OnboardingIntro />} />
          <Route path="/onboarding/profile-type" element={<OnboardingProfileType />} />
          <Route path="/onboarding/preferences" element={<OnboardingPreferences />} />
          <Route path="/mapa" element={<MapaLugares />} />
          <Route
            path="/contacto"
            element={
              <ProtectedRoute>
                <Contacto />
              </ProtectedRoute>
            }
          />
          <Route path="/tecnicas" element={<TecnicasAutorregulacion />} />
          <Route path="/espacio-calma" element={<EspacioCalma />} />
          <Route path="/autisi-plus" element={<AutiSiPlus />} />
          <Route
            path="/mis-resenas"
            element={
              <ProtectedRoute>
                <MisResenas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lugares-guardados"
            element={
              <ProtectedRoute>
                <LugaresGuardados />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <Perfil />
              </ProtectedRoute>
            }
          />
          <Route
            path="/configuracion"
            element={
              <ProtectedRoute>
                <Configuracion />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mi-familia/vinculacion/:vinculacionId"
            element={
              <ProtectedRoute>
                <AcompanamientoFamiliar />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mi-familia/:personaId?"
            element={
              <ProtectedRoute>
                <MiFamilia />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil/comunidad"
            element={
              <ProtectedRoute>
                <ComunidadPerfil />
              </ProtectedRoute>
            }
          />
          <Route path="/comunidad/usuarios/:userId" element={<ComunidadPerfil />} />
          <Route
            path="/comunidad/publicacion/:postId"
            element={
              <ProtectedRoute>
                <Comunidad />
              </ProtectedRoute>
            }
          />
          <Route
            path="/historial-emociones"
            element={
              <ProtectedRoute>
                <HistorialEmociones />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checklist"
            element={
              <ProtectedRoute>
                <ChecklistPersonalizado />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pictogramas"
            element={
              <ProtectedRoute>
                <Pictogramas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-lugares-propuestos"
            element={
              <ProtectedRoute>
                <MisLugaresPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vinculos-familiares"
            element={
              <ProtectedRoute>
                <VinculosFamiliaresPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profesionales"
            element={
              <ProtectedRoute>
                <Profesionales />
              </ProtectedRoute>
            }
          />
          <Route path="/centro-informacion" element={<Navigate to="/informacion-autismo" replace />} />
          <Route path="/informacion-autismo" element={<InformacionAutismo />} />
          <Route path="/establecimiento-inclusivo" element={<ProtectedRoute><EstablecimientoInclusivo /></ProtectedRoute>} />
          <Route
            path="/notificaciones"
            element={
              <ProtectedRoute>
                <Notificaciones />
              </ProtectedRoute>
            }
          />
          <Route
            path="/comunidad"
            element={
              <ProtectedRoute>
                <Comunidad />
              </ProtectedRoute>
            }
          />
          <Route
            path="/comunidad/guardados"
            element={
              <ProtectedRoute>
                <Comunidad />
              </ProtectedRoute>
            }
          />
          {/* Rutas del Panel de Administración */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Dashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/lugares"
            element={
              <AdminRoute>
                <LugaresModeracion />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/profesionales"
            element={
              <AdminRoute>
                <AdminProfesionales />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/comunidad"
            element={
              <AdminRoute>
                <ComunidadAdmin />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <AdminRoute>
                <AdminPageLayout title="Gestión de Usuarios" description="Administra los usuarios de la plataforma">
                  <div className="admin-moderation__empty">
                    <h2>Gestión de usuarios</h2>
                    <p>Esta sección estará disponible próximamente.</p>
                  </div>
                </AdminPageLayout>
              </AdminRoute>
            }
          />
          <Route
            path="/admin/notificaciones"
            element={
              <AdminRoute>
                <Notifications />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/contenido"
            element={
              <AdminRoute>
                <AdminContenido />
              </AdminRoute>
            }
          />
        </Routes>
      </main>
      {!isStandaloneAuth && showMobileNav && <MobileNavigation />}
      {!isStandaloneAuth && <NotificationPermission />}
    </>
  );
};

export default App;
