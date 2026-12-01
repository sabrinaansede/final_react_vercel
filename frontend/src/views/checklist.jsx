import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckSquare, Check, Plus, ChevronRight, Heart, Users, HomeIcon, GraduationCap, MoreVertical, X } from "lucide-react";
import "../styles/checklist.css";
import { useAuth } from "../context/AuthContext.jsx";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn("No token found in localStorage");
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error("Authentication error: Token is invalid or expired");
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

const CATEGORY_STYLES = {
  casa: {
    icon: HomeIcon,
    colorFondo: "#EAF9F7",
    colorBorde: "#BDEDE8",
    colorIcono: "#59C2BA",
    colorIconoFondo: "#D5F3EF",
    label: "Casa"
  },
  escuela: {
    icon: GraduationCap,
    colorFondo: "#EDF7FF",
    colorBorde: "#C6E4FF",
    colorIcono: "#43A1F2",
    colorIconoFondo: "#D9EEFC",
    label: "Escuela"
  },
  comunidad: {
    icon: Users,
    colorFondo: "#FFF0ED",
    colorBorde: "#FFD6CC",
    colorIcono: "#EC7054",
    colorIconoFondo: "#FFE8E2",
    label: "Comunidad"
  },
  personal: {
    icon: CheckSquare,
    colorFondo: "#FFF6F1",
    colorBorde: "#F8D7C8",
    colorIcono: "#EC7054",
    colorIconoFondo: "#FDE3DC",
    label: "Personal"
  },
  trabajo: {
    icon: CheckSquare,
    colorFondo: "#E8F5E9",
    colorBorde: "#C8E6C9",
    colorIcono: "#4CAF50",
    colorIconoFondo: "#E8F5E9",
    label: "Trabajo"
  },
  salud: {
    icon: CheckSquare,
    colorFondo: "#F3E5F5",
    colorBorde: "#E1BEE7",
    colorIcono: "#9C27B0",
    colorIconoFondo: "#F3E5F5",
    label: "Salud"
  },
  hobbies: {
    icon: CheckSquare,
    colorFondo: "#FFF9C4",
    colorBorde: "#FFF59D",
    colorIcono: "#FBC02D",
    colorIconoFondo: "#FFF9C4",
    label: "Hobbies"
  },
  compras: {
    icon: CheckSquare,
    colorFondo: "#E0F2F1",
    colorBorde: "#B2DFDB",
    colorIcono: "#009688",
    colorIconoFondo: "#E0F2F1",
    label: "Compras"
  },
};

const getUserId = (user) => user?._id || user?.id;
const getChecklistId = (checklist) => checklist?._id || checklist?.id;
const getItemId = (item) => item?.id || item?._id;

const ChecklistPersonalizado = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [checklists, setChecklists] = useState([]);
  const [selectedChecklist, setSelectedChecklist] = useState(null);
  const [showChecklistForm, setShowChecklistForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingChecklist, setEditingChecklist] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingTask, setSavingTask] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [checklistFormData, setChecklistFormData] = useState({
    nombre: "",
    descripcion: "",
    categoria: "personal",
  });

  const [itemFormData, setItemFormData] = useState({
    nombre: "",
    descripcion: "",
    completado: false,
  });

  const [showTaskMenu, setShowTaskMenu] = useState(null);
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [showDeleteTaskModal, setShowDeleteTaskModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [showChecklistMenu, setShowChecklistMenu] = useState(null);
  const [showDeleteChecklistModal, setShowDeleteChecklistModal] = useState(false);
  const [checklistToDelete, setChecklistToDelete] = useState(null);

  const persistActiveChecklist = (checklist) => {
    try {
      if (checklist) {
        localStorage.setItem("activeChecklist", JSON.stringify(checklist));
      }
    } catch {}
  };

  const loadChecklists = async () => {
    const userId = getUserId(user);
    if (!userId) {
      console.warn("No user ID found");
      setLoading(false);
      return;
    }

    console.log("Loading checklists for user:", userId);
    console.log("Token exists:", !!token);
    console.log("User data:", user);

    if (!token) {
      setErrorMsg("No estás autenticado. Por favor, inicia sesión.");
      setLoading(false);
      return;
    }

    try {
      setErrorMsg("");
      const response = await api.get(`/api/checklists/usuario/${userId}`);
      const data = Array.isArray(response.data) ? response.data : [];
      setChecklists(data);

      const localExtras = JSON.parse(localStorage.getItem("checklistsPersonalizados") || "[]");
      const toMigrate = localExtras.filter((c) => c?.nombre && !c?._id);
      if (toMigrate.length > 0) {
        const created = [];
        for (const local of toMigrate) {
          const saved = await api.post("/api/checklists", {
            usuarioId: userId,
            nombre: local.nombre,
            descripcion: local.descripcion || "",
            items: (local.items || []).map((item, index) => ({
              id: String(getItemId(item) || `migrated-${Date.now()}-${index}`),
              nombre: item.nombre,
              descripcion: item.descripcion || "",
              completado: Boolean(item.completado),
            })),
          });
          created.push(saved.data);
        }
        localStorage.removeItem("checklistsPersonalizados");
        const merged = [...data, ...created];
        setChecklists(merged);
      }
    } catch (error) {
      console.error("Error al cargar checklists:", error);
      setErrorMsg(error.response?.data?.message || "No se pudieron cargar los checklists.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChecklists();
  }, [user?._id, user?.id]);

  useEffect(() => {
    const guideId = location.state?.openGuideId;
    if (!guideId || loading) return;
    const target = checklists.find((c) => String(getChecklistId(c)) === String(guideId));
    if (target) {
      openChecklist(target);
      navigate(location.pathname, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checklists, loading, location.state]);

  const handleCreateChecklist = async (e) => {
    e.preventDefault();
    const userId = getUserId(user);
    if (!userId) {
      setErrorMsg("No se puede crear el checklist. Usuario no identificado.");
      return;
    }

    try {
      const response = await api.post("/api/checklists", {
        usuarioId: userId,
        nombre: checklistFormData.nombre,
        descripcion: checklistFormData.descripcion,
        items: [],
        categoria: checklistFormData.categoria,
      });
      setChecklists((prev) => [response.data, ...prev]);
      setChecklistFormData({ nombre: "", descripcion: "", categoria: "personal" });
      setShowChecklistForm(false);
      setErrorMsg("");
    } catch (error) {
      console.error("Error al crear checklist:", error);
      setErrorMsg(error.response?.data?.message || "Error al crear el checklist.");
    }
  };

  const handleEditChecklist = async (e) => {
    e.preventDefault();
    try {
      const checklistId = getChecklistId(editingChecklist);
      const response = await api.put(`/api/checklists/${checklistId}`, {
        nombre: checklistFormData.nombre,
        descripcion: checklistFormData.descripcion,
        categoria: checklistFormData.categoria,
      });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      if (getChecklistId(selectedChecklist) === checklistId) {
        setSelectedChecklist(response.data);
      }
      setEditingChecklist(null);
      setChecklistFormData({ nombre: "", descripcion: "", categoria: "personal" });
      setShowChecklistForm(false);
    } catch (error) {
      console.error("Error al editar checklist:", error);
      setErrorMsg(error.response?.data?.message || "Error al editar el checklist.");
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    const nombreTrimmed = itemFormData.nombre.trim();

    if (!nombreTrimmed) {
      setErrorMsg("El título de la tarea es obligatorio.");
      return;
    }

    if (savingTask) return;
    setSavingTask(true);

    try {
      const newItem = {
        id: Date.now().toString(),
        nombre: nombreTrimmed,
        descripcion: itemFormData.descripcion?.trim() || "",
        completado: false,
      };
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = [...(selectedChecklist.items || []), newItem];
      const response = await api.put(`/api/checklists/${checklistId}`, { items: updatedItems });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      setSelectedChecklist(response.data);
      persistActiveChecklist(response.data);
      setItemFormData({ nombre: "", descripcion: "", completado: false });
      setShowItemForm(false);
      setErrorMsg("");
    } catch (error) {
      console.error("Error al crear item:", error);
      setErrorMsg(error.response?.data?.message || "Error al agregar la tarea.");
    } finally {
      setSavingTask(false);
    }
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    const nombreTrimmed = itemFormData.nombre.trim();

    if (!nombreTrimmed) {
      setErrorMsg("El título de la tarea es obligatorio.");
      return;
    }

    if (savingTask) return;
    setSavingTask(true);

    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).map((item) =>
        getItemId(item) === getItemId(editingItem)
          ? { ...item, nombre: nombreTrimmed, descripcion: itemFormData.descripcion?.trim() || "" }
          : item
      );
      const response = await api.put(`/api/checklists/${checklistId}`, { items: updatedItems });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      setSelectedChecklist(response.data);
      persistActiveChecklist(response.data);
      setEditingItem(null);
      setItemFormData({ nombre: "", descripcion: "", completado: false });
      setShowItemForm(false);
      setErrorMsg("");
    } catch (error) {
      console.error("Error al editar item:", error);
      setErrorMsg(error.response?.data?.message || "Error al editar la tarea.");
    } finally {
      setSavingTask(false);
    }
  };

  const handleToggleItem = async (itemId) => {
    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).map((item) =>
        getItemId(item) === itemId ? { ...item, completado: !item.completado } : item
      );
      const response = await api.put(`/api/checklists/${checklistId}`, { items: updatedItems });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      setSelectedChecklist(response.data);
      persistActiveChecklist(response.data);
    } catch (error) {
      console.error("Error al actualizar tarea:", error);
      setErrorMsg(error.response?.data?.message || "Error al actualizar la tarea.");
    }
  };

  const handleResetChecklist = async () => {
    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).map((item) => ({
        ...item,
        completado: false,
      }));
      const response = await api.put(`/api/checklists/${checklistId}`, { items: updatedItems });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      setSelectedChecklist(response.data);
      persistActiveChecklist(response.data);
    } catch (error) {
      console.error("Error al reiniciar checklist:", error);
      setErrorMsg(error.response?.data?.message || "Error al reiniciar la guía.");
    }
  };

  const handleEditTask = (item) => {
    setTaskToEdit(item);
    setItemFormData({
      nombre: item.nombre,
      descripcion: item.descripcion || "",
    });
    setShowEditTaskModal(true);
    setShowTaskMenu(null);
  };

  const handleSaveEditTask = async (e) => {
    e.preventDefault();
    const nombreTrimmed = itemFormData.nombre.trim();

    if (!nombreTrimmed) {
      setErrorMsg("El título de la tarea es obligatorio.");
      return;
    }

    if (savingTask) return;
    setSavingTask(true);

    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).map((item) =>
        getItemId(item) === getItemId(taskToEdit)
          ? {
              ...item,
              nombre: nombreTrimmed,
              descripcion: itemFormData.descripcion?.trim() || "",
            }
          : item
      );
      const response = await api.put(`/api/checklists/${checklistId}`, { items: updatedItems });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      setSelectedChecklist(response.data);
      persistActiveChecklist(response.data);
      setShowEditTaskModal(false);
      setTaskToEdit(null);
      setItemFormData({ nombre: "", descripcion: "", completado: false });
      setErrorMsg("");
    } catch (error) {
      console.error("Error al editar tarea:", error);
      setErrorMsg(error.response?.data?.message || "Error al editar la tarea.");
    } finally {
      setSavingTask(false);
    }
  };

  const handleDeleteTask = (item) => {
    setTaskToDelete(item);
    setShowDeleteTaskModal(true);
    setShowTaskMenu(null);
  };

  const handleDeleteChecklist = (checklist) => {
    setChecklistToDelete(checklist);
    setShowDeleteChecklistModal(true);
    setShowChecklistMenu(null);
  };

  const handleConfirmDeleteChecklist = async () => {
    try {
      const checklistId = getChecklistId(checklistToDelete);
      await api.delete(`/api/checklists/${checklistId}`);
      setChecklists((prev) => prev.filter((c) => getChecklistId(c) !== checklistId));

      if (getChecklistId(selectedChecklist) === checklistId) {
        setSelectedChecklist(null);
        localStorage.removeItem("activeChecklist");
      }

      setShowDeleteChecklistModal(false);
      setChecklistToDelete(null);
      setErrorMsg("");
    } catch (error) {
      console.error("Error al eliminar checklist:", error);
      setErrorMsg(error.response?.data?.message || "Error al eliminar el checklist.");
    }
  };

  const handleConfirmDeleteTask = async () => {
    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).filter(
        (item) => getItemId(item) !== getItemId(taskToDelete)
      );
      const response = await api.put(`/api/checklists/${checklistId}`, { items: updatedItems });
      setChecklists((prev) =>
        prev.map((checklist) => (getChecklistId(checklist) === checklistId ? response.data : checklist))
      );
      setSelectedChecklist(response.data);
      persistActiveChecklist(response.data);
      setShowDeleteTaskModal(false);
      setTaskToDelete(null);
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
      setErrorMsg(error.response?.data?.message || "Error al eliminar la tarea.");
    }
  };

  const getCompletionPercentage = (checklist) => {
    const items = checklist?.items || [];
    if (items.length === 0) return 0;
    const completed = items.filter((item) => item.completado).length;
    return Math.round((completed / items.length) * 100);
  };

  const getStatusLabel = (checklist) => {
    const items = checklist?.items || [];
    if (items.length === 0) return "Sin empezar";
    const completed = items.filter((item) => item.completado).length;
    if (completed === 0) return "Sin empezar";
    if (completed === items.length) return "Completado";
    return "En progreso";
  };

  const getStyleForChecklist = (checklist) =>
    CATEGORY_STYLES[checklist.categoria] || CATEGORY_STYLES.personal;

  const openChecklist = (checklist) => {
    setSelectedChecklist(checklist);
    persistActiveChecklist(checklist);
  };

  return (
    <div className="checklist-page">
      <div className="checklist-container">
        {!selectedChecklist ? (
          <>
            <div className="checklist-header-new">
              <div>
                <h1 className="checklist-title-new">Checklist</h1>
                <p className="checklist-subtitle-new">Herramientas para acompañar el proceso</p>
              </div>
            </div>

            {errorMsg && <p className="checklist-error-msg">{errorMsg}</p>}

            {loading ? (
              <p className="checklist-subtitle-new">Cargando checklists...</p>
            ) : (
              <div className="categorias-checklist-section">
                {checklists.map((checklist) => {
                  const style = getStyleForChecklist(checklist);
                  const Icon = style.icon;
                  const items = checklist.items || [];
                  const completed = items.filter((item) => item.completado).length;
                  const progresso = getCompletionPercentage(checklist);

                  return (
                    <div
                      key={getChecklistId(checklist)}
                      className="categoria-checklist-card-wrapper"
                    >
                      <button
                        className="categoria-checklist-card"
                        onClick={() => openChecklist(checklist)}
                        style={{
                          backgroundColor: style.colorFondo,
                          borderColor: style.colorBorde,
                        }}
                      >
                        <div className="categoria-icon-container">
                          <div className="categoria-icon-square">
                            <Icon size={24} style={{ color: style.colorIcono }} aria-hidden="true" />
                          </div>
                        </div>

                        <div className="categoria-content-checklist">
                          <h2 className="categoria-title-checklist" style={{ color: style.colorIcono }}>{checklist.nombre}</h2>
                          <p className="categoria-description-checklist">
                            {items.length} {items.length === 1 ? "paso" : "pasos"}
                          </p>

                          <div className="categoria-progress-checklist">
                            <div className="progress-bar-container">
                              <div
                                className="progress-bar-fill"
                                style={{
                                  width: `${progresso}%`,
                                  backgroundColor: style.colorIcono,
                                }}
                              />
                            </div>
                            <span className="progress-text">
                              {completed}/{items.length}
                            </span>
                          </div>
                        </div>

                        <div className="categoria-status-checklist">
                          <div
                            className="status-pill"
                            style={{
                              backgroundColor: style.colorIconoFondo,
                              color: style.colorIcono,
                            }}
                          >
                            <span className="status-dot"></span>
                            {getStatusLabel(checklist)}
                          </div>
                        </div>
                      </button>

                      <button
                        className="checklist-menu-btn"
                        aria-label="Menu de opciones"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowChecklistMenu(showChecklistMenu === getChecklistId(checklist) ? null : getChecklistId(checklist));
                        }}
                      >
                        <MoreVertical size={20} aria-hidden="true" />
                      </button>

                      {showChecklistMenu === getChecklistId(checklist) && (
                        <div className="checklist-menu-dropdown">
                          <button
                            className="checklist-menu-item"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingChecklist(checklist);
                              setChecklistFormData({
                                nombre: checklist.nombre,
                                descripcion: checklist.descripcion || "",
                                categoria: checklist.categoria || "personal",
                              });
                              setShowChecklistForm(true);
                              setShowChecklistMenu(null);
                            }}
                          >
                            Editar checklist
                          </button>
                          <button
                            className="checklist-menu-item checklist-menu-item-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteChecklist(checklist);
                            }}
                          >
                            Eliminar checklist
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              className="checklist-create-btn-solid"
              onClick={() => {
                setEditingChecklist(null);
                setChecklistFormData({ nombre: "", descripcion: "" });
                setShowChecklistForm(true);
              }}
            >
              <Plus size={18} aria-hidden="true" />
              Crear checklist
            </button>

            <div className="checklist-info-banner">
              <div className="info-banner-icon">
                <Heart size={24} aria-hidden="true" />
              </div>
              <p className="info-banner-text">
                <strong>Recordá:</strong> Completá cada paso a tu ritmo. No hay prisa, cada pequeña acción es un gran avance.
              </p>
            </div>
          </>
        ) : (
          <div className="checklist-detail-mobile">
            <div className="checklist-detail-header-mobile">
              <button className="back-btn-mobile" aria-label="Volver al listado de checklists" onClick={() => setSelectedChecklist(null)}>
                <ChevronRight size={24} style={{ transform: "rotate(180deg)" }} aria-hidden="true" />
              </button>
              <div className="checklist-detail-title-section">
                <h1 className="checklist-detail-title-mobile">{selectedChecklist.nombre}</h1>
                <p className="checklist-detail-description-mobile">
                  {selectedChecklist.descripcion || "Completá los pasos a tu ritmo."}
                </p>
              </div>
            </div>

            <div className="checklist-progress-section-mobile">
              <div className="checklist-progress-info-mobile">
                <span className="checklist-progress-text-mobile">
                  {(selectedChecklist.items || []).filter((i) => i.completado).length} de{" "}
                  {(selectedChecklist.items || []).length} pasos listos
                </span>
                <span className="checklist-progress-percentage-mobile">
                  {getCompletionPercentage(selectedChecklist)}%
                </span>
              </div>
              <div className="checklist-progress-bar-mobile">
                <div
                  className="checklist-progress-fill-mobile"
                  style={{ width: `${getCompletionPercentage(selectedChecklist)}%` }}
                />
              </div>
            </div>

            <div className="checklist-tasks-list-mobile">
              {(selectedChecklist.items || []).length === 0 ? (
                <div className="empty-state-mobile">
                  <CheckSquare size={48} aria-hidden="true" />
                  <p>No hay tareas en este checklist</p>
                  <button className="add-item-btn-mobile" onClick={() => setShowItemForm(true)}>
                    <Plus size={16} aria-hidden="true" />
                    Agregar primera tarea
                  </button>
                </div>
              ) : (
                (selectedChecklist.items || []).map((item) => {
                  const itemId = getItemId(item);
                  return (
                    <div
                      key={itemId}
                      className={`checklist-task-card-mobile ${item.completado ? "completed" : ""}`}
                    >
                      <div
                        className="checklist-task-main"
                        onClick={() => handleToggleItem(itemId)}
                      >
                        <span className="checklist-task-pictogram" aria-hidden="true">
                          {item.pictogramUrl ? (
                            <img src={item.pictogramUrl} alt="" className="checklist-task-pictogram-img" />
                          ) : (
                            <Plus size={18} className="checklist-task-pictogram-plus" />
                          )}
                        </span>
                        <span className="checklist-task-content-mobile">
                          <span className={`checklist-task-title-mobile ${item.completado ? "completed" : ""}`}>
                            {item.nombre}
                          </span>
                          {item.descripcion ? (
                            <span className={`checklist-task-description-mobile ${item.completado ? "completed" : ""}`}>
                              {item.descripcion}
                            </span>
                          ) : null}
                        </span>
                      </div>
                      <button
                        type="button"
                        className={`checklist-task-check ${item.completado ? "checked" : ""}`}
                        onClick={() => handleToggleItem(itemId)}
                        aria-pressed={Boolean(item.completado)}
                        aria-label={item.completado ? `Desmarcar ${item.nombre}` : `Marcar ${item.nombre} como completado`}
                      >
                        {item.completado && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                      </button>
                      <div className="checklist-task-actions">
                        <button
                          className="task-menu-btn"
                          aria-label="Menu de opciones"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowTaskMenu(showTaskMenu === itemId ? null : itemId);
                          }}
                        >
                          <MoreVertical size={20} aria-hidden="true" />
                        </button>
                        {showTaskMenu === itemId && (
                          <div className="task-menu-dropdown">
                            <button
                              className="task-menu-item"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditTask(item);
                              }}
                            >
                              Editar tarea
                            </button>
                            <button
                              className="task-menu-item task-menu-item-danger"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTask(item);
                              }}
                            >
                              Eliminar tarea
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {getCompletionPercentage(selectedChecklist) === 100 && (selectedChecklist.items || []).length > 0 && (
              <div className="checklist-completion-state-mobile">
                <div className="completion-icon-mobile">
                  <CheckSquare size={48} aria-hidden="true" />
                </div>
                <h3 className="completion-title-mobile">¡Guía completada!</h3>
                <p className="completion-message-mobile">Todo listo por ahora.</p>
                <div className="completion-actions-mobile">
                  <button className="back-to-checklists-btn-mobile" onClick={() => navigate('/')}>
                    Volver al inicio
                  </button>
                  <button className="completion-restart-btn-mobile" onClick={handleResetChecklist}>
                    Reiniciar guía
                  </button>
                </div>
              </div>
            )}

            <button className="add-task-btn-mobile" onClick={() => setShowItemForm(true)}>
              <Plus size={18} aria-hidden="true" />
              Agregar tarea
            </button>
          </div>
        )}
      </div>

      {showChecklistForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingChecklist ? "Editar checklist" : "Crear nuevo checklist"}
              </h2>
              <button
                onClick={() => {
                  setShowChecklistForm(false);
                  setEditingChecklist(null);
                  setChecklistFormData({ nombre: "", descripcion: "", categoria: "personal" });
                }}
                className="modal-close"
                aria-label="Cerrar modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={editingChecklist ? handleEditChecklist : handleCreateChecklist} className="checklist-form">
              <div className="form-group">
                <label htmlFor="checklist-nombre">Nombre del checklist *</label>
                <input
                  id="checklist-nombre"
                  type="text"
                  value={checklistFormData.nombre}
                  onChange={(e) => setChecklistFormData({ ...checklistFormData, nombre: e.target.value })}
                  required
                  placeholder="Ej: Escuela, Consulta médica, Viaje"
                />
              </div>

              <div className="form-group">
                <label htmlFor="checklist-desc">Descripción (opcional)</label>
                <textarea
                  id="checklist-desc"
                  value={checklistFormData.descripcion}
                  onChange={(e) => setChecklistFormData({ ...checklistFormData, descripcion: e.target.value })}
                  placeholder="Descripción breve del checklist"
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Color del checklist *</label>
                <div className="color-selector-grid">
                  {Object.entries(CATEGORY_STYLES).map(([key, style]) => (
                    <button
                      key={key}
                      type="button"
                      className={`color-option ${checklistFormData.categoria === key ? 'selected' : ''}`}
                      onClick={() => setChecklistFormData({ ...checklistFormData, categoria: key })}
                      style={{
                        backgroundColor: style.colorFondo,
                        borderColor: checklistFormData.categoria === key ? style.colorIcono : style.colorBorde,
                      }}
                      title={style.label}
                    >
                      <div
                        className="color-option-inner"
                        style={{ backgroundColor: style.colorIconoFondo }}
                      >
                        <div
                          className="color-option-dot"
                          style={{ backgroundColor: style.colorIcono }}
                        />
                      </div>
                      <span className="color-option-label">{style.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowChecklistForm(false);
                    setEditingChecklist(null);
                    setChecklistFormData({ nombre: "", descripcion: "", categoria: "personal" });
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {editingChecklist ? "Guardar cambios" : "Crear checklist"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showItemForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingItem ? "Editar elemento" : "Agregar elemento"}</h2>
              <button
                onClick={() => {
                  setShowItemForm(false);
                  setEditingItem(null);
                  setItemFormData({ nombre: "", descripcion: "", completado: false });
                }}
                className="modal-close"
                aria-label="Cerrar modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={editingItem ? handleEditItem : handleCreateItem} className="item-form">
              {errorMsg && <p className="form-error">{errorMsg}</p>}
              <div className="form-group">
                <label htmlFor="item-nombre">Nombre del elemento *</label>
                <input
                  id="item-nombre"
                  type="text"
                  value={itemFormData.nombre}
                  onChange={(e) => setItemFormData({ ...itemFormData, nombre: e.target.value })}
                  required
                  placeholder="Ej: Auriculares, Botella de agua, Medicación"
                />
              </div>

              <div className="form-group">
                <label htmlFor="item-desc">Descripción (opcional)</label>
                <textarea
                  id="item-desc"
                  value={itemFormData.descripcion}
                  onChange={(e) => setItemFormData({ ...itemFormData, descripcion: e.target.value })}
                  placeholder="Descripción breve de la tarea"
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowItemForm(false);
                    setEditingItem(null);
                    setItemFormData({ nombre: "", descripcion: "", completado: false });
                    setErrorMsg("");
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={savingTask}>
                  {savingTask ? "Guardando..." : (editingItem ? "Guardar cambios" : "Agregar elemento")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditTaskModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Editar tarea</h2>
              <button
                onClick={() => {
                  setShowEditTaskModal(false);
                  setTaskToEdit(null);
                  setItemFormData({ nombre: "", completado: false });
                }}
                className="modal-close"
                aria-label="Cerrar modal"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTask} className="item-form">
              {errorMsg && <p className="form-error">{errorMsg}</p>}
              <div className="form-group">
                <label htmlFor="item-nombre-edit">Título de la tarea *</label>
                <input
                  id="item-nombre-edit"
                  type="text"
                  value={itemFormData.nombre}
                  onChange={(e) => setItemFormData({ ...itemFormData, nombre: e.target.value })}
                  required
                  placeholder="Ej: Preparar mochila"
                />
              </div>

              <div className="form-group">
                <label htmlFor="item-desc-edit">Descripción (opcional)</label>
                <textarea
                  id="item-desc-edit"
                  value={itemFormData.descripcion}
                  onChange={(e) => setItemFormData({ ...itemFormData, descripcion: e.target.value })}
                  placeholder="Descripción breve de la tarea"
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowEditTaskModal(false);
                    setTaskToEdit(null);
                    setItemFormData({ nombre: "", descripcion: "", completado: false });
                    setErrorMsg("");
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={savingTask}>
                  {savingTask ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteTaskModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Eliminar tarea</h2>
              <button
                onClick={() => {
                  setShowDeleteTaskModal(false);
                  setTaskToDelete(null);
                }}
                className="modal-close"
                aria-label="Cerrar modal"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="modal-body">
              <p>¿Estás seguro de que querés eliminar esta tarea?</p>
              <p className="modal-warning">Esta acción no se puede deshacer.</p>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowDeleteTaskModal(false);
                  setTaskToDelete(null);
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDeleteTask}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteChecklistModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Eliminar checklist</h2>
              <button
                onClick={() => {
                  setShowDeleteChecklistModal(false);
                  setChecklistToDelete(null);
                }}
                className="modal-close"
                aria-label="Cerrar modal"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="modal-body">
              <p>
                ¿Querés eliminar la checklist{" "}
                <strong>«{checklistToDelete?.nombre || "Sin título"}»</strong>?
              </p>
              <p className="modal-warning">Esta acción no se puede deshacer y se eliminarán todas las tareas del checklist.</p>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowDeleteChecklistModal(false);
                  setChecklistToDelete(null);
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDeleteChecklist}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChecklistPersonalizado;
