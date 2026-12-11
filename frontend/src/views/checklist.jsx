import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckSquare, Check, Plus, ChevronRight, Heart, Users, HomeIcon, GraduationCap, MoreVertical, X } from "lucide-react";
import { PICTOGRAM_PRESETS, getItemPictogram } from "../data/pictogramas.js";
import { MULBERRY_CATEGORIES, MULBERRY_PREFIX, searchMulberryPictogramas } from "../data/mulberryPictogramas.js";
import { RUTINA_TEMPLATES } from "../data/rutinasPlantillas.js";
import "../styles/checklist.css";
import { useAuth } from "../context/AuthContext.jsx";
import { getTipoUsuario } from "../utils/userRoles.js";
import AutiFloatingCompanion from "../components/AutiFloatingCompanion";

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
    colorFondo: "#F0FAF8",
    colorBorde: "#D2ECE7",
    colorIcono: "#59C2BA",
    colorIconoFondo: "#D5F3EF",
    label: "Casa"
  },
  escuela: {
    icon: GraduationCap,
    colorFondo: "#F1F8FE",
    colorBorde: "#D4E9FA",
    colorIcono: "#43A1F2",
    colorIconoFondo: "#D9EEFC",
    label: "Escuela"
  },
  comunidad: {
    icon: Users,
    colorFondo: "#FFF4F1",
    colorBorde: "#F6DDD6",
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
const getChecklistId = (checklist) => checklist?._id || checklist?.id || checklist?.checklistId || checklist?.idChecklist;
const getLinkId = (link) => link?._id || link?.id || link?.vinculacionId || link?.vinculacion?._id;
const getItemId = (item) => item?.id || item?._id;
const linkedChecklistEndpoint = (linkId, checklistId) => {
  if (!linkId || !checklistId) throw new Error("No se pudo identificar el vínculo y la checklist para realizar esta acción.");
  return `/api/vinculaciones/${linkId}/acompanamiento/checklists/${checklistId}`;
};
const getChecklistMenuKey = (checklist) => checklist?.vinculacionId
  ? `linked:${checklist.vinculacionId}:${getChecklistId(checklist) || checklist.clientKey || checklist.nombre}`
  : `own:${getChecklistId(checklist) || checklist?.nombre}`;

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
  const [linkedChecklists, setLinkedChecklists] = useState([]);
  const [linkedChecklistsStatus, setLinkedChecklistsStatus] = useState('idle');
  const [creatingChecklistForLink, setCreatingChecklistForLink] = useState(null);
  const isFamilyAccount = getTipoUsuario(user) === 'padre';
  
  // Estado del banner del acompañante (vista de listado)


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
  const [pictogramPickerFor, setPictogramPickerFor] = useState(null);
  const [pictogramPickerQuery, setPictogramPickerQuery] = useState("");
  const [pictogramPickerCategory, setPictogramPickerCategory] = useState("todas");
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [showDeleteTaskModal, setShowDeleteTaskModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [showChecklistMenu, setShowChecklistMenu] = useState(null);
  const [startingTemplateId, setStartingTemplateId] = useState(null);
  const [showDeleteChecklistModal, setShowDeleteChecklistModal] = useState(false);
  const [checklistToDelete, setChecklistToDelete] = useState(null);

  const persistActiveChecklist = (checklist) => {
    try {
      if (checklist && !checklist.vinculacionId) {
        localStorage.setItem("activeChecklist", JSON.stringify(checklist));
      }
    } catch {}
  };

  const applyChecklistUpdate = (checklist, linkId = null) => {
    const updated = linkId ? { ...checklist, vinculacionId: linkId, returnTo: selectedChecklist?.returnTo } : checklist;
    if (linkId) {
      setLinkedChecklists((previous) => previous.map((account) => account.linkId === linkId
        ? { ...account, checklists: account.checklists.map((entry) => String(getChecklistId(entry)) === String(getChecklistId(updated)) ? updated : entry) }
        : account));
    } else {
      setChecklists((previous) => previous.map((entry) => String(getChecklistId(entry)) === String(getChecklistId(updated)) ? updated : entry));
    }
    setSelectedChecklist(updated);
    persistActiveChecklist(updated);
    return updated;
  };

  const getSelectedChecklistPath = (checklistId) => selectedChecklist?.vinculacionId
    ? linkedChecklistEndpoint(selectedChecklist.vinculacionId, checklistId)
    : `/api/checklists/${checklistId}`;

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
    if (!isFamilyAccount || !token) {
      setLinkedChecklists([]);
      setLinkedChecklistsStatus('idle');
      return undefined;
    }
    let cancelled = false;
    const loadLinkedChecklists = async () => {
      setLinkedChecklistsStatus('loading');
      try {
        const { data } = await api.get('/api/vinculaciones/activas');
        const links = Array.isArray(data?.data) ? data.data : [];
        const results = await Promise.allSettled(links.map(async (link) => {
          const linkId = getLinkId(link);
          if (!linkId) throw new Error('Vínculo sin identificador.');
          const response = await api.get(`/api/vinculaciones/${linkId}/acompanamiento/checklists`);
          return {
            linkId,
            personName: link.persona?.nombre || 'Persona vinculada',
            profileName: link.perfilAcompanamiento?.nombre || 'Perfil',
            checklists: (Array.isArray(response.data?.data) ? response.data.data : []).map((checklist, index) => ({
              ...checklist,
              _id: getChecklistId(checklist),
              vinculacionId: linkId,
              ownerLabel: link.persona?.nombre || 'Persona vinculada',
              clientKey: `${linkId}:${getChecklistId(checklist) || index}:${checklist.nombre}`,
            })),
          };
        }));
        if (cancelled) return;
        setLinkedChecklists(results.filter((result) => result.status === 'fulfilled').map((result) => result.value));
        setLinkedChecklistsStatus(results.some((result) => result.status === 'rejected') ? 'partial' : 'ready');
      } catch (error) {
        if (cancelled) return;
        setLinkedChecklistsStatus('error');
      }
    };
    loadLinkedChecklists();
    return () => { cancelled = true; };
  }, [isFamilyAccount, token]);

  useEffect(() => {
    const createForLink = location.state?.createChecklistForLink;
    const openLinked = location.state?.openLinkedChecklist;
    const editLinked = location.state?.editLinkedChecklist;
    const deleteLinked = location.state?.deleteLinkedChecklist;
    if ((!createForLink && !openLinked && !editLinked && !deleteLinked) || linkedChecklistsStatus === 'loading' || linkedChecklistsStatus === 'idle') return;

    if (createForLink) {
      const account = linkedChecklists.find((entry) => String(entry.linkId) === String(createForLink.linkId));
      if (account) {
        setEditingChecklist(null);
        setCreatingChecklistForLink({ linkId: account.linkId, personName: account.personName, returnTo: createForLink.returnTo });
        setChecklistFormData({ nombre: '', descripcion: '', categoria: 'personal' });
        setShowChecklistForm(true);
      } else {
        setErrorMsg('No encontramos el vínculo activo para crear esta checklist.');
      }
      navigate(location.pathname, { replace: true, state: null });
      return;
    }

    const linkedAction = openLinked || editLinked || deleteLinked;
    const account = linkedChecklists.find((entry) => String(entry.linkId) === String(linkedAction.linkId));
    const target = account?.checklists.find((entry) => String(getChecklistId(entry)) === String(linkedAction.checklistId));
    if (target) {
      const selected = { ...target, returnTo: linkedAction.returnTo };
      if (editLinked) {
        setEditingChecklist(selected);
        setChecklistFormData({ nombre: selected.nombre, descripcion: selected.descripcion || '', categoria: selected.categoria || 'personal' });
        setShowChecklistForm(true);
      } else if (deleteLinked) {
        setChecklistToDelete(selected);
        setShowDeleteChecklistModal(true);
      } else {
        openChecklist(selected);
      }
      navigate(location.pathname, { replace: true, state: null });
    } else if (linkedChecklistsStatus === 'ready' || linkedChecklistsStatus === 'partial') {
      setErrorMsg('No encontramos esa checklist compartida. Actualizá la pantalla e intentá nuevamente.');
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedChecklists, linkedChecklistsStatus, location.state]);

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

  const handleStartTemplate = async (template) => {
    const userId = getUserId(user);
    if (!userId) {
      setErrorMsg("No se puede crear la rutina. Usuario no identificado.");
      return;
    }
    if (startingTemplateId) return;
    setStartingTemplateId(template.id);
    try {
      const items = template.pasos.map((paso, index) => ({
        id: `${template.id}-${index + 1}`,
        nombre: paso.nombre,
        descripcion: "",
        completado: false,
        pictograma: paso.pictograma,
      }));
      const response = await api.post("/api/checklists", {
        usuarioId: userId,
        nombre: template.nombre,
        descripcion: template.descripcion,
        items,
        categoria: template.categoria,
      });
      const created = response.data;
      setChecklists((prev) => [created, ...prev]);
      setErrorMsg("");
      openChecklist(created);
    } catch (error) {
      console.error("Error al iniciar plantilla:", error);
      setErrorMsg(error.response?.data?.message || "Error al crear la rutina desde la plantilla.");
    } finally {
      setStartingTemplateId(null);
    }
  };

  const handleMoveItem = async (itemId, direction) => {
    const items = [...(selectedChecklist?.items || [])];
    const index = items.findIndex((entry) => getItemId(entry) === itemId);
    const target = index + direction;
    if (index === -1 || target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    try {
      const checklistId = getChecklistId(selectedChecklist);
      const response = await api.put(getSelectedChecklistPath(checklistId), { items });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
      setShowTaskMenu(null);
    } catch (error) {
      console.error("Error al reordenar tarea:", error);
      setErrorMsg(error.response?.data?.message || "Error al reordenar la tarea.");
    }
  };

  const handleCreateChecklist = async (e) => {
    e.preventDefault();
    const userId = getUserId(user);
    if (!userId) {
      setErrorMsg("No se puede crear el checklist. Usuario no identificado.");
      return;
    }

    try {
      const targetPath = creatingChecklistForLink
        ? `/api/vinculaciones/${creatingChecklistForLink.linkId}/acompanamiento/checklists`
        : "/api/checklists";
      const response = await api.post(targetPath, {
        ...(!creatingChecklistForLink ? { usuarioId: userId } : {}),
        nombre: checklistFormData.nombre,
        descripcion: checklistFormData.descripcion,
        items: [],
        categoria: checklistFormData.categoria,
      });
      if (creatingChecklistForLink) {
        const { linkId, personName } = creatingChecklistForLink;
        const created = { ...response.data, vinculacionId: linkId, ownerLabel: personName, returnTo: creatingChecklistForLink.returnTo };
        setLinkedChecklists((prev) => prev.map((account) => account.linkId === linkId
          ? { ...account, checklists: [created, ...account.checklists] }
          : account));
        setSelectedChecklist(created);
        setCreatingChecklistForLink(null);
      } else {
        setChecklists((prev) => [response.data, ...prev]);
      }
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
      if (!checklistId) throw new Error("No se pudo identificar la checklist que querés editar. Actualizá la pantalla e intentá de nuevo.");
      const updatePath = editingChecklist?.vinculacionId
        ? linkedChecklistEndpoint(editingChecklist.vinculacionId, checklistId)
        : `/api/checklists/${checklistId}`;
      const response = await api.put(updatePath, {
        nombre: checklistFormData.nombre,
        descripcion: checklistFormData.descripcion,
        categoria: checklistFormData.categoria,
      });
      const linkId = editingChecklist?.vinculacionId || null;
      const updatedChecklist = linkId
        ? { ...response.data, vinculacionId: linkId, ownerLabel: editingChecklist.ownerLabel, returnTo: editingChecklist.returnTo || selectedChecklist?.returnTo }
        : response.data;
      if (linkId) {
        setLinkedChecklists((prev) => prev.map((account) => account.linkId === linkId
          ? { ...account, checklists: account.checklists.map((entry) => String(getChecklistId(entry)) === String(checklistId) ? updatedChecklist : entry) }
          : account));
      } else {
        setChecklists((prev) => prev.map((checklist) => (String(getChecklistId(checklist)) === String(checklistId) ? updatedChecklist : checklist)));
      }
      if (getChecklistId(selectedChecklist) === checklistId) {
        setSelectedChecklist(updatedChecklist);
      }
      setEditingChecklist(null);
      setChecklistFormData({ nombre: "", descripcion: "", categoria: "personal" });
      setShowChecklistForm(false);
      setCreatingChecklistForLink(null);
      if (editingChecklist?.returnTo) navigate(editingChecklist.returnTo);
    } catch (error) {
      console.error("Error al editar checklist:", error);
      setErrorMsg(error.response?.data?.message || error.message || "Error al editar el checklist.");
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
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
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
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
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
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
    } catch (error) {
      console.error("Error al actualizar tarea:", error);
      setErrorMsg(error.response?.data?.message || "Error al actualizar la tarea.");
    }
  };

  const handleSelectPictogram = async (item, pictograma) => {
    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).map((entry) =>
        getItemId(entry) === getItemId(item) ? { ...entry, pictograma } : entry
      );
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
      setPictogramPickerFor(null);
      setPictogramPickerQuery("");
      setPictogramPickerCategory("todas");
    } catch (error) {
      console.error("Error al cambiar pictograma:", error);
      setErrorMsg(error.response?.data?.message || "Error al cambiar el pictograma.");
    }
  };

  const handleResetChecklist = async () => {
    try {
      const checklistId = getChecklistId(selectedChecklist);
      const updatedItems = (selectedChecklist.items || []).map((item) => ({
        ...item,
        completado: false,
      }));
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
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
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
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
      const linkId = checklistToDelete?.vinculacionId || null;
      await api.delete(linkId ? linkedChecklistEndpoint(linkId, checklistId) : `/api/checklists/${checklistId}`);
      if (linkId) {
        setLinkedChecklists((prev) => prev.map((account) => account.linkId === linkId
          ? { ...account, checklists: account.checklists.filter((entry) => String(getChecklistId(entry)) !== String(checklistId)) }
          : account));
      } else {
        setChecklists((prev) => prev.filter((c) => getChecklistId(c) !== checklistId));
      }

      if (getChecklistId(selectedChecklist) === checklistId) {
        setSelectedChecklist(null);
        if (!linkId) localStorage.removeItem("activeChecklist");
      }

      setShowDeleteChecklistModal(false);
      setChecklistToDelete(null);
      setErrorMsg("");
      if (checklistToDelete?.returnTo) navigate(checklistToDelete.returnTo);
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
      const response = await api.put(getSelectedChecklistPath(checklistId), { items: updatedItems });
      applyChecklistUpdate(response.data, selectedChecklist?.vinculacionId || null);
      setShowDeleteTaskModal(false);
      setTaskToDelete(null);
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
      setErrorMsg(error.response?.data?.message || "Error al eliminar la tarea.");
    }
  };

  const autiPendingCount = (selectedChecklist?.items || []).filter((item) => !item.completado).length;
  const autiReminder = selectedChecklist && autiPendingCount > 0
    ? `Te falta${autiPendingCount === 1 ? '' : 'n'} ${autiPendingCount} paso${autiPendingCount === 1 ? '' : 's'} en "${selectedChecklist.nombre}".`
    : undefined;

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

  const closeChecklist = () => {
    if (selectedChecklist?.returnTo) {
      navigate(selectedChecklist.returnTo);
      return;
    }
    setSelectedChecklist(null);
  };

  return (
    <div className="checklist-page">
      {/* Compañero flotante de Auti (solo mobile) */}
      <AutiFloatingCompanion
        key={selectedChecklist ? `checklist-${getChecklistId(selectedChecklist) || selectedChecklist.nombre}` : 'checklist-list'}
        reminder={autiReminder}
        reminderOnceKey={selectedChecklist ? `auti-reminder-checklist-${getChecklistId(selectedChecklist) || selectedChecklist.nombre}` : undefined}
      />
      <div className={`checklist-container${isFamilyAccount && !selectedChecklist ? ' checklist-container-family' : ''}`}>
        {!selectedChecklist ? (
          <>
            <div className="checklist-header-new">
              <div>
                <h1 className="checklist-title-new">Checklist</h1>
                {!isFamilyAccount && <p className="checklist-subtitle-new">Herramientas para acompañar el proceso</p>}
              </div>
            </div>

            {errorMsg && <p className="checklist-error-msg">{errorMsg}</p>}


            <section className="checklist-templates" aria-labelledby="checklist-templates-title">
              <div className="checklist-templates-head">
                <h2 id="checklist-templates-title">Plantillas visuales</h2>
                <p>Creadas con pictogramas para anticipar cada paso. Al comenzar se guarda una copia propia que podés personalizar.</p>
              </div>
              <div className="checklist-templates-grid">
                {RUTINA_TEMPLATES.map((template) => {
                  const style = CATEGORY_STYLES[template.categoria] || CATEGORY_STYLES.personal;
                  const thumbPaso = template.pasos.find((paso) => typeof paso.pictograma === 'string' && paso.pictograma.startsWith('mulberry:')) || template.pasos[0];
                  const thumb = getItemPictogram({ pictograma: thumbPaso?.pictograma });
                  const ThumbIcon = thumb.icon;
                  return (
                    <article
                      key={template.id}
                      className="checklist-template-card"
                      style={{ backgroundColor: style.colorFondo, borderColor: style.colorBorde }}
                    >
                      <div
                        className="checklist-template-thumb"
                        style={{ backgroundColor: style.colorIconoFondo, borderColor: style.colorBorde }}
                        aria-hidden="true"
                      >
                        {thumb.mulberry ? (
                          <img src={thumb.mulberry.src} alt="" />
                        ) : (
                          <ThumbIcon size={26} style={{ color: style.colorIcono }} />
                        )}
                      </div>
                      <div className="checklist-template-body">
                        <h3 style={{ color: style.colorIcono }}>{template.nombre}</h3>
                        <p>{template.descripcion}</p>
                        <span className="checklist-template-meta">{template.pasos.length} pasos</span>
                      </div>
                      <button
                        type="button"
                        className="checklist-template-start"
                        style={{ backgroundColor: style.colorIcono }}
                        disabled={startingTemplateId === template.id}
                        onClick={() => handleStartTemplate(template)}
                      >
                        {startingTemplateId === template.id ? 'Creando…' : 'Comenzar'}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>

            {loading ? (
              <p className="checklist-subtitle-new">Cargando checklists...</p>
            ) : (
              <section className="checklist-owner-section" aria-labelledby="my-checklists-title">
                {isFamilyAccount && <div className="checklist-owner-heading"><h2 id="my-checklists-title">Mis checklists</h2><p>Estas listas son tuyas: podés crearlas, editarlas y eliminarlas.</p></div>}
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
                          const menuKey = getChecklistMenuKey(checklist);
                          setShowChecklistMenu(showChecklistMenu === menuKey ? null : menuKey);
                        }}
                      >
                        <MoreVertical size={20} aria-hidden="true" />
                      </button>

                      {showChecklistMenu === getChecklistMenuKey(checklist) && (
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
                              setCreatingChecklistForLink(null);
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
              </section>
            )}

            <button
              className={`checklist-create-btn-solid${isFamilyAccount ? ' checklist-owner-create-btn' : ''}`}
              onClick={() => {
                setEditingChecklist(null);
                setCreatingChecklistForLink(null);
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
              <button className="back-btn-mobile" aria-label={selectedChecklist.returnTo ? 'Volver al acompañamiento' : 'Volver al listado de checklists'} onClick={closeChecklist}>
                <ChevronRight size={24} style={{ transform: "rotate(180deg)" }} aria-hidden="true" />
              </button>
              <div className="checklist-detail-title-section">
                <h1 className="checklist-detail-title-mobile">{selectedChecklist.nombre}</h1>
                {selectedChecklist.vinculacionId && <p className="checklist-linked-owner-label">Checklist de {selectedChecklist.ownerLabel || linkedChecklists.find((entry) => entry.linkId === selectedChecklist.vinculacionId)?.personName || 'la persona vinculada'}</p>}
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
                (() => {
                  const allItems = selectedChecklist.items || [];
                  const pendingItems = allItems.filter((entry) => !entry.completado);
                  const doneItems = allItems.filter((entry) => entry.completado);
                  const renderTaskCard = (item) => {
                  const itemId = getItemId(item);
                  const stepNumber = allItems.findIndex((entry) => getItemId(entry) === itemId) + 1;
                  const isFirstStep = stepNumber <= 1;
                  const isLastStep = stepNumber >= allItems.length;
                  return (
                    <div
                      key={itemId}
                      className={`checklist-task-card-mobile ${item.completado ? "completed" : ""}`}
                    >
                      <div
                        className="checklist-task-main"
                        onClick={() => handleToggleItem(itemId)}
                      >
                        {(() => {
                          const pictogram = getItemPictogram(item);
                          const PictogramIcon = pictogram.icon;
                          return (
                            <span
                              className={`checklist-task-pictogram ${item.completado ? "is-done" : ""}`}
                              style={item.pictogramUrl ? undefined : { backgroundColor: pictogram.bg, borderColor: pictogram.border }}
                              aria-hidden="true"
                            >
                              {item.pictogramUrl ? (
                                <img src={item.pictogramUrl} alt="" className="checklist-task-pictogram-img" />
                              ) : pictogram.mulberry ? (
                                <img src={pictogram.mulberry.src} alt="" className="checklist-task-pictogram-img" />
                              ) : (
                                <PictogramIcon size={26} style={{ color: pictogram.color }} />
                              )}
                            </span>
                          );
                        })()}
                        <span className="checklist-task-content-mobile">
                          <span className={`checklist-task-title-mobile ${item.completado ? "completed" : ""}`}>
                            <span className="checklist-task-index" aria-label={`Paso ${stepNumber}`}>{stepNumber}</span>
                            {item.nombre}
                          </span>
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
                              className="task-menu-item"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowTaskMenu(null);
                                setPictogramPickerFor(itemId);
                                setPictogramPickerQuery("");
                                setPictogramPickerCategory("todas");
                              }}
                            >
                              Cambiar pictograma
                            </button>
                            <button
                              className="task-menu-item"
                              disabled={isFirstStep}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveItem(itemId, -1);
                              }}
                            >
                              Subir paso
                            </button>
                            <button
                              className="task-menu-item"
                              disabled={isLastStep}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveItem(itemId, 1);
                              }}
                            >
                              Bajar paso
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
                        {pictogramPickerFor === itemId && (
                          <div className="task-pictogram-picker" role="dialog" aria-label="Elegir pictograma">
                            <p className="task-pictogram-picker-title">Iconos rápidos</p>
                            <div className="task-pictogram-presets">
                              {Object.entries(PICTOGRAM_PRESETS)
                                .filter(([key]) => key !== 'general' && key !== 'pendiente')
                                .map(([key, preset]) => {
                                  const PresetIcon = preset.icon;
                                  return (
                                    <button
                                      key={key}
                                      type="button"
                                      className="task-pictogram-option"
                                      style={{ backgroundColor: preset.bg, borderColor: preset.border, color: preset.color }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSelectPictogram(item, key);
                                      }}
                                      aria-label={`Pictograma ${key}`}
                                    >
                                      <PresetIcon size={20} aria-hidden="true" />
                                    </button>
                                  );
                                })}
                            </div>
                            <p className="task-pictogram-picker-title">Biblioteca Mulberry</p>
                            <input
                              type="search"
                              className="task-pictogram-search"
                              placeholder="Buscar actividad (ej: dientes, cena)"
                              value={pictogramPickerQuery}
                              onChange={(e) => setPictogramPickerQuery(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              aria-label="Buscar pictograma por nombre"
                            />
                            <div className="task-pictogram-cats" role="group" aria-label="Filtrar por categoría">
                              <button
                                type="button"
                                className={`task-pictogram-cat ${pictogramPickerCategory === 'todas' ? 'is-active' : ''}`}
                                onClick={(e) => { e.stopPropagation(); setPictogramPickerCategory('todas'); }}
                                aria-pressed={pictogramPickerCategory === 'todas'}
                              >
                                Todas
                              </button>
                              {MULBERRY_CATEGORIES.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  className={`task-pictogram-cat ${pictogramPickerCategory === cat.id ? 'is-active' : ''}`}
                                  onClick={(e) => { e.stopPropagation(); setPictogramPickerCategory(cat.id); }}
                                  aria-pressed={pictogramPickerCategory === cat.id}
                                >
                                  {cat.label}
                                </button>
                              ))}
                            </div>
                            <div className="task-pictogram-mulberry-grid">
                              {searchMulberryPictogramas(pictogramPickerQuery, pictogramPickerCategory).map((picto) => (
                                <button
                                  key={picto.id}
                                  type="button"
                                  className={`task-pictogram-mulberry-option ${item.pictograma === `${MULBERRY_PREFIX}${picto.id}` ? 'is-selected' : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectPictogram(item, `${MULBERRY_PREFIX}${picto.id}`);
                                  }}
                                  aria-label={`Pictograma ${picto.label}`}
                                  title={picto.label}
                                >
                                  <img src={picto.src} alt="" />
                                </button>
                              ))}
                              {searchMulberryPictogramas(pictogramPickerQuery, pictogramPickerCategory).length === 0 && (
                                <p className="task-pictogram-empty">Sin resultados para esa búsqueda.</p>
                              )}
                            </div>
                            <p className="task-pictogram-picker-credit">Pictogramas: Mulberry Symbols (CC BY-SA 4.0)</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                  };
                  return (
                    <div className={`checklist-tasks-groups ${doneItems.length ? "" : "checklist-tasks-groups--solo"}`}>
                      {pendingItems.length > 0 && (
                        <section className="checklist-task-group">
                          <p className="checklist-group-label">Por hacer · {pendingItems.length}</p>
                          <div className="checklist-task-group-list">
                            {pendingItems.map(renderTaskCard)}
                          </div>
                        </section>
                      )}
                      {doneItems.length > 0 && (
                        <section className="checklist-task-group checklist-task-group--done">
                          <p className="checklist-group-label checklist-group-label--done">
                            <Check size={14} aria-hidden="true" /> Completados · {doneItems.length}
                          </p>
                          <div className="checklist-task-group-list">
                            {doneItems.map(renderTaskCard)}
                          </div>
                        </section>
                      )}
                    </div>
                  );
                })()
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
                  <button className="back-to-checklists-btn-mobile" onClick={closeChecklist}>
                    {selectedChecklist.returnTo ? 'Volver al acompañamiento' : 'Volver al inicio'}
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
                {editingChecklist ? "Editar checklist" : creatingChecklistForLink ? `Crear checklist para ${creatingChecklistForLink.personName}` : "Crear nuevo checklist"}
              </h2>
              <button
                onClick={() => {
                  setShowChecklistForm(false);
                  setEditingChecklist(null);
                  setCreatingChecklistForLink(null);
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
                    setCreatingChecklistForLink(null);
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
                {checklistToDelete?.vinculacionId && <> Pertenece a {checklistToDelete.ownerLabel || 'la persona vinculada'}.</>}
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
