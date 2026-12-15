import React, { useId } from "react";

const baseProps = ({ size = 24, className = "", style, ...rest }) => ({
  width: size,
  height: size,
  viewBox: undefined,
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  className,
  style,
  "aria-hidden": true,
  focusable: "false",
  ...rest,
});

export const IconoInicio = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M20 17.9811V10.3545C20 9.82478 19.7206 9.33436 19.265 9.06421L12.795 5.228C12.3086 4.924 11.6914 4.924 11.205 5.228L4.705 9.2905C4.26643 9.56461 4 10.0453 4 10.5625V17.9811C4 19.3618 5.11929 20.4811 6.5 20.4811H17.5C18.8807 20.4811 20 19.3618 20 17.9811Z" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M14.5 20.5V17.25C14.5 16.0074 13.4926 15 12.25 15C11.0074 15 10 16.0074 10 17.25V20.5" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoMapa = ({ size = 24, className = "", style, ...rest }) => {
  const maskId = useId();
  return (
    <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 25 26">
      <mask id={maskId} fill="white">
        <path d="M20 12.3333C20 15.883 15.5385 20.8972 13.4976 23.0053C12.9456 23.5755 12.0544 23.5755 11.5024 23.0053C9.4615 20.8972 5 15.883 5 12.3333C5 7.73096 8.35786 4 12.5 4C16.6421 4 20 7.73096 20 12.3333Z" />
      </mask>
      <path d="M20 12.3333C20 15.883 15.5385 20.8972 13.4976 23.0053C12.9456 23.5755 12.0544 23.5755 11.5024 23.0053C9.4615 20.8972 5 15.883 5 12.3333C5 7.73096 8.35786 4 12.5 4C16.6421 4 20 7.73096 20 12.3333Z" strokeWidth="3.5" stroke="currentColor" mask={`url(#${maskId})`} />
      <path d="M12.6 14.6C12.6 14.6 9.35 12.65 9.35 10.75C9.35 9.75 10.1 9 11.05 9C11.75 9 12.35 9.4 12.6 9.95C12.85 9.4 13.45 9 14.15 9C15.1 9 15.85 9.75 15.85 10.75C15.85 12.65 12.6 14.6 12.6 14.6Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    </svg>
  );
};

export const IconoComunidad = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 25 25">
    <path d="M11 3.95833C6.00642 3.95833 1.95833 7.81055 1.95833 12.5625C1.95833 14.3712 2.54564 16.0494 3.54883 17.4365L2.54167 21.0208L6.40625 20.0136C7.75962 20.7485 9.32898 21.1667 11 21.1667C15.9936 21.1667 20.0417 17.3144 20.0417 12.5625C20.0417 7.81055 15.9936 3.95833 11 3.95833Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M8.08333 12.7083H8.95833" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M13.0417 12.7083H13.9167" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoPerfil = ({ size = 24, className = "", style, ...rest }) => {
  const maskId = useId();
  return (
    <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
      <circle cx="12.25" cy="8.25" r="3.25" strokeWidth="1.75" stroke="currentColor" />
      <mask id={maskId} fill="white">
        <path d="M5 18.9706C5 16.2254 7.22541 14 9.97059 14H15.0294C17.7746 14 20 16.2254 20 18.9706V18.9706C20 19.8153 19.3153 20.5 18.4706 20.5H6.52941C5.68474 20.5 5 19.8153 5 18.9706V18.9706Z" />
      </mask>
      <path d="M6.52941 20.5H18.4706C19.3153 20.5 20 19.8153 20 18.9706V18.9706C20 16.2254 17.7746 14 15.0294 14H9.97059C7.22541 14 5 16.2254 5 18.9706V18.9706C5 19.8153 5.68474 20.5 6.52941 20.5Z" strokeWidth="3.5" stroke="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
};

export const IconoTecnicas = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 30 24">
    <path d="M0.875 20.3009H8.875V12.6552H16.875V5.00946H24.875V20.3009H0.875Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M8.875 18.6019V13.5047C8.875 13.2716 9.13715 12.9156 9.47882 12.7353C9.60332 12.6695 9.74645 12.6552 9.88724 12.6552L15.275 12.6552H16.075M16.875 10.9562V6.70852C16.875 6.13588 17.195 4.99249 18.475 5.00004L23.275 5.00946H24.075C24.5168 5.00946 24.875 5.36764 24.875 5.80946V6.70852V8.40758C24.875 13.1649 24.875 17.186 24.875 18.6019V20.301" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoChecklist = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M15.5 4.5H16.5C17.8807 4.5 19 5.61929 19 7V18.5C19 19.8807 17.8807 21 16.5 21H7.5C6.11929 21 5 19.8807 5 18.5V7C5 5.61929 6.11929 4.5 7.5 4.5H8.5" strokeWidth="1.75" stroke="currentColor" />
    <path d="M8 10L9.2 11.2L11 9" strokeLinecap="round" stroke="currentColor" />
    <path d="M8 16L9.2 17.2L11 15" strokeLinecap="round" stroke="currentColor" />
    <line x1="12.7" y1="9.5" x2="16" y2="9.5" strokeLinecap="round" stroke="currentColor" />
    <line x1="12.7" y1="15.5" x2="16" y2="15.5" strokeLinecap="round" stroke="currentColor" />
    <path d="M9.8 6H14.2C14.6418 6 15 5.64183 15 5.2V4.5C15 3.67157 14.3284 3 13.5 3H10.5C9.67157 3 9 3.67157 9 4.5V5.2C9 5.64183 9.35817 6 9.8 6Z" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoInfo = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
    <line x1="12.175" y1="10.875" x2="12.175" y2="16.125" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <circle cx="12.2" cy="8" r="1" fill="currentColor" />
  </svg>
);

export const IconoNotis = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 25 25">
    <path d="M19.5 15.5L18.5 10C18.2188 7.18839 15.8482 5 13.0226 5H11.9774C9.1518 5 6.78116 7.18839 6.5 10L5.5 15.5" strokeWidth="1.75" stroke="currentColor" />
    <path d="M5 15.5H20" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M14.5 18.25C14.5 19.2165 13.7165 20 12.75 20C11.7835 20 11 19.2165 11 18.25" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M11.5 4.5C11.5 3.67157 12.1716 3 13 3C13.8284 3 14.5 3.67157 14.5 4.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoRecursos = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M3 9.5V18.5C3 19.6046 3.89543 20.5 5 20.5H20C21.1046 20.5 22 19.6046 22 18.5V10.5C22 9.94772 21.5523 9.5 21 9.5H14H3Z" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
    <path d="M22 18.5V9C22 7.89543 21.1051 7 20.0005 7H19.5H13.5193C12.6418 7 11.8943 6.36558 11.75 5.5C11.6057 4.63442 10.8568 4 9.97931 4H5C3.89543 4 3 4.89543 3 6V11.5" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoResenas = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M8 14H13.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M8 10H16" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <rect x="4.875" y="4.875" width="14.55" height="14.55" rx="3.125" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoEspacioCalma = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M20.5 12C20.5 16.6944 16.6944 20.5 12 20.5C7.30558 20.5 3.5 16.6944 3.5 12C3.5 7.30558 7.30558 3.5 12 3.5C16.6944 3.5 20.5 7.30558 20.5 12Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M9.2 14.5H15C16.1 14.5 17 13.6 17 12.5C17 11.46 16.2 10.61 15.18 10.51C14.85 9.07 13.56 8 12.02 8C10.35 8 9 9.35 9 11.02C9 11.1 9 11.18 9.01 11.26C8.14 11.5 7.5 12.29 7.5 13.23C7.5 13.93 8.26 14.5 9.2 14.5Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoAmbienteVisual = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 25 24">
    <circle cx="12.5" cy="12.5" r="4.5" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
    <line x1="12.125" y1="23.125" x2="12.125" y2="19.875" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="12.125" y1="4.125" x2="12.125" y2="0.875" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="20.9706" y1="5.23744" x2="18.6725" y2="7.53554" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="7.53554" y1="18.6725" x2="5.23744" y2="20.9706" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="24.125" y1="12.875" x2="20.875" y2="12.875" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="5.125" y1="12.875" x2="1.875" y2="12.875" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="20.2479" y1="20.4853" x2="17.9498" y2="18.1872" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <line x1="6.81283" y1="7.05025" x2="4.51473" y2="4.75215" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoTexturas = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 25">
    <path d="M5.03125 13.9735V4.32197C5.03125 3.17758 5.95948 2.25379 7.10937 2.25379C8.25927 2.25379 9.1875 3.17758 9.1875 4.32197V11.2159V2.94318C9.1875 1.79879 10.1157 0.875 11.2656 0.875C12.4155 0.875 13.3437 1.79879 13.3437 2.94318V11.2159V5.01136C13.3437 3.86697 14.272 2.94318 15.4219 2.94318C16.5718 2.94318 17.5 3.86697 17.5 5.01136V15.3523C17.5 19.9161 13.7732 23.625 9.1875 23.625H7.80208C3.97833 23.625 0.875 20.5365 0.875 16.7311V12.5947C0.875 11.4503 1.80323 10.5265 2.95312 10.5265C4.10302 10.5265 5.03125 11.4503 5.03125 12.5947V13.9735Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoEmociones = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M8.5 14C9.5 15.3 10.7 16 12 16C13.3 16 14.5 15.3 15.5 14" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <circle cx="12" cy="12" r="8.5" strokeWidth="1.75" stroke="currentColor" />
    <circle cx="9" cy="9.5" r="1" fill="currentColor" />
    <circle cx="15" cy="9.5" r="1" fill="currentColor" />
  </svg>
);

export const IconoHistorialEmociones = IconoEmociones;

export const IconoInclusion = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M9 4V11H15L17.5 16H19.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M9 8H14.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <circle cx="9" cy="16" r="4" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoFamiiaComunidad = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M20 17.9811V10.3545C20 9.82478 19.7206 9.33436 19.265 9.06421L12.795 5.228C12.3086 4.924 11.6914 4.924 11.205 5.228L4.705 9.2905C4.26643 9.56461 4 10.0453 4 10.5625V17.9811C4 19.3618 5.11929 20.4811 6.5 20.4811H17.5C18.8807 20.4811 20 19.3618 20 17.9811Z" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M12.25 17.6C12.25 17.6 9 15.65 9 13.75C9 12.75 9.75 12 10.7 12C11.4 12 12 12.4 12.25 12.95C12.5 12.4 13.1 12 13.8 12C14.75 12 15.5 12.75 15.5 13.75C15.5 15.65 12.25 17.6 12.25 17.6Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoProfesionales = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M12 3.5L19 6.5V11.8C19 16.3 15.95 19.6 12 21C8.05 19.6 5 16.3 5 11.8V6.5L12 3.5Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M12 15.6C12 15.6 9.1 13.7 9.1 11.7C9.1 10.65 9.9 9.9 10.85 9.9C11.4 9.9 11.8 10.18 12 10.6C12.2 10.18 12.6 9.9 13.15 9.9C14.1 9.9 14.9 10.65 14.9 11.7C14.9 13.7 12 15.6 12 15.6Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoGuardados = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 27 27">
    <path d="M15.4692 20.0617L18.0617 21.439C19.3938 22.1467 21 21.1812 21 19.6728V8C21 6.89543 20.1046 6 19 6H11C9.89543 6 9 6.89543 9 8V19.6728C9 21.1812 10.6062 22.1467 11.9383 21.439L14.5308 20.0617C14.8242 19.9059 15.1758 19.9059 15.4692 20.0617Z" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoComunidadExperiencias = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 44 44">
    <path d="M22 11.9167C17.9667 8.98335 12.4667 8.25002 7.33334 9.16668V33C12.4667 32.0833 17.9667 32.8167 22 35.75C26.0333 32.8167 31.5333 32.0833 36.6667 33V9.16668C31.5333 8.25002 26.0333 8.98335 22 11.9167Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M22 11.9167V35.75" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoHerramientasEstrategias = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M8.5 14.5C7.2 13.4 6.5 11.8 6.5 10C6.5 6.96 8.96 4.5 12 4.5C15.04 4.5 17.5 6.96 17.5 10C17.5 11.8 16.8 13.4 15.5 14.5C14.8 15.1 14.5 15.8 14.5 16.6H9.5C9.5 15.8 9.2 15.1 8.5 14.5Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M10 19.5H14" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoComprension = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="3 0 21 15">
    <path d="M4 7.5C4 7.5 7.5 1 13.5 1C19.5 1 23 7.5 23 7.5C23 7.5 19.5 14 13.5 14C7.5 14 4 7.5 4 7.5Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M16 7.5C16 8.88071 14.8807 10 13.5 10C12.1193 10 11 8.88071 11 7.5C11 6.11929 12.1193 5 13.5 5C14.8807 5 16 6.11929 16 7.5Z" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoMeGusta = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M12 19.2L5.3 12.9C3.4 11.1 3.4 8.1 5.3 6.3C7.1 4.6 10 4.6 11.7 6.3L12 6.6L12.3 6.3C14 4.6 16.9 4.6 18.7 6.3C20.6 8.1 20.6 11.1 18.7 12.9L12 19.2Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoPictogramas = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M5.25 13.5H8.75C9.7165 13.5 10.5 14.2835 10.5 15.25V18.75C10.5 19.7165 9.7165 20.5 8.75 20.5H5.25C4.2835 20.5 3.5 19.7165 3.5 18.75V15.25C3.5 14.2835 4.2835 13.5 5.25 13.5Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M20.6 17C20.6 18.9882 18.9882 20.6 17 20.6C15.0118 20.6 13.4 18.9882 13.4 17C13.4 15.0118 15.0118 13.4 17 13.4C18.9882 13.4 20.6 15.0118 20.6 17Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M9.22528 10.4167H13.9565C14.705 10.4167 15.1987 9.63748 14.879 8.96071L12.5134 3.9528C12.1453 3.17353 11.0366 3.17354 10.6684 3.9528L8.30282 8.96072C7.98314 9.63748 8.47681 10.4167 9.22528 10.4167Z" strokeWidth="1.78535" stroke="currentColor" />
  </svg>
);

export const IconoAcompanamiento = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M12 19.2L5.3 12.9C3.4 11.1 3.4 8.1 5.3 6.3C7.1 4.6 10 4.6 11.7 6.3L12 6.6L12.3 6.3C14 4.6 16.9 4.6 18.7 6.3C20.6 8.1 20.6 11.1 18.7 12.9L12 19.2Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoAlternativasSensoriales = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M3 8.5C5 6.5 7.5 6.5 9.5 8.5C11.5 10.5 14 10.5 16 8.5C18 6.5 19.5 7 21 8.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M3 13.5C5 11.5 7.5 11.5 9.5 13.5C11.5 15.5 14 15.5 16 13.5C18 11.5 19.5 12 21 13.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M6 18C7.5 16.8 9.5 16.8 11 18C12.5 19.2 14.5 19.2 16 18" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoAprobado = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M20.5 12C20.5 16.6944 16.6944 20.5 12 20.5C7.30558 20.5 3.5 16.6944 3.5 12C3.5 7.30558 7.30558 3.5 12 3.5C16.6944 3.5 20.5 7.30558 20.5 12Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M8.8 12.2L11 14.4L15.4 9.8" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoContaQueEsperas = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 25 25">
    <path d="M11 3.95833C6.00642 3.95833 1.95834 7.81055 1.95834 12.5625C1.95834 14.3712 2.54565 16.0494 3.54883 17.4365L2.54167 21.0208L6.40625 20.0136C7.75962 20.7485 9.32899 21.1667 11 21.1667C15.9936 21.1667 20.0417 17.3144 20.0417 12.5625C20.0417 7.81055 15.9936 3.95833 11 3.95833Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoPendiente = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 18 18">
    <path d="M16.875 8.875C16.875 13.2933 13.2933 16.875 8.875 16.875C4.45672 16.875 0.875 13.2933 0.875 8.875C0.875 4.45672 4.45672 0.875 8.875 0.875C13.2933 0.875 16.875 4.45672 16.875 8.875Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M8.375 5.875V8.875L10.375 10.2083" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoRechazados = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M20.5 12C20.5 16.6944 16.6944 20.5 12 20.5C7.30558 20.5 3.5 16.6944 3.5 12C3.5 7.30558 7.30558 3.5 12 3.5C16.6944 3.5 20.5 7.30558 20.5 12Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M9.6 9.60001L14.4 14.4" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M14.4 9.60001L9.6 14.4" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoFiltros = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M10 13.7515V15.7639C10 16.5215 10.428 17.214 11.1056 17.5528C12.4354 18.2177 14 17.2507 14 15.7639V13.7515C14 13.267 14.1758 12.799 14.4948 12.4345L18.0976 8.31701C19.2291 7.02384 18.3108 5 16.5925 5H7.40754C5.68922 5 4.77086 7.02384 5.90238 8.31701L9.50515 12.4345C9.82416 12.799 10 13.267 10 13.7515Z" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoHorario = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 18 18">
    <path d="M16.875 8.875C16.875 13.2933 13.2933 16.875 8.875 16.875C4.45672 16.875 0.875 13.2933 0.875 8.875C0.875 4.45672 4.45672 0.875 8.875 0.875C13.2933 0.875 16.875 4.45672 16.875 8.875Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M8.375 5.875V8.875L10.375 10.2083" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoOnline = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M18.5 10C18.5 13.5899 15.5899 16.5 12 16.5C8.41015 16.5 5.5 13.5899 5.5 10C5.5 6.41015 8.41015 3.5 12 3.5C15.5899 3.5 18.5 6.41015 18.5 10Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M14.2 9.99999C14.2 11.215 13.215 12.2 12 12.2C10.785 12.2 9.8 11.215 9.8 9.99999C9.8 8.78496 10.785 7.79999 12 7.79999C13.215 7.79999 14.2 8.78496 14.2 9.99999Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M12 17V20.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M8 20.5H16" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoTelefono = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M8.5 2.5H15.5C16.8807 2.5 18 3.61929 18 5V19C18 20.3807 16.8807 21.5 15.5 21.5H8.5C7.11929 21.5 6 20.3807 6 19V5C6 3.61929 7.11929 2.5 8.5 2.5Z" strokeWidth="1.75" stroke="currentColor" />
    <path d="M10.5 18H13.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoUbicacion = ({ size = 24, className = "", style, ...rest }) => {
  const maskId = useId();
  return (
    <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 25 26">
      <mask id={maskId} fill="white">
        <path d="M20 12.3333C20 15.883 15.5385 20.8972 13.4976 23.0053C12.9456 23.5755 12.0544 23.5755 11.5024 23.0053C9.4615 20.8972 5 15.883 5 12.3333C5 7.73096 8.35786 4 12.5 4C16.6421 4 20 7.73096 20 12.3333Z" />
      </mask>
      <path d="M20 12.3333C20 15.883 15.5385 20.8972 13.4976 23.0053C12.9456 23.5755 12.0544 23.5755 11.5024 23.0053C9.4615 20.8972 5 15.883 5 12.3333C5 7.73096 8.35786 4 12.5 4C16.6421 4 20 7.73096 20 12.3333Z" strokeWidth="3.5" stroke="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
};

export const IconoCompartir = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <circle cx="6.5" cy="12" r="2.5" strokeWidth="1.75" stroke="currentColor" />
    <circle cx="17.5" cy="6.5" r="2.5" strokeWidth="1.75" stroke="currentColor" />
    <circle cx="17.5" cy="17.5" r="2.5" strokeWidth="1.75" stroke="currentColor" />
    <path d="M15.0754 16.4925L8.30761 13" strokeWidth="1.75" stroke="currentColor" />
    <path d="M15.7286 7.85516L8.92039 11.2681" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoEditar = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.6 4.39999C16.0214 4.04486 16.5607 3.86082 17.1113 3.88427C17.6619 3.90773 18.1837 4.13697 18.5733 4.52665C18.963 4.91633 19.1923 5.43806 19.2157 5.98865C19.2392 6.53924 19.0551 7.07859 18.7 7.49999L8.58618 17.6138C8.52979 17.6702 8.45913 17.7102 8.38177 17.7296L5.21144 18.5221C4.88919 18.6027 4.5973 18.3108 4.67786 17.9886L5.471 14.816C5.48999 14.74 5.5289 14.6705 5.5837 14.6146L15.6 4.39999Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoEmergencia = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M7 16V12.5C7 11.1739 7.52678 9.90215 8.46447 8.96447C9.40215 8.02678 10.6739 7.5 12 7.5C13.3261 7.5 14.5979 8.02678 15.5355 8.96447C16.4732 9.90215 17 11.1739 17 12.5V16" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M6.6 16H17.4C18.2837 16 19 16.7163 19 17.6V17.6C19 18.4837 18.2837 19.2 17.4 19.2H6.6C5.71634 19.2 5 18.4837 5 17.6V17.6C5 16.7163 5.71634 16 6.6 16Z" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
    <path d="M12 3.5V5.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M5.5 6.5L6.9 7.9" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M18.5 6.5L17.1 7.9" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M9.8 11.5C9.90618 11.118 10.1093 10.77 10.3896 10.4896C10.67 10.2093 11.018 10.0062 11.4 9.89999" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoEliminar = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M4 7H20" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M10 7V5.2C10 4.88174 10.1264 4.57652 10.3515 4.35147C10.5765 4.12643 10.8817 4 11.2 4H12.8C12.9576 4 13.1136 4.03104 13.2592 4.09134C13.4048 4.15165 13.5371 4.24004 13.6485 4.35147C13.76 4.4629 13.8483 4.59519 13.9087 4.74078C13.969 4.88637 14 5.04241 14 5.2V7" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
    <path d="M6.8 7L8 18.8C8.05004 19.3481 8.30373 19.8576 8.71101 20.2279C9.1183 20.5981 9.64958 20.8023 10.2 20.8H13.8C14.3504 20.8023 14.8817 20.5981 15.289 20.2279C15.6963 19.8576 15.95 19.3481 16 18.8L17.2 7" strokeWidth="1.75" strokeLinejoin="round" stroke="currentColor" />
    <path d="M12 11V16.8" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);


/* ===== PLACEHOLDERS (iconos pendientes de subir) ===== */
export const IconoBuscar = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="7" strokeWidth="1.75" stroke="currentColor" />
    <path d="M21 21L16.65 16.65" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoCerrar = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M6 6L18 18" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M18 6L6 18" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoFlechaDerecha = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoFlechaAbajo = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M6 9.5L12 15.5L18 9.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoFlechaArriba = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M6 14.5L12 8.5L18 14.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);

export const IconoMas = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoMail = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoOjo = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoEnviar = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoMenu = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M4.5 7H19.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M4.5 12H19.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M4.5 17H19.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoCerrarSesion = ({ size = 24, className = "", style, ...rest }) => {
  const maskId = useId();
  return (
    <svg {...baseProps({ size, className, style, ...rest })} viewBox="3.5 4 26 17.5">
      <circle cx="12.25" cy="8.25" r="3.25" strokeWidth="1.75" stroke="currentColor" />
      <mask id={maskId} fill="white">
        <path d="M5 18.9706C5 16.2254 7.22541 14 9.97059 14H15.0294C17.7746 14 20 16.2254 20 18.9706V18.9706C20 19.8153 19.3153 20.5 18.4706 20.5H6.52941C5.68474 20.5 5 19.8153 5 18.9706V18.9706Z" />
      </mask>
      <path d="M6.52941 20.5H18.4706C19.3153 20.5 20 19.8153 20 18.9706V18.9706C20 16.2254 17.7746 14 15.0294 14H9.97059C7.22541 14 5 16.2254 5 18.9706V18.9706C5 19.8153 5.68474 20.5 6.52941 20.5Z" strokeWidth="3.5" stroke="currentColor" mask={`url(#${maskId})`} />
      <path d="M24 14.5H29" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
      <path d="M27 12L29.0333 14.0333C29.2911 14.2911 29.2911 14.7089 29.0333 14.9667L27 17" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    </svg>
  );
};

export const IconoCalendario = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" strokeWidth="1.75" stroke="currentColor" />
    <path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoExterno = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoAdvertencia = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M12 3.8L21.2 19.5H2.8L12 3.8Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M12 10V14.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const IconoLibro = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoCerebro = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoIdea = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoActividad = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoUsuarios = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoCorazon = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoEstrella = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24" />
);

export const IconoMusica = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M9 18V5l12-2v13" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <circle cx="6" cy="18" r="3" strokeWidth="1.75" stroke="currentColor" />
    <circle cx="18" cy="16" r="3" strokeWidth="1.75" stroke="currentColor" />
  </svg>
);

export const IconoVinculosFamiliares = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M9.5 12C9.5 13.6569 8.15685 15 6.5 15C4.84315 15 3.5 13.6569 3.5 12C3.5 10.3431 4.84315 9 6.5 9C8.15685 9 9.5 10.3431 9.5 12Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M20.5 12C20.5 13.6569 19.1569 15 17.5 15C15.8431 15 14.5 13.6569 14.5 12C14.5 10.3431 15.8431 9 17.5 9C19.1569 9 20.5 10.3431 20.5 12Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M9.5 12H14.5" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoDesvincular = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M9 12C9 13.6569 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 10.3431 9 12Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M21 12C21 13.6569 19.6569 15 18 15C16.3431 15 15 13.6569 15 12C15 10.3431 16.3431 9 18 9C19.6569 9 21 10.3431 21 12Z" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M9 12H10.2" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M13.8 12H15" strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" />
    <path d="M11 10L13.2 14.2" strokeWidth="1.2" strokeLinecap="round" stroke="currentColor" />
  </svg>
);

export const IconoActualizar = ({ size = 24, className = "", style, ...rest }) => (
  <svg {...baseProps({ size, className, style, ...rest })} viewBox="0 0 24 24">
    <path d="M21 12C21.0018 14.0823 20.2816 16.1008 18.9619 17.7116C17.6423 19.3223 15.805 20.4256 13.763 20.8335C11.7211 21.2415 9.60085 20.9287 7.76366 19.9485C5.92647 18.9684 4.48599 17.3815 3.68768 15.4583C2.88937 13.5351 2.78264 11.3946 3.38566 9.40155C3.98869 7.40848 5.26416 5.68618 6.99473 4.52813C8.7253 3.37008 10.8039 2.84794 12.8763 3.05068C14.9487 3.25342 16.8867 4.16851 18.36 5.63999" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    <path d="M21 3V9H15" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
  </svg>
);
