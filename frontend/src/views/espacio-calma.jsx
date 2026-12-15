import React from "react";
import { Link } from "react-router-dom";
import {
  ListChecks,
  PhoneCall,
  ChevronRight,
} from "lucide-react";
import {
  IconoTecnicas,
  IconoHistorialEmociones,
  IconoMapa,
  IconoEspacioCalma,
  IconoGuardados,
} from "../components/AppIcons.jsx";
import "../styles/espacio-calma.css";

const TECNICAS = [
  {
    to: "/tecnicas",
    icon: IconoTecnicas,
    title: "Técnicas de autorregulación",
    description: "Respiración y ejercicios breves para bajar el ritmo.",
  },
  {
    to: "/pictogramas",
    icon: ListChecks,
    title: "Pictogramas",
    description: "Imágenes claras para anticipar y ordenar pasos.",
  },
  {
    to: "/historial-emociones",
    icon: IconoHistorialEmociones,
    title: "Historial de emociones",
    description: "Revisá cómo viniste sintiéndote estos días.",
  },
];

const TELEFONOS = [
  {
    nombre: "Emergencias",
    detalle: "Policía, bomberos y salud",
    numero: "911",
    href: "tel:911",
  },
  {
    nombre: "Línea 102",
    detalle: "Atención para niñez y adolescencia",
    numero: "102",
    href: "tel:102",
  },
];

const LUGARES = [
  {
    to: "/mapa",
    icon: IconoMapa,
    title: "Mapa de lugares",
    description: "Lugares inclusivos y tranquilos cerca tuyo.",
  },
  {
    to: "/lugares-guardados",
    icon: IconoGuardados,
    title: "Mis lugares guardados",
    description: "Tus espacios de calma favoritos, a mano.",
  },
];

/**
 * Espacio de Calma - vista de bajo estímulo visual.
 * Sin mascota, sin animaciones, textos breves y bloques bien separados.
 */
const EspacioCalma = () => {
  return (
    <div className="calma-page">
      <header className="calma-header">
        <span className="calma-header-icon" style={{ display: 'inline-flex', marginBottom: '0.5rem' }} aria-hidden="true">
          <IconoEspacioCalma size={30} />
        </span>
        <h1>Espacio de Calma</h1>
        <p>Herramientas suaves para acompañarte cuando lo necesites.</p>
      </header>

      <section className="calma-section" aria-labelledby="calma-tecnicas-title">
        <h2 id="calma-tecnicas-title" className="calma-section-title">
          Regularme ahora
        </h2>
        <div className="calma-list">
          {TECNICAS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="calma-card">
                <span className="calma-card-icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <span className="calma-card-copy">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
                <ChevronRight size={18} className="calma-card-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="calma-section" aria-labelledby="calma-telefonos-title">
        <h2 id="calma-telefonos-title" className="calma-section-title">
          Teléfonos de apoyo
        </h2>
        <div className="calma-list">
          {TELEFONOS.map((item) => (
            <a key={item.numero} href={item.href} className="calma-card">
              <span className="calma-card-icon" aria-hidden="true">
                <PhoneCall size={22} />
              </span>
              <span className="calma-card-copy">
                <strong>{item.nombre}</strong>
                <small>{item.detalle}</small>
              </span>
              <span className="calma-card-number">{item.numero}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="calma-section" aria-labelledby="calma-lugares-title">
        <h2 id="calma-lugares-title" className="calma-section-title">
          Lugares tranquilos
        </h2>
        <div className="calma-list">
          {LUGARES.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="calma-card">
                <span className="calma-card-icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <span className="calma-card-copy">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
                <ChevronRight size={18} className="calma-card-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default EspacioCalma;
