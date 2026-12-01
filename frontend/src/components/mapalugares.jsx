import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./mapalugares.css";
import { useAuth } from "../context/AuthContext.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { guardarLugaresGuardados, leerLugaresGuardados } from "../utils/lugaresGuardados.js";
import apadeaIcon from "../assets/apadea.png";
import { MapPin, Star, Check, Search, Navigation, Plus, Settings, User, Building, Activity, Heart, Briefcase, ChevronRight, Minus, X, Volume2, Sun, Users, Bookmark, Share2, Accessibility, ArrowLeft, Compass } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";
const getReviewComment = (review) => review?.comentario ?? review?.texto ?? "";
const getReviewAuthor = (review) => {
  const author = review?.usuario;
  const fullName = [author?.nombre, author?.apellido].filter(Boolean).join(" ").trim();
  return fullName || author?.nombreUsuario || author?.username || review?.autorNombre || "Usuario AutiSi";
};

const getIconForCategory = (tipo) => {
  const tipoLower = (tipo || '').toLowerCase();
  if (tipoLower.includes('profesional') || tipoLower.includes('terapia') || tipoLower.includes('doctor')) {
    return L.divIcon({
      className: 'icono-circular',
      html: `<div class="marker-circle marker-professional"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -22],
    });
  }
  if (tipoLower.includes('espacio') || tipoLower.includes('lugar') || tipoLower.includes('edificio') || tipoLower.includes('escuela')) {
    return L.divIcon({
      className: 'icono-circular',
      html: `<div class="marker-circle marker-space"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V7l8-4 8 4v14M9 10a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v11H9V10z"></path></svg></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -22],
    });
  }
  if (tipoLower.includes('actividad') || tipoLower.includes('recreación') || tipoLower.includes('juego')) {
    return L.divIcon({
      className: 'icono-circular',
      html: `<div class="marker-circle marker-activity"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -22],
    });
  }
  if (tipoLower.includes('servicio') || tipoLower.includes('salud') || tipoLower.includes('ayuda')) {
    return L.divIcon({
      className: 'icono-circular',
      html: `<div class="marker-circle marker-service"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -22],
    });
  }
  // Default
  return L.divIcon({
    className: 'icono-circular',
    html: `<div class="marker-circle marker-default"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path></svg></div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
};

const iconoApadea = L.divIcon({
  className: "icono-apadea",
  html: `<div class="pin"><img src="${apadeaIcon}" alt="Logo TEA Acepto de APADEA"/></div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -24],
});

const normalizeLugares = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const hasValidCoords = (lugar) => {
  const { latitud, longitud } = lugar || {};
  const hasValue = (value) => value !== null && value !== undefined && value !== "";
  const lat = Number(latitud);
  const lng = Number(longitud);
  return hasValue(latitud) && hasValue(longitud) &&
    Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

const normalizarTexto = (valor) => (valor || "")
  .toLocaleLowerCase("es")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .trim();

const capitalizar = (valor) => {
  const texto = (valor || "").trim();
  return texto ? texto.charAt(0).toLocaleUpperCase("es") + texto.slice(1) : texto;
};

const CATEGORIAS_TIPO = [
  { id: "gastronomia", label: "Gastronomía", matches: /(gastronom|cafe|cafeter|restaurant|restaurante|bar|panader|comida|food)/ },
  { id: "recreacion", label: "Recreación", matches: /(parque|plaza|recre|deport|juego|club|pileta|natacion)/ },
  { id: "cultura", label: "Cultura y entretenimiento", matches: /(biblioteca|museo|cine|teatro|cultural|arte|entretenimiento)/ },
  { id: "compras", label: "Compras", matches: /(shopping|compra|tienda|comercio|mercado|local|supermercado)/ },
  { id: "salud", label: "Salud y bienestar", matches: /(salud|terap|clinica|hospital|consultorio|bienestar|medic)/ },
  { id: "educacion", label: "Educación", matches: /(escuela|educ|colegio|jardin|instituto|universidad|formacion)/ },
];

const QUICK_SENSORY_CHIPS = [
  { id: "silencioso", label: "Silencioso", pattern: /silencio|silencioso|tranquilo|poco ruido|bajo ruido/ },
  { id: "luz-tenue", label: "Luz tenue", pattern: /luz tenue|tenue|penumbra|iluminacion baja|poca luz|baja luz/ },
  { id: "poca-gente", label: "Poca gente", pattern: /poca gente|afluencia baja|pocos|tranquilo|espacio amplio|sin multitudes/ },
  { id: "espacio-calma", label: "Espacio de calma", pattern: /calma|relaj|descanso|silencio|zen/ },
  { id: "accesible", label: "Accesible", pattern: /accesib|silla|movilidad|rampa|ascensor|bano adaptado|baño/ },
];

const calcularDistanciaKm = (origen, destino) => {
  const rad = (grados) => grados * Math.PI / 180;
  const dLat = rad(Number(destino.latitud) - origen.latitud);
  const dLng = rad(Number(destino.longitud) - origen.longitud);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(origen.latitud)) * Math.cos(rad(Number(destino.latitud))) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

function MapRefBridge({ mapRef }) {
  const map = useMap();
  useEffect(() => {
    mapRef.current = map;
    const invalidate = () => map.invalidateSize();
    invalidate();
    const timeoutId = window.setTimeout(invalidate, 200);
    window.addEventListener("resize", invalidate);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("resize", invalidate);
      mapRef.current = null;
    };
  }, [map, mapRef]);
  return null;
}

function ClickMarker({ onMapClick, onMapBackgroundClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
      onMapBackgroundClick();
    },
  });
  return null;
}

const iconoComunidad = L.divIcon({
  className: "icono-comunidad",
  html: `
    <div class="pin">
      <div class="badge">
        <svg class="glyph" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      </div>
    </div>
  `,
  iconSize: [36, 48],
  iconAnchor: [18, 48],
  popupAnchor: [0, -44],
});

export default function MapaLugares() {
  const location = useLocation();
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const markerRefs = useRef({});
  const [lugares, setLugares] = useState([]);
  const [resenas, setResenas] = useState([]);
  const [windowWidth, setWindowWidth] = useState(() => window.innerWidth);
  const isMobile = windowWidth < 768;
  
  const [filtros, setFiltros] = useState({
    q: "",
    tipo: "",
    provincia: "",
    certificado: "",
    distancia: "",
    minRating: 0,
    inicial: "",
    ruido: "",
    iluminacion: "",
    intensidad: "",
  });
  const [ubicacionUsuario, setUbicacionUsuario] = useState(null);
  const [estadoUbicacion, setEstadoUbicacion] = useState("");
  const [nuevoLugar, setNuevoLugar] = useState({
    nombre: "",
    direccion: "",
    latitud: null,
    longitud: null,
    tipo: "",
    provincia: "",
    descripcion: "",
    etiquetasSensoriales: [],
    certificadoPor: "Comunidad",
  });
  const [, setMensaje] = useState("");
  const [mensajePropuesta, setMensajePropuesta] = useState({ texto: "", tipo: "" });
  const { user: usuario, token: authToken } = useAuth();
  const [favLugares, setFavLugares] = useState(new Set());
  const [ratingComentarios, setRatingComentarios] = useState({}); 
  const [detalleLugar, setDetalleLugar] = useState(null);
  const [resenaAEliminar, setResenaAEliminar] = useState(null);
  const [eliminandoResena, setEliminandoResena] = useState(false);
  const [resenaForm, setResenaForm] = useState({ puntuacion: 0, comentario: "" });
  const [fotoUI, setFotoUI] = useState({ open: false, file: null, preview: "" });
  const [emocionalForm, setEmocionalForm] = useState({ emocion: "", fecha: "", notas: "" });
  const [showEmocionalForm, setShowEmocionalForm] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [reviewsPerPage] = useState(2);
  const [expandedDescription, setExpandedDescription] = useState(false);
  const [expandedTags, setExpandedTags] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [entornoResena, setEntornoResena] = useState([]);
  const [enviandoResena, setEnviandoResena] = useState(false);
  const [sensoryChips, setSensoryChips] = useState([]);
  const [anticipandoSalida, setAnticipandoSalida] = useState(false);

  const toggleSensoryChip = (chipId) => {
    setSensoryChips((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId]
    );
  };

  const handleAnticiparSalida = async () => {
    if (!detalleLugar || anticipandoSalida) return;
    const lugarNombre = detalleLugar.nombre || "este lugar";
    const nombreGuia = `Salida a ${lugarNombre}`;
    const token = authToken || localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    try {
      // Si ya existe una guía de salida para este lugar, la abrimos
      if (usuario?._id) {
        const resLista = await fetch(`${API_URL}/api/checklists/usuario/${usuario._id}`, { headers });
        if (resLista.ok) {
          const dataLista = await resLista.json();
          const lista = Array.isArray(dataLista) ? dataLista : (dataLista?.data || []);
          const existente = lista.find((c) =>
            (c.nombre || "").toLowerCase().includes("salida") &&
            (c.descripcion || "").includes(String(detalleLugar._id))
          );
          const existenteId = existente?._id || existente?.id;
          if (existenteId) {
            navigate("/checklist", { state: { openGuideId: existenteId } });
            return;
          }
        }
      }

      if (!usuario?._id || !token) {
        navigate("/checklist");
        return;
      }

      setAnticipandoSalida(true);
      const base = Date.now();
      const items = [
        { id: `salida-${base}-1`, nombre: "Revisar cómo está el lugar antes de salir", descripcion: "Mirá las reseñas y datos sensoriales de este lugar.", completado: false },
        { id: `salida-${base}-2`, nombre: "Preparar lo que te ayuda a regularte", descripcion: "Auriculares, manta, agua o lo que uses para sostener la salida.", completado: false },
        { id: `salida-${base}-3`, nombre: "Anticipar el recorrido de ida y vuelta", descripcion: "Sabé cómo llegar, cuánto tarda y cómo volver.", completado: false },
        { id: `salida-${base}-4`, nombre: "Tener un plan de salida", descripcion: `Si ${lugarNombre} se vuelve muy cargado, podés irte cuando lo necesites.`, completado: false },
      ];
      const res = await fetch(`${API_URL}/api/checklists`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          nombre: nombreGuia,
          descripcion: `Guía de anticipación para visitar ${lugarNombre}${detalleLugar.direccion ? ` — ${detalleLugar.direccion}` : ""} (lugar:${detalleLugar._id})`,
          categoria: "comunidad",
          items,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const nuevoId = data?._id || data?.data?._id;
      if (nuevoId) {
        navigate("/checklist", { state: { openGuideId: nuevoId } });
      } else {
        navigate("/checklist");
      }
    } catch {
      navigate("/checklist");
    } finally {
      setAnticipandoSalida(false);
    }
  };

  const cerrarDetalle = () => {
    console.log('Cerrando modal de detalles');
    setDetalleLugar(null);
    setSelectedLugarId(null);
    setShowAllReviews(false);
    setShowReviewForm(false);
    setExpandedDescription(false);
    setExpandedTags(false);
    setEntornoResena([]);
    setResenaForm({ puntuacion: 0, comentario: "" });
    setFotoUI({ open: false, file: null, preview: "" });
  };
  
  // Función para abrir el detalle del lugar
  const abrirDetalleLugar = (lugar) => {
    console.log('Abriendo detalles del lugar:', lugar);
    setDetalleLugar(lugar);
    setSelectedLugarId(lugar._id);
    setShowAllReviews(false);
    setShowReviewForm(false);
    setExpandedDescription(false);
    setExpandedTags(false);
    setEntornoResena([]);

    // Usar las reseñas ya cargadas en memoria
    const lugarReseñas = resenas.filter(r => r && (r.lugar?._id || r.lugar) === lugar._id);
    
    // Cargar reseña existente del usuario para este lugar
    if (usuario?._id) {
      const reseñaExistente = lugarReseñas.find(
        r => (r.usuario?._id || r.usuario) === usuario._id
      );
      if (reseñaExistente) {
        setResenaForm({
          puntuacion: reseñaExistente.puntuacion || 0,
          comentario: reseñaExistente.comentario || ""
        });
      } else {
        setResenaForm({ puntuacion: 0, comentario: "" });
      }
    } else {
      setResenaForm({ puntuacion: 0, comentario: "" });
    }
  };

  useEffect(() => {
    const lugarId = new URLSearchParams(location.search).get("lugar");
    if (!lugarId || !lugares.length) return;

    const lugar = lugares.find((item) => String(item._id) === String(lugarId));
    if (lugar) {
      const latitud = Number(lugar.latitud ?? lugar.lat);
      const longitud = Number(lugar.longitud ?? lugar.lng ?? lugar.lon);
      if (Number.isFinite(latitud) && Number.isFinite(longitud) && mapRef.current) {
        mapRef.current.setView([latitud, longitud], 15, { animate: true });
      }
      abrirDetalleLugar(lugar);
    }

    // Quitamos el parámetro para que cerrar la ficha no vuelva a abrirla.
    navigate("/mapa", { replace: true });
  }, [location.search, lugares, navigate]);

  const [menuOpen, setMenuOpen] = useState(null);
  const [sortKey, setSortKey] = useState("default");
  const [soloGuardados, setSoloGuardados] = useState(false);
  const [selectedLugarId, setSelectedLugarId] = useState(null);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [showConfirmacionPropuesta, setShowConfirmacionPropuesta] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const getCert = (l) => (l.certificacion || l.certificadoPor || "Comunidad");

  const SENSORY_GROUPS = [
    { key: 'ruido', label: 'Nivel de ruido', pattern: /ruido|silencio|musica/ },
    { key: 'iluminacion', label: 'Iluminación', pattern: /iluminacion|luz/ },
    { key: 'afluencia', label: 'Afluencia de personas', pattern: /multitud|afluencia|gente|aula|espacio amplio|capacidad|grupo/ },
    { key: 'accesibilidad', label: 'Accesibilidad', pattern: /accesib|silla|movilidad|rampa|ascensor|bano|baño/ },
  ];
  const SENSORY_ICONS = { ruido: Volume2, iluminacion: Sun, afluencia: Users, accesibilidad: Accessibility };

  const getSensoryInfo = (lugar) => {
    const tags = Array.isArray(lugar?.etiquetasSensoriales) ? lugar.etiquetasSensoriales : [];
    const groups = SENSORY_GROUPS.map((group) => ({
      ...group,
      tags: tags.filter((tag) => group.pattern.test(normalizarTexto(tag))),
    }));
    const matched = new Set(groups.flatMap((group) => group.tags));
    return { groups, otros: tags.filter((tag) => !matched.has(tag)) };
  };

  const ENTORNO_OPTIONS = [
    { key: 'ruido', label: 'Ruido', Icon: Volume2 },
    { key: 'iluminacion', label: 'Iluminación', Icon: Sun },
    { key: 'afluencia', label: 'Afluencia', Icon: Users },
    { key: 'accesibilidad', label: 'Accesibilidad', Icon: Accessibility },
  ];

  const abrirFormResena = () => {
    const reseñaExistente = resenas.find(
      r => (r.lugar?._id || r.lugar) === detalleLugar?._id && (r.usuario?._id || r.usuario) === usuario?._id
    );
    setResenaForm({
      puntuacion: reseñaExistente?.puntuacion || 0,
      comentario: reseñaExistente ? getReviewComment(reseñaExistente) : "",
    });
    setEntornoResena([]);
    setShowReviewForm(true);
  };

  const toggleEntornoResena = (key) => {
    setEntornoResena((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const getMarkerIcon = (lugar, esSeleccionado) => {
    const base = getCert(lugar) === 'APADEA' ? iconoApadea : getIconForCategory(lugar.tipo);
    if (!esSeleccionado) return base;
    return L.divIcon({ ...base.options, className: `${base.options.className || ''} selected`.trim() });
  };

  const handleShareLugar = async (lugar) => {
    const url = `${window.location.origin}/mapa?lugar=${lugar._id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: lugar.nombre || 'Lugar en AutiSi', text: lugar.direccion || '', url });
      } else {
        await navigator.clipboard.writeText(url);
        setMensaje('Enlace del lugar copiado');
      }
    } catch {
      // El usuario canceló el diálogo de compartir
    }
  };

  // Actualizar ancho de ventana al cambiar tamaño
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const cargarLugares = async () => {
      try {
        const res = await fetch(`${API_URL}/api/lugares`);
        const data = await res.json();
        const lugaresNormalizados = normalizeLugares(data);
        console.log('Lugares cargados:', lugaresNormalizados);
        setLugares(lugaresNormalizados);
      } catch (err) {
        console.error("Error al cargar lugares:", err);
        setMensaje("❌ Error al cargar los lugares del mapa.");
      }
    };
    cargarLugares();
  }, []);

  useEffect(() => {
    const cargarResenas = async () => {
      try {
        const res = await fetch(`${API_URL}/api/resenas`);
        if (!res.ok) throw new Error(`Error ${res.status} al cargar reseñas`);
        const data = await res.json();
        const listaResenas = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setResenas(listaResenas.filter((resena) => resena && typeof resena === "object"));
      } catch (err) {
        console.error("Error al cargar reseñas:", err);
        setResenas([]);
      }
    };
    cargarResenas();
  }, []);

  const ratingPorLugar = useMemo(() => {
    const map = new Map();
    resenas.forEach((r) => {
      const id = r.lugar?._id || r.lugar;
      if (!id) return;
      const prev = map.get(id) || { sum: 0, count: 0 };
      map.set(id, { sum: prev.sum + (r.puntuacion || 0), count: prev.count + 1 });
    });
    const result = {};
    map.forEach((v, k) => { result[k] = { avg: v.count ? v.sum / v.count : 0, count: v.count }; });
    return result;
  }, [resenas]);

  const handleMapClick = (latlng) => {
    setNuevoLugar((prev) => ({
      ...prev,
      latitud: latlng.lat,
      longitud: latlng.lng,
    }));
  };

  const centrarUbicacionActual = () => {
    if (!navigator.geolocation) {
      setMensaje("⚠️ Geolocalización no disponible.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUbicacionUsuario({ latitud: latitude, longitud: longitude });
        setEstadoUbicacion("");
        if (mapRef.current) {
          mapRef.current.setView([latitude, longitude], 15, { animate: true });
        }
      },
      (error) => {
        setEstadoUbicacion(error.code === 1
          ? "No diste permiso para acceder a tu ubicación. Podés habilitarlo en el navegador para usar la distancia."
          : "No se pudo obtener tu ubicación. Intentá nuevamente o dejá la distancia en «Todas»."
        );
        setMensaje("⚠️ No se pudo obtener tu ubicación.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const seleccionarDistancia = (distancia) => {
    setEstadoUbicacion("");
    if (!distancia) {
      setFiltros((prev) => ({ ...prev, distancia: "" }));
      return;
    }
    if (ubicacionUsuario) {
      setFiltros((prev) => ({ ...prev, distancia }));
      return;
    }
    if (!navigator.geolocation) {
      setEstadoUbicacion("Tu navegador no permite obtener la ubicación. La distancia seguirá en «Todas». ");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setUbicacionUsuario({ latitud: coords.latitude, longitud: coords.longitude });
        setFiltros((prev) => ({ ...prev, distancia }));
        setEstadoUbicacion("");
      },
      (error) => {
        setFiltros((prev) => ({ ...prev, distancia: "" }));
        setEstadoUbicacion(error.code === 1
          ? "No diste permiso para acceder a tu ubicación. Habilitalo en el navegador para filtrar por distancia."
          : "No se pudo obtener tu ubicación. Intentá nuevamente o elegí «Todas las distancias»."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const abrirPanelAgregar = () => {
    setShowAddForm(true);
  };

  const cerrarPanel = () => {
    setSheetExpanded(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    if (!nuevoLugar.nombre || !nuevoLugar.direccion) {
      const faltantes = [];
      if (!nuevoLugar.nombre) faltantes.push("nombre");
      if (!nuevoLugar.direccion) faltantes.push("dirección");
      setMensajePropuesta({ texto: `Falta completar: ${faltantes.join(", ")}.`, tipo: "warning" });
      return;
    }

    // Verificar que el usuario esté autenticado
    if (!usuario?._id) {
      setMensajePropuesta({ texto: "Debes iniciar sesión para proponer un lugar.", tipo: "warning" });
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setMensajePropuesta({ texto: "", tipo: "" });

    try {
      // Si no hay coordenadas seleccionadas en el mapa, intentar geocodificar la dirección real
      let lat = nuevoLugar.latitud;
      let lng = nuevoLugar.longitud;
      let errorGeocodificacion = false;

      if (!lat || !lng) {
        try {
          // Construimos una query más precisa usando dirección + provincia + país (Argentina)
          const partes = [nuevoLugar.direccion];
          if (nuevoLugar.provincia) partes.push(nuevoLugar.provincia);
          // Ajustá el país si fuera necesario
          partes.push("Argentina");
          const query = partes.join(", ");

          const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&q=${encodeURIComponent(
            query
          )}`;

          console.log("📍 Geocodificando dirección:", query);
          const geoRes = await fetch(url, {
            headers: {
              "Accept-Language": "es",
            },
          });
          const geoData = await geoRes.json();
          if (Array.isArray(geoData) && geoData.length > 0) {
            lat = parseFloat(geoData[0].lat);
            lng = parseFloat(geoData[0].lon);
            // Guardar en estado para que el mapa se actualice
            setNuevoLugar((prev) => ({
              ...prev,
              latitud: lat,
              longitud: lng,
            }));
          } else {
            console.warn("⚠️ Geocodificación sin resultados para:", query);
            errorGeocodificacion = true;
            setMensajePropuesta({
              texto: "No se encontró esa dirección. Revisala o seleccioná la ubicación haciendo clic en el mapa.",
              tipo: "error",
            });
          }
        } catch (gErr) {
          console.error("❌ Error al geocodificar dirección:", gErr);
          errorGeocodificacion = true;
          setMensajePropuesta({
            texto: "No se pudo verificar la dirección. Revisá tu conexión e intentá nuevamente.",
            tipo: "error",
          });
        }
      }

      if (!lat || !lng) {
        if (!errorGeocodificacion) {
          setMensajePropuesta({
            texto: "No se pudo obtener la ubicación a partir de la dirección. Probá ajustar la dirección o hacer clic en el mapa.",
            tipo: "error",
          });
        }
        return;
      }

      // Solo enviar campos que el backend define en el esquema
      const payload = {
        nombre: nuevoLugar.nombre,
        direccion: nuevoLugar.direccion,
        latitud: lat,
        longitud: lng,
        tipo: nuevoLugar.tipo || "",
        provincia: nuevoLugar.provincia || "",
        descripcion: nuevoLugar.descripcion || "",
        etiquetasSensoriales: nuevoLugar.etiquetasSensoriales || [],
        certificacion: nuevoLugar.certificadoPor || "Comunidad",
      };

      const token = authToken || localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/lugares`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      console.log("📌 Respuesta crear lugar:", res.status, data);

      const creado = data?.data;
      if (res.ok && creado && typeof creado === "object" && creado._id && creado.estado === "pendiente") {
        console.log("✅ Lugar creado en backend:", creado);

        // Cerrar el formulario y mostrar confirmación
        setShowAddForm(false);
        setShowConfirmacionPropuesta(true);

        // Limpiar el formulario
        setNuevoLugar({
          nombre: "",
          direccion: "",
          latitud: null,
          longitud: null,
          tipo: "",
          provincia: "",
          descripcion: "",
          etiquetasSensoriales: [],
          certificadoPor: "Comunidad",
        });
      } else if (res.ok) {
        setMensajePropuesta({
          texto: "El servidor respondió, pero no confirmó una propuesta pendiente. Tus datos siguen en el formulario.",
          tipo: "error",
        });
      } else {
        const msg = data?.error || data?.message || `Error ${res.status}`;
        console.error("❌ Error al agregar lugar:", msg);
        setMensajePropuesta({ texto: `No se pudo enviar la propuesta: ${msg}`, tipo: "error" });
      }
    } catch (error) {
      console.error("❌ Error de red al crear lugar:", error);
      setMensajePropuesta({ texto: "No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.", tipo: "error" });
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const votarLugar = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/lugares/${id}/votar`, {
        method: "PUT",
      });
      const data = await res.json();
      if (res.ok) {
        setLugares((prev) => prev.map((l) => (l._id === data._id ? data : l)));
      }
    } catch (err) {
      console.error("Error al votar:", err);
    }
  };

  const enviarRating = async (lugarId, puntuacion, comentario = "") => {
    if (!usuario?._id) {
      setMensaje("⚠️ Debes iniciar sesión para calificar.");
      return;
    }
    try {
      const token = authToken || localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/resenas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ lugar: lugarId, usuario: usuario._id, puntuacion, comentario }),
      });
      const data = await res.json();
      if (res.ok) {
        setResenas((prev) => [...prev, data.data || data]);
      } else {
        setMensaje("❌ No se pudo enviar la calificación.");
      }
    } catch (e) {
      console.error(e);
      setMensaje("❌ Error al calificar.");
    }
  };

  const eliminarResena = async () => {
    if (!resenaAEliminar || eliminandoResena) return;
    setEliminandoResena(true);
    try {
      const token = authToken || localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/resenas/${resenaAEliminar._id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      
      if (res.ok) {
        setResenas((prev) => prev.filter((r) => r._id !== resenaAEliminar._id));
        setResenaForm({ puntuacion: 0, comentario: "" });
        setMensaje("✅ Reseña eliminada correctamente.");
        setResenaAEliminar(null);
      } else {
        const data = await res.json();
        const msg = data?.error || data?.message || "Error al eliminar la reseña";
        setMensaje(`❌ ${msg}`);
      }
    } catch (e) {
      console.error(e);
      setMensaje("❌ Error al eliminar la reseña.");
    } finally {
      setEliminandoResena(false);
    }
  };

  const enviarResenaModal = async (comentarioFinal) => {
    if (enviandoResena) return;
    if (!usuario?._id || !detalleLugar?._id) {
      setMensaje("⚠️ Debes iniciar sesión para dejar reseña.");
      return;
    }
    setEnviandoResena(true);

    const comentarioEnvio = (typeof comentarioFinal === 'string' ? comentarioFinal : (resenaForm.comentario || '')).slice(0, 500);

    // Validar puntuación (1-5)
    if (!resenaForm.puntuacion || resenaForm.puntuacion < 1 || resenaForm.puntuacion > 5) {
      setMensaje("⚠️ La puntuación debe estar entre 1 y 5 estrellas.");
      return;
    }

    // Validar comentario (máx 500 caracteres)
    if (comentarioEnvio.length > 500) {
      setMensaje("⚠️ El comentario no puede exceder los 500 caracteres.");
      return;
    }
    
    try {
      const token = authToken || localStorage.getItem("token");

      // Verificar si ya existe una reseña de este usuario para este lugar
      const reseñaExistente = resenas.find(
        r => (r.lugar?._id || r.lugar) === detalleLugar._id && (r.usuario?._id || r.usuario) === usuario._id
      );

      let res, data;
      if (reseñaExistente) {
        // Editar reseña existente
        const updateData = {
          puntuacion: resenaForm.puntuacion,
          comentario: comentarioEnvio
        };
        res = await fetch(`${API_URL}/api/resenas/${reseñaExistente._id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(updateData),
        });
        data = await res.json();
        if (res.ok) {
          setResenas((prev) => prev.map((r) => r._id === reseñaExistente._id ? data.data : r));
          setMensaje("✅ Reseña actualizada correctamente.");
        }
      } else {
        // Crear nueva reseña
        const fd = new FormData();
        fd.append("lugar", detalleLugar._id);
        fd.append("usuario", usuario._id);
        fd.append("puntuacion", String(resenaForm.puntuacion));
        if (comentarioEnvio) fd.append("comentario", comentarioEnvio);
        if (fotoUI.file) fd.append("fotos", fotoUI.file);
        res = await fetch(`${API_URL}/api/resenas`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: fd,
        });
        data = await res.json();
        if (res.ok) {
          const nuevaResena = data.data || data;
          const autorActual = nuevaResena.usuario && typeof nuevaResena.usuario === "object"
            ? nuevaResena.usuario
            : {};
          setResenas((prev) => [...prev, {
            ...nuevaResena,
            usuario: {
              ...autorActual,
              _id: autorActual._id || usuario._id,
              nombre: autorActual.nombre || usuario.nombre,
              apellido: autorActual.apellido || usuario.apellido,
              nombreUsuario: autorActual.nombreUsuario || usuario.nombreUsuario,
            },
          }]);
          setMensaje("✅ Reseña enviada correctamente.");
        }
      }

      if (res.ok) {
        setResenaForm({ puntuacion: 0, comentario: "" });
        setFotoUI({ open: false, file: null, preview: "" });
        setEntornoResena([]);
        setShowReviewForm(false);
      } else {
        const msg = data?.error || data?.message || `Error ${res.status}`;
        setMensaje(`❌ No se pudo enviar la reseña: ${msg}`);
      }
    } catch (e) {
      console.error(e);
      setMensaje("❌ Error al enviar la reseña.");
    } finally {
      setEnviandoResena(false);
    }
  };

  const enviarRegistroEmocional = async () => {
    if (!usuario?._id || !detalleLugar?._id) {
      setMensaje("⚠️ Debes iniciar sesión para registrar cómo te sentiste.");
      return;
    }
    if (!emocionalForm.emocion || !emocionalForm.fecha) {
      setMensaje("⚠️ Completá la emoción y la fecha.");
      return;
    }
    try {
      const token = authToken || localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/registros-emocionales`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          usuario: usuario._id,
          lugar: detalleLugar._id,
          emocion: emocionalForm.emocion,
          fecha: emocionalForm.fecha,
          notas: emocionalForm.notas || ""
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMensaje("✅ Registro emocional guardado correctamente.");
        setShowEmocionalForm(false);
        setEmocionalForm({ emocion: "", fecha: "", notas: "" });
      } else {
        const msg = data?.error || data?.message || `Error ${res.status}`;
        setMensaje(`❌ No se pudo guardar el registro: ${msg}`);
      }
    } catch (e) {
      console.error(e);
      setMensaje("❌ Error al guardar el registro emocional.");
    }
  };
  const tipos = useMemo(() => Array.from(new Set(lugares.map((l) => l.tipo).filter(Boolean))), [lugares]);
  const categoriasDisponibles = useMemo(() => {
    const categorizar = (tipo) => CATEGORIAS_TIPO.find((categoria) => categoria.matches.test(normalizarTexto(tipo)))?.id || "otros";
    const categorias = CATEGORIAS_TIPO.filter((categoria) => tipos.some((tipo) => categoria.matches.test(normalizarTexto(tipo))));
    if (tipos.some((tipo) => categorizar(tipo) === "otros")) categorias.push({ id: "otros", label: "Otros espacios inclusivos" });
    return categorias;
  }, [tipos]);
  const certificacionesDisponibles = useMemo(() => Array.from(new Set(
    lugares.map((lugar) => (lugar.certificacion || lugar.certificadoPor || "").trim()).filter(Boolean)
  )).sort((a, b) => a.localeCompare(b, "es")), [lugares]);
  const etiquetasSensoriales = useMemo(() => Array.from(new Set(
    lugares.flatMap((lugar) => Array.isArray(lugar.etiquetasSensoriales) ? lugar.etiquetasSensoriales : [])
      .filter((etiqueta) => typeof etiqueta === "string" && etiqueta.trim())
      .map((etiqueta) => etiqueta.trim())
  )).sort((a, b) => a.localeCompare(b, "es")), [lugares]);
  const normalizarEtiqueta = normalizarTexto;
  const etiquetasRuido = etiquetasSensoriales.filter((etiqueta) => /ruido|silencio|musica/.test(normalizarEtiqueta(etiqueta)));
  const etiquetasIluminacion = etiquetasSensoriales.filter((etiqueta) => /iluminacion|luz/.test(normalizarEtiqueta(etiqueta)));
  const etiquetasIntensidad = etiquetasSensoriales.filter((etiqueta) => /multitud|afluencia|gente|aula|espacio amplio|capacidad|grupo/.test(normalizarEtiqueta(etiqueta)));

  useEffect(() => {
    const guardados = leerLugaresGuardados(usuario?._id);
    console.log('Lugares guardados cargados:', guardados);
    setFavLugares(new Set(guardados));
  }, [usuario?._id]);

  const toggleFavLugar = (id) => {
    console.log('Toggle favorito:', id);
    setFavLugares((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        console.log('Eliminado de favoritos:', id);
      } else {
        next.add(id);
        console.log('Agregado a favoritos:', id);
      }
      guardarLugaresGuardados(usuario?._id, Array.from(next));
      console.log('Lugares guardados después de toggle:', Array.from(next));
      return next;
    });
  };

  const lugaresFiltrados = useMemo(() => {
    const filtrados = lugares.filter((l) => {
      const rating = ratingPorLugar[l._id]?.avg || 0;
      if (filtros.q) {
        const q = normalizarTexto(filtros.q);
        const hit = [l.nombre, l.direccion, l.provincia, l.descripcion].some((valor) => normalizarTexto(valor).includes(q));
        if (!hit) return false;
      }
      if (filtros.tipo) {
        const categoria = categoriasDisponibles.find((opcion) => opcion.id === filtros.tipo);
        const coincideTipo = filtros.tipo === "otros"
          ? !CATEGORIAS_TIPO.some((opcion) => opcion.matches.test(normalizarTexto(l.tipo)))
          : categoria?.matches.test(normalizarTexto(l.tipo));
        if (!coincideTipo) return false;
      }
      if (filtros.provincia && normalizarTexto(l.provincia) !== normalizarTexto(filtros.provincia)) return false;
      if (filtros.certificado) {
        const certificacion = normalizarTexto(l.certificacion || l.certificadoPor || "");
        if (certificacion !== normalizarTexto(filtros.certificado)) return false;
      }
      const etiquetasLugar = Array.isArray(l.etiquetasSensoriales) ? l.etiquetasSensoriales : [];
      const etiquetasNormalizadas = etiquetasLugar.map(normalizarTexto);
      if (filtros.ruido && !etiquetasNormalizadas.includes(normalizarTexto(filtros.ruido))) return false;
      if (filtros.iluminacion && !etiquetasNormalizadas.includes(normalizarTexto(filtros.iluminacion))) return false;
      if (filtros.intensidad && !etiquetasNormalizadas.includes(normalizarTexto(filtros.intensidad))) return false;
      if (sensoryChips.length > 0) {
        const textoLugar = [l.nombre, l.tipo, l.descripcion].map(normalizarTexto).join(" ");
        const coincideChip = sensoryChips.some((chipId) => {
          const chip = QUICK_SENSORY_CHIPS.find((item) => item.id === chipId);
          if (!chip) return false;
          return etiquetasNormalizadas.some((etiqueta) => chip.pattern.test(etiqueta)) || chip.pattern.test(textoLugar);
        });
        if (!coincideChip) return false;
      }
      if (filtros.distancia && ubicacionUsuario) {
        if (!hasValidCoords(l)) return false;
        if (calcularDistanciaKm(ubicacionUsuario, l) > Number(filtros.distancia)) return false;
      }
      if (filtros.inicial) {
        const first = (l.nombre || "").trim().charAt(0).toUpperCase();
        if (first !== filtros.inicial.toUpperCase()) return false;
      }
      if (soloGuardados && !favLugares.has(l._id)) return false;
      if (rating < (Number(filtros.minRating) || 0)) return false;
      return true;
    });
    console.log('Lugares filtrados:', filtrados);
    console.log('Total lugares:', filtrados.length);
    return filtrados;
  }, [lugares, filtros, ratingPorLugar, soloGuardados, favLugares, ubicacionUsuario, categoriasDisponibles, sensoryChips]);

  // Lista ordenada para el panel lateral
  const listaOrdenada = useMemo(() => {
    const arr = [...lugaresFiltrados];
    if (sortKey === "name") {
      arr.sort((a,b) => (a.nombre||"").localeCompare(b.nombre||""));
    } else if (sortKey === "rating") {
      arr.sort((a,b) => (ratingPorLugar[b._id]?.avg||0) - (ratingPorLugar[a._id]?.avg||0));
    }
    return arr;
  }, [lugaresFiltrados, sortKey, ratingPorLugar]);

  return (
    <>
      <div className="mapa-container">
        <h1 className='sr-only'>Mapa de Lugares Accesibles</h1>
        <div className="container-mapa-form">
          <div className="map-wrapper">
            <MapContainer center={[-34.6037, -58.3816]} zoom={13} className="mapa-leaflet">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
              />
              <MapRefBridge mapRef={mapRef} />
              <ClickMarker
                onMapClick={handleMapClick}
                onMapBackgroundClick={() => setSelectedLugarId(null)}
              />

              {lugaresFiltrados.filter(hasValidCoords).map((lugar) => {
                const esSeleccionado = selectedLugarId === lugar._id || detalleLugar?._id === lugar._id;
                return (
                  <Marker
                    key={lugar._id}
                    position={[Number(lugar.latitud), Number(lugar.longitud)]}
                    icon={getMarkerIcon(lugar, esSeleccionado)}
                    zIndexOffset={esSeleccionado ? 1000 : 0}
                    ref={(ref) => { if (ref) markerRefs.current[lugar._id] = ref; }}
                    eventHandlers={{
                      click: () => {
                        abrirDetalleLugar(lugar);
                        setShowBottomSheet(false);
                      },
                    }}
                  />
                );
              })}
            </MapContainer>

            {lugaresFiltrados.filter(hasValidCoords).length === 0 && (
              <div className="map-filter-empty" role="status" aria-live="polite">
                <strong>{lugares.length === 0 ? "Todavía no hay lugares aprobados para mostrar" : lugaresFiltrados.length === 0 ? "No encontramos lugares con estos filtros" : "Los lugares coincidentes no tienen coordenadas válidas"}</strong>
                {lugares.length > 0 && lugaresFiltrados.length === 0 && <span>Probá cambiar o limpiar algún criterio.</span>}
                {lugares.length > 0 && lugaresFiltrados.length === 0 && (
                  <button type="button" onClick={() => {
                    setFiltros({ q: "", tipo: "", provincia: "", certificado: "", distancia: "", minRating: 0, inicial: "", ruido: "", iluminacion: "", intensidad: "" });
                    setSensoryChips([]);
                    setSoloGuardados(false);
                    setEstadoUbicacion("");
                  }}>Limpiar filtros</button>
                )}
              </div>
            )}

            {/* Desktop Elements - dentro del map-wrapper */}
            <div className={`map-search-desktop ${detalleLugar || showAddForm ? 'hidden' : ''}`}>
              <Search size={20} className="text-gray-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="¿Qué estás buscando?"
                value={filtros.q}
                onChange={(e) => setFiltros({ ...filtros, q: e.target.value })}
                aria-label="Buscar lugares por nombre o ubicación"
              />
              <button
                type="button"
                className="map-filter-button-desktop"
                onClick={() => setSheetExpanded(true)}
                aria-label="Abrir filtros"
              >
                <Settings size={20} aria-hidden="true" />
              </button>
            </div>

            <div className={`map-search-compact ${detalleLugar || showAddForm ? 'hidden' : ''}`}>
              <Search size={20} className="text-gray-400" aria-hidden="true" />
              <input
                type="text"
                placeholder="¿Qué estás buscando?"
                value={filtros.q}
                onChange={(e) => setFiltros({ ...filtros, q: e.target.value })}
                aria-label="Buscar lugares por nombre o ubicación"
              />
              <button
                type="button"
                className="map-filter-button"
                onClick={() => setSheetExpanded(true)}
                aria-label="Abrir filtros"
              >
                <Settings size={20} aria-hidden="true" />
              </button>
            </div>

            <div className={`map-sensory-chips ${detalleLugar || showAddForm ? 'hidden' : ''}`} role="group" aria-label="Filtros sensoriales rápidos">
              {QUICK_SENSORY_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className={`map-sensory-chip map-sensory-chip--${chip.id} ${sensoryChips.includes(chip.id) ? 'active' : ''}`}
                  aria-pressed={sensoryChips.includes(chip.id)}
                  onClick={() => toggleSensoryChip(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className={`map-controls-desktop-group ${detalleLugar || showAddForm ? 'hidden' : ''}`}>
              <div className="map-control-group-desktop">
                <button type="button" className="map-float-button-desktop" aria-label='Acercar mapa' onClick={() => {
                  if (mapRef.current) {
                    mapRef.current.zoomIn();
                  }
                }}>
                  <Plus size={20} aria-hidden='true' />
                </button>
                <button type="button" className="map-float-button-desktop" aria-label='Alejar mapa' onClick={() => {
                  if (mapRef.current) {
                    mapRef.current.zoomOut();
                  }
                }}>
                  <Minus size={20} aria-hidden='true' />
                </button>
              </div>
              <button type="button" className="map-float-button-desktop locate" aria-label='Centrar en mi ubicacion' onClick={centrarUbicacionActual}>
                <Navigation size={20} aria-hidden='true' />
              </button>
              <button type="button" className="map-float-button-desktop primary" aria-label='Proponer nuevo lugar' onClick={abrirPanelAgregar}>
                <Plus size={20} aria-hidden='true' />
              </button>
            </div>

            {/* Tarjeta flotante superpuesta al mapa - unificada para móvil y desktop */}
            {selectedLugarId && !detalleLugar && (() => {
              const lugar = lugaresFiltrados.find(l => l._id === selectedLugarId);
              if (!lugar) return null;

              return (
                <div className="place-card-overlay">
                  <div className="place-card">
                    <div className="place-card-header">
                      <h2>{lugar.nombre}</h2>
                      <div style={{display: 'flex', gap: '6px'}}>
                        <button
                          className="place-card-fav-btn"
                          aria-label={favLugares.has(lugar._id) ? 'Quitar de lugares guardados' : 'Guardar lugar'}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavLugar(lugar._id);
                          }}
                        >
                          <Heart
                            size={18}
                            className={favLugares.has(lugar._id) ? "text-red-500" : "text-gray-400"}
                            fill={favLugares.has(lugar._id) ? "#EF4444" : "none"}
                            aria-hidden='true'
                          />
                        </button>
                        <button
                          className="place-card-close-btn"
                          aria-label='Cerrar tarjeta de lugar'
                          onClick={() => setSelectedLugarId(null)}
                        >
                          <Minus size={14} aria-hidden='true' />
                        </button>
                      </div>
                    </div>
                    <div className="place-card-body">
                      <div className="place-card-address">
                        <MapPin size={14} />
                        <span>{lugar.direccion || 'Sin dirección'}</span>
                      </div>

                      {(lugar.etiquetasSensoriales && lugar.etiquetasSensoriales.length > 0) && (
                        <div className="place-card-tags">
                          {lugar.etiquetasSensoriales.map((tag, idx) => (
                            <span key={idx} className="place-card-tag">{capitalizar(tag)}</span>
                          ))}
                        </div>
                      )}

                      {(lugar.tipo || lugar.provincia || getCert(lugar) === 'APADEA') && (
                        <div className="place-card-meta">
                          {lugar.tipo && <span className="place-card-meta-tag">{lugar.tipo}</span>}
                          {lugar.provincia && lugar.provincia !== 'CABA' && (
                            <span className="place-card-meta-tag">{lugar.provincia}</span>
                          )}
                          {getCert(lugar) === 'APADEA' && (
                            <span className="place-card-meta-tag apadea-tag">
                              <img className="apadea-logo-badge" src={apadeaIcon} alt="Logo TEA Acepto de APADEA" />
                              Certificado APADEA
                            </span>
                          )}
                        </div>
                      )}

                      <button
                        className="place-card-action-btn"
                        onClick={() => abrirDetalleLugar(lugar)}
                      >
                        Ver lugar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Controles flotantes del mapa */}
          <div className={`map-controls ${detalleLugar || showAddForm ? 'hidden' : ''}`}>
            <div className="map-control-group">
              <button type="button" className="map-float-button" aria-label='Acercar mapa' onClick={() => {
                if (mapRef.current) {
                  mapRef.current.zoomIn();
                }
              }}>
                <Plus size={20} aria-hidden='true' />
              </button>
              <button type="button" className="map-float-button" aria-label='Alejar mapa' onClick={() => {
                if (mapRef.current) {
                  mapRef.current.zoomOut();
                }
              }}>
                <Minus size={20} aria-hidden='true' />
              </button>
            </div>
            <button type="button" className="map-float-button locate" aria-label='Centrar en mi ubicacion' onClick={centrarUbicacionActual}>
              <Navigation size={20} aria-hidden='true' />
            </button>
            <button type="button" className="map-float-button primary" aria-label='Proponer nuevo lugar' onClick={abrirPanelAgregar}>
              <Plus size={20} aria-hidden='true' />
            </button>
          </div>

      </div>

      {/* El modal se monta fuera de la capa del mapa para quedar sobre la navegación */}
      {sheetExpanded && createPortal(
        <div className="formulario-lugar map-filters-overlay sheet-open" onClick={() => setSheetExpanded(false)}>
          <div
            className="sidebar-light map-filters-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-filters-title"
          >
            <div className="sidebar-header map-filters-header">
              <div className="map-filters-heading">
                <div className="sidebar-title" id="map-filters-title">Filtros</div>
                <p>Personalizá tu búsqueda para encontrar lugares que se adapten a vos</p>
              </div>
              <button 
                type="button"
                className="sidebar-close-button"
                aria-label="Cerrar filtros"
                onClick={() => setSheetExpanded(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

          <div className="filters-section map-filter-block">
            <div className="filters-label">Tipo de lugar</div>
            <div className="filters-chips map-filter-options">
              <button 
                type="button"
                className={`filter-chip ${!filtros.tipo ? 'active' : ''}`}
                aria-pressed={!filtros.tipo}
                onClick={() => setFiltros({ ...filtros, tipo: '' })}
              >
                Todos
              </button>
              {categoriasDisponibles.map((categoria) => (
                <button
                  key={categoria.id}
                  type="button"
                  className={`filter-chip ${filtros.tipo === categoria.id ? 'active' : ''}`}
                  aria-pressed={filtros.tipo === categoria.id}
                  onClick={() => setFiltros((prev) => ({ ...prev, tipo: categoria.id }))}
                >
                  {categoria.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filters-section map-filter-block">
            <label className="filters-label" htmlFor='map-filter-distancia'>Distancia máxima</label>
            <select 
              id='map-filter-distancia'
              className="filters-select"
              value={filtros.distancia || ""}
              onChange={(e) => seleccionarDistancia(e.target.value)}
            >
              <option value="">Todas las distancias</option>
              <option value="1">1 km</option>
              <option value="5">5 km</option>
              <option value="10">10 km</option>
              <option value="20">20 km</option>
              <option value="50">50 km</option>
            </select>
            {estadoUbicacion && <p className="map-filter-location-message" role="alert">{estadoUbicacion}</p>}
          </div>

          {certificacionesDisponibles.length > 0 && (
            <div className="filters-section map-filter-block">
              <div className="filters-label">Certificación u origen</div>
              <div className="filters-chips map-filter-options">
                <button type="button" className={`filter-chip ${!filtros.certificado ? 'active' : ''}`} aria-pressed={!filtros.certificado} onClick={() => setFiltros((prev) => ({ ...prev, certificado: "" }))}>Todos</button>
                {certificacionesDisponibles.map((certificacion) => (
                  <button key={certificacion} type="button" className={`filter-chip ${normalizarTexto(filtros.certificado) === normalizarTexto(certificacion) ? 'active' : ''}`} aria-pressed={normalizarTexto(filtros.certificado) === normalizarTexto(certificacion)} onClick={() => setFiltros((prev) => ({ ...prev, certificado: certificacion }))}>
                    {certificacion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {[
            { key: "ruido", label: "Nivel de ruido", options: etiquetasRuido },
            { key: "iluminacion", label: "Iluminación", options: etiquetasIluminacion },
            { key: "intensidad", label: "Multitudes e intensidad del lugar", options: etiquetasIntensidad },
          ].map(({ key, label, options }) => (
            <div className="filters-section map-filter-block map-sensory-block" key={key}>
              <span className="map-sensory-icon" aria-hidden="true">
                {key === 'ruido' ? <Volume2 size={17} /> : key === 'iluminacion' ? <Sun size={17} /> : <Users size={17} />}
              </span>
              <label className="filters-label" htmlFor={`map-filter-${key}`}>{label}</label>
              <select
                id={`map-filter-${key}`}
                className="filters-select"
                value={filtros[key] || ""}
                onChange={(e) => setFiltros({ ...filtros, [key]: e.target.value })}
                disabled={options.length === 0}
              >
                <option value="">Cualquier opción</option>
                {options.map((etiqueta) => (
                  <option key={etiqueta} value={etiqueta}>{capitalizar(etiqueta)}</option>
                ))}
              </select>
            </div>
          ))}

          <div className="filters-section map-filter-block map-preferences-block">
            <div className="filters-toggle">
              <div className="filters-toggle-info">
                <span className="filters-toggle-icon"><Bookmark size={17} /></span>
                <span className="filters-toggle-text">Solo guardados</span>
              </div>
              <button 
                type="button"
                className={`filters-toggle-switch ${soloGuardados ? 'active' : ''}`}
                aria-label="Mostrar solo lugares guardados"
                aria-pressed={soloGuardados}
                onClick={() => setSoloGuardados(!soloGuardados)}
              >
                <span className="filters-toggle-slider"></span>
              </button>
            </div>
          </div>

          <div className="filters-footer map-filters-footer">
            <button 
              type="button"
              className="filters-button-secondary"
              onClick={() => {
                setFiltros({ q: "", tipo: "", provincia: "", certificado: "", distancia: "", minRating: 0, inicial: "", ruido: "", iluminacion: "", intensidad: "" });
                setSensoryChips([]);
                setSoloGuardados(false);
                setEstadoUbicacion("");
              }}
            >
              Limpiar filtros
            </button>
            <button 
              type="button"
              className="filters-button-primary"
              onClick={() => setSheetExpanded(false)}
            >
              Aplicar filtros
            </button>
          </div>
        </div>
        </div>,
        document.body
      )}

      {/* Modal para agregar nuevo lugar - Desktop/Tablet con inline styles */}
      {!isMobile && showAddForm && createPortal(
        <div
          onClick={() => setShowAddForm(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 35, 60, 0.5)',
            zIndex: 9999999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
              width: windowWidth >= 769 ? 'calc(100% - 40px)' : windowWidth >= 481 ? 'calc(100% - 32px)' : 'calc(100% - 24px)',
              maxWidth: windowWidth >= 769 ? '900px' : windowWidth >= 481 ? '600px' : '100%',
              maxHeight: 'calc(100vh - 40px)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Encabezado fijo */}
            <div style={{
              padding: windowWidth >= 769 ? '20px 24px' : '16px 20px',
              borderBottom: '1px solid #E5E7EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <MapPin size={20} style={{ color: '#43A1F2' }} />
                <div style={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: '#1B2A4A'
                }}>
                  Agregar nuevo lugar
                </div>
              </div>
              <button
                aria-label='Cerrar modal'
                onClick={() => setShowAddForm(false)}
                style={{
                  background: '#F3F4F6',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#6B7280',
                  fontSize: '18px',
                  flexShrink: 0
                }}
              >
                ✕
              </button>
            </div>

            {/* Área de contenido con scroll */}
            <div style={{
              padding: windowWidth >= 769 ? '24px' : '16px',
              overflowY: 'auto',
              flex: 1
            }}>
              <p style={{
                fontSize: '14px',
                color: '#6B7280',
                marginBottom: '16px',
                lineHeight: 1.5
              }}>
                Podés escribir la dirección real y el sistema la geocodificará automáticamente.
              </p>

              <div style={{
                fontSize: '13px',
                color: '#065F46',
                background: '#D1FAE5',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: windowWidth >= 769 ? '24px' : '16px'
              }}>
                {nuevoLugar.latitud && nuevoLugar.longitud ? (
                  <span>
                    Coordenadas cargadas ✓ (lat: {nuevoLugar.latitud?.toFixed(5) || 'N/A'}, lng: {nuevoLugar.longitud?.toFixed(5) || 'N/A'})
                  </span>
                ) : (
                  <span>Usaremos la dirección para ubicar el lugar automáticamente.</span>
                )}
              </div>

              <form id="add-place-form" onSubmit={handleSubmit} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: windowWidth >= 769 ? '20px' : '16px'
              }}>
                {/* Grid de dos columnas para escritorio */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: windowWidth >= 481 ? '1fr 1fr' : '1fr',
                  gap: windowWidth >= 769 ? '20px' : '16px'
                }}>
                  {/* Columna izquierda */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}>
                    <div className="form-group">
                      <label className="label" htmlFor='add-nombre'>Nombre del lugar *</label>
                      <input
                        id='add-nombre'
                        className="input"
                        type="text"
                        placeholder="Ej. Centro de día, Biblioteca, etc."
                        value={nuevoLugar.nombre}
                        onChange={(e) => setNuevoLugar({ ...nuevoLugar, nombre: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="label" htmlFor='add-direccion'>Dirección *</label>
                      <input
                        id='add-direccion'
                        className="input"
                        type="text"
                        placeholder="Ej. Av. Siempre Viva 123"
                        value={nuevoLugar.direccion}
                        onChange={(e) => setNuevoLugar({ ...nuevoLugar, direccion: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="label" htmlFor='add-provincia'>Provincia *</label>
                      <input
                        id='add-provincia'
                        className="input"
                        type="text"
                        placeholder="Ej. Buenos Aires"
                        value={nuevoLugar.provincia}
                        onChange={(e) => setNuevoLugar({ ...nuevoLugar, provincia: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Columna derecha */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}>
                    <div className="form-group">
                      <label className="label" htmlFor='add-tipo'>Tipo *</label>
                      <input
                        id='add-tipo'
                        className="input"
                        type="text"
                        placeholder="Ej: Shopping, Café..."
                        value={nuevoLugar.tipo}
                        onChange={(e) => setNuevoLugar({ ...nuevoLugar, tipo: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="label" htmlFor='add-descripcion'>Descripción breve *</label>
                      <textarea
                        id='add-descripcion'
                        className="input"
                        placeholder="Contá qué hace especial a este lugar"
                        value={nuevoLugar.descripcion}
                        onChange={(e) => setNuevoLugar({ ...nuevoLugar, descripcion: e.target.value })}
                        rows={5}
                        style={{
                          resize: 'vertical',
                          minHeight: '120px'
                        }}
                      />
                    </div>

                    <div>
                      <label className="label">Etiquetas sensoriales</label>
                      <div className="chips">
                        {(nuevoLugar.etiquetasSensoriales || []).map((tag, idx) => (
                          <span key={idx} className="chip">
                            {tag}
                            <button type="button" aria-label={`Eliminar etiqueta ${tag}`} onClick={() => setNuevoLugar((prev) => ({
                              ...prev,
                              etiquetasSensoriales: (prev.etiquetasSensoriales || []).filter((_, i) => i !== idx)
                            }))}>×</button>
                          </span>
                        ))}
                      </div>
                      <input
                        className="input"
                        type="text"
                        placeholder="Agregar etiqueta (ej: silencioso, iluminado)"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && tagInput.trim()) {
                            e.preventDefault();
                            setNuevoLugar((prev) => ({
                              ...prev,
                              etiquetasSensoriales: [...(prev.etiquetasSensoriales || []), tagInput.trim()]
                            }));
                            setTagInput('');
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>

                {mensajePropuesta.texto && (
                  <p style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    textAlign: 'center',
                    background: mensajePropuesta.tipo === 'error' ? '#FEE2E2' : mensajePropuesta.tipo === 'warning' ? '#FEF3C7' : '#D1FAE5',
                    color: mensajePropuesta.tipo === 'error' ? '#991B1B' : mensajePropuesta.tipo === 'warning' ? '#92400E' : '#065F46'
                  }} role={mensajePropuesta.tipo === 'error' ? 'alert' : 'status'} aria-live="polite">
                    {mensajePropuesta.texto}
                  </p>
                )}
              </form>
            </div>

            {/* Botones fijos en la parte inferior */}
            <div style={{
              padding: windowWidth >= 769 ? '20px 24px' : '16px 20px',
              borderTop: '1px solid #E5E7EB',
              display: 'flex',
              gap: '12px',
              justifyContent: windowWidth <= 480 ? 'stretch' : 'flex-end',
              flexShrink: 0
            }}>
              <button
                type="button"
                disabled={isSubmitting}
                style={{
                  padding: '12px 24px',
                  background: '#F3F4F6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: 500,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1,
                  flex: windowWidth <= 480 ? 1 : 'auto'
                }}
                onClick={() => setShowAddForm(false)}
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="add-place-form"
                disabled={isSubmitting}
                style={{
                  padding: '12px 24px',
                  background: isSubmitting ? '#9CA3AF' : '#43A1F2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: 500,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1,
                  flex: windowWidth <= 480 ? 1 : 'auto'
                }}
              >
                {isSubmitting ? 'Enviando...' : 'Agregar lugar'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal para agregar nuevo lugar - Mobile Bottom Sheet */}
      {isMobile && createPortal(
        <div 
          className={`add-place-modal-overlay ${showAddForm ? 'visible' : ''}`}
          onClick={() => setShowAddForm(false)}
        >
          <div 
            className={`add-place-modal-container ${showAddForm ? 'open' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle indicador para mobile */}
            <div className="add-place-handle"></div>
            
            <button 
              className="add-place-close"
              aria-label='Cerrar modal'
              onClick={() => setShowAddForm(false)}
            >
              ✕
            </button>
            
            <div className="add-place-header">
              <MapPin size={20} className="add-place-icon" />
              <div className="add-place-title">Agregar nuevo lugar</div>
            </div>
            
            <p className="add-place-description">
              Podés escribir la dirección real y el sistema la geocodificará automáticamente.
            </p>
            
            <div className="add-place-coords">
              {nuevoLugar.latitud && nuevoLugar.longitud ? (
                <span>
                  Coordenadas cargadas ✓ (lat: {nuevoLugar.latitud?.toFixed(5) || 'N/A'}, lng: {nuevoLugar.longitud?.toFixed(5) || 'N/A'})
                </span>
              ) : (
                <span>Usaremos la dirección para ubicar el lugar automáticamente.</span>
              )}
            </div>

            <form id="add-place-form" className="add-place-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="label" htmlFor='add-nombre-mobile'>Nombre del lugar *</label>
                <input
                  id='add-nombre-mobile'
                  className="input"
                  type="text"
                  placeholder="Ej. Centro de día, Biblioteca, etc."
                  value={nuevoLugar.nombre}
                  onChange={(e) => setNuevoLugar({ ...nuevoLugar, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label" htmlFor='add-direccion-mobile'>Dirección *</label>
                <input
                  id='add-direccion-mobile'
                  className="input"
                  type="text"
                  placeholder="Ej. Av. Siempre Viva 123"
                  value={nuevoLugar.direccion}
                  onChange={(e) => setNuevoLugar({ ...nuevoLugar, direccion: e.target.value })}
                  required
                />
              </div>

              <div className="add-place-modal-row">
                <div className="form-group">
                  <label className="label" htmlFor='add-tipo-mobile'>Tipo *</label>
                  <input
                    id='add-tipo-mobile'
                    className="input"
                    type="text"
                    placeholder="Ej: Shopping, Café..."
                    value={nuevoLugar.tipo}
                    onChange={(e) => setNuevoLugar({ ...nuevoLugar, tipo: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="label" htmlFor='add-provincia-mobile'>Provincia *</label>
                  <input
                    id='add-provincia-mobile'
                    className="input"
                    type="text"
                    placeholder="Ej: Buenos Aires"
                    value={nuevoLugar.provincia}
                    onChange={(e) => setNuevoLugar({ ...nuevoLugar, provincia: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="label" htmlFor='add-descripcion-mobile'>Descripción breve *</label>
                <textarea
                  id='add-descripcion-mobile'
                  className="input"
                  placeholder="Contá qué hace especial a este lugar"
                  value={nuevoLugar.descripcion}
                  onChange={(e) => setNuevoLugar({ ...nuevoLugar, descripcion: e.target.value })}
                  rows={3}
                />
              </div>
              
              <div>
                <label className="label">Etiquetas sensoriales</label>
                <div className="chips">
                  {(nuevoLugar.etiquetasSensoriales || []).map((tag, idx) => (
                    <span key={idx} className="chip">
                      {tag}
                      <button type="button" aria-label={`Eliminar etiqueta ${tag}`} onClick={() => setNuevoLugar((prev) => ({
                        ...prev,
                        etiquetasSensoriales: (prev.etiquetasSensoriales || []).filter((_, i) => i !== idx)
                      }))}>×</button>
                    </span>
                  ))}
                </div>
                <input
                  className="input"
                  type="text"
                  placeholder="Agregar etiqueta (ej: silencioso, iluminado)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && tagInput.trim()) {
                      e.preventDefault();
                      setNuevoLugar((prev) => ({
                        ...prev,
                        etiquetasSensoriales: [...(prev.etiquetasSensoriales || []), tagInput.trim()]
                      }));
                      setTagInput('');
                    }
                  }}
                />
              </div>

              <div className="add-place-buttons">
                <button
                  type="button"
                  className="add-place-button-secondary"
                  onClick={() => setShowAddForm(false)}
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="add-place-button-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enviando...' : 'Agregar lugar'}
                </button>
              </div>

              {mensajePropuesta.texto && (
                <p className={`add-place-message msg-${mensajePropuesta.tipo}`} role={mensajePropuesta.tipo === 'error' ? 'alert' : 'status'} aria-live="polite">
                  {mensajePropuesta.texto}
                </p>
              )}
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Modal de detalle de lugar - Rediseño completo */}
      {detalleLugar && (
        <div className="map-place-details-overlay" onClick={cerrarDetalle}>
          <div 
            className="map-place-details-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-place-details-title"
          >
            <div className="mpd-sheet-handle" aria-hidden="true" />
            <header className="map-place-details-header">
              <span className="map-place-details-header-label">Detalle del lugar</span>
              <button type="button" className="map-place-details-close" onClick={cerrarDetalle} aria-label="Cerrar detalles">
                <X size={20} aria-hidden="true" />
              </button>
            </header>

            <div className="map-place-details-body">
              {/* Imagen del lugar */}
              {detalleLugar.foto && (
                <div className="map-place-details-photo-wrap">
                  <img 
                    src={detalleLugar.foto} 
                    alt={detalleLugar.nombre || 'Fotografia del lugar'}
                    className="map-place-details-photo"
                  />
                </div>
              )}

              {/* Vista del formulario de reseña dentro del mismo panel */}
              {showReviewForm ? (
                <div className="map-place-details-content mpd-review-view">
                  <div className="mpd-review-place">
                    <h3 className="map-place-details-name">{detalleLugar.nombre || 'Sin nombre'}</h3>
                    <div className="map-place-details-address">
                      <div>
                        <MapPin size={16} aria-hidden="true" />
                        <span>{detalleLugar.direccion || 'Sin dirección'}</span>
                      </div>
                      {detalleLugar.provincia && detalleLugar.provincia !== 'CABA' && (
                        <span className="map-place-details-locality">{detalleLugar.provincia}</span>
                      )}
                    </div>
                    <div className="mpd-review-place-meta">
                      {detalleLugar.tipo && (
                        <span className="map-place-details-badge map-place-details-badge--type mpd-place-type">{detalleLugar.tipo}</span>
                      )}
                      {getCert(detalleLugar) === 'APADEA' && (
                        <span className="map-place-details-badge map-place-details-badge--cert">
                          <img className="apadea-logo-badge apadea-logo-detail" src={apadeaIcon} alt="Logo TEA Acepto de APADEA" />
                          Certificado APADEA
                        </span>
                      )}
                    </div>
                    {(() => {
                      const ratingData = ratingPorLugar[detalleLugar._id];
                      const avgRating = ratingData?.avg || 0;
                      const totalReviews = ratingData?.count || resenas.filter(r => (r.lugar?._id || r.lugar) === detalleLugar._id).length;
                      if (!totalReviews) return null;
                      return (
                        <div className="mpd-rating">
                          <div className="mpd-rating-stars">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={15} className={i < Math.round(avgRating) ? "mpd-star mpd-star--full" : "mpd-star"} />
                            ))}
                          </div>
                          <span className="mpd-rating-value">{avgRating.toFixed(1)}</span>
                          <span className="mpd-rating-count">{totalReviews} {totalReviews === 1 ? 'reseña' : 'reseñas'}</span>
                        </div>
                      );
                    })()}
                    <div className="mpd-place-actions">
                      <button
                        type="button"
                        className={`mpd-icon-btn ${favLugares.has(detalleLugar._id) ? 'mpd-icon-btn--active' : ''}`}
                        onClick={() => toggleFavLugar(detalleLugar._id)}
                        aria-label={favLugares.has(detalleLugar._id) ? 'Quitar de lugares guardados' : 'Guardar lugar'}
                        title={favLugares.has(detalleLugar._id) ? 'Guardado' : 'Guardar'}
                      >
                        <Heart size={19} fill={favLugares.has(detalleLugar._id) ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        className="mpd-icon-btn"
                        onClick={() => handleShareLugar(detalleLugar)}
                        aria-label="Compartir lugar"
                        title="Compartir"
                      >
                        <Share2 size={19} />
                      </button>
                    </div>
                  </div>

                  <button type="button" className="mpd-back-link" onClick={() => setShowReviewForm(false)}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    Volver a {detalleLugar.nombre || 'el lugar'}
                  </button>

                  <section className="mpd-review-form">
                    <h3 className="mpd-section-title">Dejar una reseña</h3>
                    <p className="mpd-review-subtitle">Contanos tu experiencia en este lugar</p>

                    <div className="mpd-review-rating" role="radiogroup" aria-label={`Puntuación: ${resenaForm.puntuacion} de 5 estrellas`}>
                      {[...Array(5)].map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          role="radio"
                          aria-checked={resenaForm.puntuacion === i + 1}
                          aria-label={`${i + 1} ${i + 1 === 1 ? 'estrella' : 'estrellas'}`}
                          className={`mpd-review-star ${i < resenaForm.puntuacion ? 'mpd-review-star--full' : ''}`}
                          onClick={() => setResenaForm({ ...resenaForm, puntuacion: i + 1 })}
                        >
                          <Star size={34} fill={i < resenaForm.puntuacion ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>

                    <div className="mpd-review-field">
                      <textarea
                        className="mpd-review-textarea"
                        placeholder="Escribí tu experiencia..."
                        aria-label="Comentario de la reseña"
                        value={resenaForm.comentario}
                        maxLength={500}
                        rows={5}
                        onChange={(e) => setResenaForm({ ...resenaForm, comentario: e.target.value })}
                      />
                      <span className="mpd-review-counter">{resenaForm.comentario.length}/500</span>
                    </div>

                    <div className="mpd-review-entorno">
                      <h4 className="mpd-review-entorno-title">¿Cómo fue el entorno?</h4>
                      <div className="mpd-review-entorno-chips">
                        {ENTORNO_OPTIONS.map(({ key, label, Icon }) => {
                          const activo = entornoResena.includes(key);
                          return (
                            <button
                              key={key}
                              type="button"
                              aria-pressed={activo}
                              className={`mpd-entorno-chip ${activo ? 'mpd-entorno-chip--active' : ''}`}
                              onClick={() => toggleEntornoResena(key)}
                            >
                              <Icon size={15} aria-hidden="true" />
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  <div className="mpd-review-footer">
                    <button type="button" className="mpd-review-cancel" onClick={() => setShowReviewForm(false)}>
                      Cancelar
                    </button>
                    <button
                      type="button"
                      className="mpd-review-submit"
                      disabled={enviandoResena}
                      onClick={() => {
                        const partes = [];
                        if (entornoResena.length > 0) {
                          const labels = ENTORNO_OPTIONS.filter((o) => entornoResena.includes(o.key)).map((o) => o.label);
                          partes.push(`Entorno: ${labels.join(', ')}`);
                        }
                        const texto = (resenaForm.comentario || '').trim();
                        if (texto) partes.push(texto);
                        enviarResenaModal(partes.join('\n'));
                      }}
                    >
                      {enviandoResena ? 'Publicando...' : 'Publicar reseña'}
                    </button>
                  </div>
                </div>
              ) : (
              <div className="map-place-details-content">
              {/* Información principal */}
                {/* Encabezado del lugar */}
                <section className="map-place-details-primary">
                  <div className="mpd-place-head">
                    <div className="mpd-place-head-main">
                      <h3 className="map-place-details-name">
                        {detalleLugar.nombre || 'Sin nombre'}
                      </h3>

                      <div className="map-place-details-address">
                        <div>
                          <MapPin size={16} aria-hidden="true" />
                          <span>{detalleLugar.direccion || 'Sin dirección'}</span>
                        </div>
                        {detalleLugar.provincia && detalleLugar.provincia !== 'CABA' && (
                          <span className="map-place-details-locality">{detalleLugar.provincia}</span>
                        )}
                      </div>

                      {detalleLugar.tipo && (
                        <span className="map-place-details-badge map-place-details-badge--type mpd-place-type">
                          {detalleLugar.tipo}
                        </span>
                      )}

                      {(() => {
                        const ratingData = ratingPorLugar[detalleLugar._id];
                        const avgRating = ratingData?.avg || 0;
                        const totalReviews = ratingData?.count || resenas.filter(r => (r.lugar?._id || r.lugar) === detalleLugar._id).length;
                        if (!totalReviews) return null;
                        return (
                          <div className="mpd-rating">
                            <div className="mpd-rating-stars">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} size={15} className={i < Math.round(avgRating) ? "mpd-star mpd-star--full" : "mpd-star"} />
                              ))}
                            </div>
                            <span className="mpd-rating-value">{avgRating.toFixed(1)}</span>
                            <span className="mpd-rating-count">{totalReviews} {totalReviews === 1 ? 'reseña' : 'reseñas'}</span>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="mpd-place-actions">
                      <button
                        type="button"
                        className={`mpd-icon-btn ${favLugares.has(detalleLugar._id) ? 'mpd-icon-btn--active' : ''}`}
                        onClick={() => toggleFavLugar(detalleLugar._id)}
                        aria-label={favLugares.has(detalleLugar._id) ? 'Quitar de lugares guardados' : 'Guardar lugar'}
                        title={favLugares.has(detalleLugar._id) ? 'Guardado' : 'Guardar'}
                      >
                        <Heart size={19} fill={favLugares.has(detalleLugar._id) ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        className="mpd-icon-btn"
                        onClick={() => handleShareLugar(detalleLugar)}
                        aria-label="Compartir lugar"
                        title="Compartir"
                      >
                        <Share2 size={19} />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Información sensorial */}
                {(() => {
                  const { groups } = getSensoryInfo(detalleLugar);
                  const hasAny = groups.some((group) => group.tags.length > 0);
                  return (
                    <section className="map-place-details-section mpd-sensory">
                      <h3 className="mpd-section-title">¿Cómo es este lugar?</h3>
                      <div className="mpd-sensory-grid">
                        {groups.map((group) => {
                          const Icon = SENSORY_ICONS[group.key];
                          return (
                            <div key={group.key} className={`mpd-sensory-card mpd-sensory-card--${group.key}`}>
                              <span className="mpd-sensory-slot"><Icon size={15} /></span>
                              <div className="mpd-sensory-copy">
                                <strong>{group.label}</strong>
                                {group.tags.length > 0 ? (
                                  <span className="mpd-sensory-tags">
                                    {group.tags.map((tag, idx) => (
                                      <em key={idx}>{capitalizar(tag)}</em>
                                    ))}
                                  </span>
                                ) : (
                                  <span className="mpd-sensory-empty">Sin información</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {!hasAny && (
                        <p className="mpd-sensory-note">¿Conocés este lugar? Ayudá a otros compartiendo cómo se siente el ruido o la luz.</p>
                      )}
                    </section>
                  );
                })()}

                {detalleLugar.descripcion && (
                  <section className="map-place-details-section">
                    <h3 className="mpd-section-title">Descripción</h3>
                    <p className="mpd-description">
                      {detalleLugar.descripcion}
                    </p>
                  </section>
                )}

                {(() => {
                  const { otros } = getSensoryInfo(detalleLugar);
                  const cert = getCert(detalleLugar);
                  const tieneContenido = otros.length > 0 || (cert && cert !== 'Comunidad');
                  if (!tieneContenido) return null;
                  return (
                    <section className="map-place-details-section">
                      <h3 className="mpd-section-title">Características y certificaciones</h3>
                      <div className="mpd-cert-area">
                        {cert === 'APADEA' && (
                          <span className="map-place-details-badge map-place-details-badge--cert mpd-cert-badge">
                            <img className="apadea-logo-badge apadea-logo-detail" src={apadeaIcon} alt="Logo TEA Acepto de APADEA" />
                            Certificado APADEA
                          </span>
                        )}
                        {cert && cert !== 'Comunidad' && cert !== 'APADEA' && (
                          <span className="map-place-details-badge map-place-details-badge--cert mpd-cert-badge">
                            {cert}
                          </span>
                        )}
                      </div>
                      {otros.length > 0 && (
                        <div className="map-place-details-tags">
                          {otros.map((etiqueta, idx) => (
                            <span key={idx}>{capitalizar(etiqueta)}</span>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })()}

                {/* Sección de reseñas */}
                <div className="map-place-details-section mpd-reviews">
                  <div className="mpd-section-head">
                    <h3 className="mpd-section-title">Opiniones</h3>
                    {(() => {
                      const total = resenas.filter(r => (r.lugar?._id || r.lugar) === detalleLugar._id).length;
                      if (total <= reviewsPerPage) return null;
                      return (
                        <button
                          type="button"
                          className="mpd-reviews-link"
                          onClick={() => setShowAllReviews((prev) => !prev)}
                        >
                          {showAllReviews ? 'Ver menos' : 'Ver todas las reseñas'}
                          <ChevronRight size={15} className={showAllReviews ? 'mpd-reviews-link-icon mpd-reviews-link-icon--up' : 'mpd-reviews-link-icon'} aria-hidden="true" />
                        </button>
                      );
                    })()}
                  </div>

                  {(() => {
                    const lugarReseñas = resenas
                      .filter(r => (r.lugar?._id || r.lugar) === detalleLugar._id)
                      .sort((a, b) => new Date(b.creadoEn || b.createdAt || 0) - new Date(a.creadoEn || a.createdAt || 0));
                    
                    if (lugarReseñas.length === 0) {
                      return (
                        <p className="text-sm text-slate-500 text-center py-4">
                          Todavía no hay reseñas. ¡Sé el primero en opinar!
                        </p>
                      );
                    }

                    const displayedReviews = showAllReviews ? lugarReseñas : lugarReseñas.slice(0, reviewsPerPage);
                    const isCurrentUserReview = (resena) => usuario?._id && (resena.usuario?._id || resena.usuario) === usuario._id;

                    return (
                      <>
                        <div className={`map-review-list${showAllReviews ? ' mpd-reviews-scroll' : ''}`}>
                          {displayedReviews.map((resena) => (
                            <div key={resena._id} className="map-review-card">
                              <div className="flex items-start justify-between mb-1.5">
                                <div className="flex-1">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <span className="text-xs font-medium text-slate-700">
                                      {getReviewAuthor(resena)}
                                    </span>
                                    <span className="text-[11px] text-slate-400">
                                      {new Date(resena.creadoEn || resena.createdAt || Date.now()).toLocaleDateString('es-AR', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric'
                                      })}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        size={12}
                                        className={i < resena.puntuacion ? "text-yellow-400 fill-yellow-400" : "text-slate-300"}
                                      />
                                    ))}
                                  </div>
                                </div>
                                {isCurrentUserReview(resena) && (
                                  <div className="flex gap-1.5 ml-3">
                                    <button
                                      onClick={abrirFormResena}
                                      className="text-[11px] text-[#43A1F2] hover:text-[#2B8FD9] font-medium transition-colors"
                                    >
                                      Editar
                                    </button>
                                    <button
                                      onClick={() => setResenaAEliminar(resena)}
                                      className="text-[11px] text-red-500 hover:text-red-700 font-medium transition-colors"
                                    >
                                      Eliminar
                                    </button>
                                  </div>
                                )}
                              </div>
                              {getReviewComment(resena) && (
                                <p className="text-xs text-slate-600 leading-relaxed">{getReviewComment(resena)}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}

                  {(() => {
                    const reseñaExistente = resenas.find(
                      r => (r.lugar?._id || r.lugar) === detalleLugar._id && (r.usuario?._id || r.usuario) === usuario?._id
                    );
                    if (!usuario?._id) {
                      return <p className="mpd-review-login">Iniciá sesión para dejar una reseña.</p>;
                    }
                    return (
                      <button type="button" className="mpd-write-review-btn" onClick={abrirFormResena}>
                        <Star size={17} aria-hidden="true" />
                        {reseñaExistente ? 'Editar mi reseña' : 'Escribir una reseña'}
                      </button>
                    );
                  })()}

                  <button
                    type="button"
                    className="mpd-anticipate-btn"
                    onClick={handleAnticiparSalida}
                    disabled={anticipandoSalida}
                  >
                    <Compass size={16} aria-hidden="true" />
                    {anticipandoSalida ? 'Preparando guía…' : 'Anticipar salida a este lugar →'}
                  </button>
                </div>

                {/* Ubicación */}
                <section className="map-place-details-section mpd-location">
                  <h3 className="mpd-section-title">Ubicación</h3>
                  <div className="mpd-address-card">
                    <MapPin size={17} className="mpd-address-icon" aria-hidden="true" />
                    <div className="mpd-address-copy">
                      <strong>{detalleLugar.direccion || 'Sin dirección'}</strong>
                      {detalleLugar.provincia && <span>{detalleLugar.provincia}</span>}
                    </div>
                  </div>
                  {Number.isFinite(Number(detalleLugar.latitud)) && Number.isFinite(Number(detalleLugar.longitud)) && (
                    <div className="mpd-map-preview">
                      <MapContainer
                        center={[Number(detalleLugar.latitud), Number(detalleLugar.longitud)]}
                        zoom={15}
                        scrollWheelZoom={false}
                        zoomControl={false}
                        className="mpd-map"
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                        />
                        <Marker
                          position={[Number(detalleLugar.latitud), Number(detalleLugar.longitud)]}
                          icon={getCert(detalleLugar) === 'APADEA' ? iconoApadea : getIconForCategory(detalleLugar.tipo)}
                        />
                      </MapContainer>
                    </div>
                  )}
                </section>

              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación de propuesta */}
      {showConfirmacionPropuesta && createPortal(
        <div
          onClick={() => setShowConfirmacionPropuesta(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 35, 60, 0.5)',
            zIndex: 9999999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '16px',
              maxWidth: '480px',
              width: '100%',
              padding: '32px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            {/* Pin con confirmación integrada */}
            <div style={{
              position: 'relative',
              width: '64px',
              height: '64px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <MapPin size={60} strokeWidth={1.8} style={{ color: '#43A1F2' }} />
              <span style={{
                position: 'absolute',
                top: '13px',
                left: '23px',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: '#59C2BA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Check size={13} strokeWidth={3} style={{ color: 'white' }} />
              </span>
            </div>

            {/* Título */}
            <h2 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: '#1F2937',
              textAlign: 'center',
              margin: '0 0 12px'
            }}>
              ¡Propuesta recibida!
            </h2>

            {/* Descripción */}
            <p style={{
              fontSize: '16px',
              color: '#6B7280',
              textAlign: 'center',
              margin: '0 0 20px',
              lineHeight: 1.5
            }}>
              Gracias por ayudarnos a construir un mapa más inclusivo.
            </p>

            {/* Estado destacado */}
            <div style={{
              background: '#FEF3C7',
              border: '1px solid #FCD34D',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '20px'
            }}>
              <p style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#92400E',
                textAlign: 'center',
                margin: 0
              }}>
                Pendiente de aprobación
              </p>
            </div>

            {/* Explicación */}
            <p style={{
              fontSize: '14px',
              color: '#6B7280',
              textAlign: 'center',
              margin: '0 0 16px',
              lineHeight: 1.6
            }}>
              Nuestro equipo revisará la información antes de publicar este lugar en el mapa de AutiSi.
            </p>

            {/* Lista de pasos */}
            <div style={{
              background: '#F9FAFB',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '24px'
            }}>
              <ul style={{
                margin: 0,
                padding: 0,
                listStyle: 'none',
                fontSize: '14px',
                color: '#4B5563',
                lineHeight: 1.8
              }}>
                <li style={{ marginBottom: '8px' }}>✓ Revisamos tu propuesta</li>
                <li style={{ marginBottom: '8px' }}>✓ Si se aprueba, aparecerá en el mapa</li>
                <li>✓ Si necesitamos algún cambio, podremos informártelo</li>
              </ul>
            </div>

            {/* Botón */}
            <button
              onClick={() => setShowConfirmacionPropuesta(false)}
              style={{
                width: '100%',
                padding: '14px 24px',
                background: '#43A1F2',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseOver={(e) => e.target.style.background = '#2E7BB8'}
              onMouseOut={(e) => e.target.style.background = '#43A1F2'}
            >
              Entendido
            </button>
          </div>
        </div>,
        document.body
      )}

      {resenaAEliminar && createPortal(
        <div
          className="map-review-delete-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !eliminandoResena) setResenaAEliminar(null);
          }}
        >
          <section
            className="map-review-delete-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="map-review-delete-title"
          >
            <div className="map-review-delete-heading">
              <div>
                <h2 id="map-review-delete-title">Eliminar reseña</h2>
                <p>
                  ¿Querés eliminar tu reseña de <strong>{resenaAEliminar.lugar?.nombre || detalleLugar?.nombre || "este lugar"}</strong>?
                  Esta acción no se puede deshacer.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar confirmación"
                disabled={eliminandoResena}
                onClick={() => setResenaAEliminar(null)}
                className="map-review-delete-close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="map-review-delete-actions">
              <button
                type="button"
                disabled={eliminandoResena}
                onClick={() => setResenaAEliminar(null)}
                className="map-review-delete-cancel"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminandoResena}
                onClick={eliminarResena}
                className="map-review-delete-confirm"
              >
                {eliminandoResena ? "Eliminando…" : "Eliminar reseña"}
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </>
  );
};
