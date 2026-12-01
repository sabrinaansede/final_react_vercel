export const TIPOS_USUARIO = {
  PERSONA: "persona",
  PADRE: "padre",
  PROFESIONAL: "profesional",
  LOCAL: "local",
};

export const ETIQUETAS_TIPO = {
  persona: "Persona autista",
  padre: "Padre, madre o acompañante",
  profesional: "Profesional",
  local: "Local o establecimiento",
};

export const PERFILES_ONBOARDING = [
  {
    id: "persona",
    title: "Persona autista",
    description: "Uso AutiSi para encontrar herramientas y recursos para mí.",
    color: "#43A1F2",
  },
  {
    id: "padre",
    title: "Padre, madre o acompañante",
    description: "Busco recursos y herramientas para acompañar a otra persona.",
    color: "#59C2BA",
  },
  {
    id: "profesional",
    title: "Profesional",
    description: "Soy profesional y quiero utilizar herramientas para mi práctica.",
    color: "#8B5CF6",
  },
  {
    id: "local",
    title: "Local o establecimiento",
    description: "Represento un espacio y quiero acercar información inclusiva.",
    color: "#EC7054",
  },
];

const LEGACY_PROFILE_MAP = {
  autista: "persona",
  familiar: "padre",
  profesional: "local",
  "no-especificar": "persona",
};

export function getTipoUsuario(user) {
  const tipo = user?.tipoUsuario;
  if (tipo === "persona" || tipo === "padre" || tipo === "profesional" || tipo === "local") return tipo;
  return "persona";
}

export function mapLegacyProfileType(value) {
  if (!value) return null;
  if (value === "persona" || value === "padre" || value === "profesional" || value === "local") return value;
  return LEGACY_PROFILE_MAP[value] || null;
}

export function esPersonaAutista(user) {
  return getTipoUsuario(user) === TIPOS_USUARIO.PERSONA;
}

export function esPadreOAcompanante(user) {
  return getTipoUsuario(user) === TIPOS_USUARIO.PADRE;
}

export function esLocal(user) {
  return getTipoUsuario(user) === TIPOS_USUARIO.LOCAL;
}

export function esProfesional(user) {
  return getTipoUsuario(user) === TIPOS_USUARIO.PROFESIONAL;
}

export function puedeUsarBienestarPersonal(user) {
  return Boolean(user) && esPersonaAutista(user);
}

export function puedeGestionarPersonasACargo(user) {
  return Boolean(user) && esPadreOAcompanante(user);
}

export const MOOD_TO_EMOCION = {
  sobrecargado: "� Muy mal",
  cansado: "� Mal",
  tranquilo: "😐 Regular",
  bien: "🙂 Bien",
  energia: "� Muy bien",
};

export const EMOCION_TO_MOOD = {
  "😊 Muy bien": "energia",
  "🙂 Bien": "bien",
  "😐 Regular": "tranquilo",
  "😕 Mal": "cansado",
  "😞 Muy mal": "sobrecargado",
};
