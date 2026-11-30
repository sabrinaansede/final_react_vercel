# AUTISI DESIGN SYSTEM

## Resumen del Sistema Visual Unificado

Este documento describe el sistema de diseño base para todas las páginas internas de AutiSi.

## Archivos Modificados

1. **`frontend/src/styles/design-system.css`** (NUEVO)
   - Componentes globales reutilizables
   - Clases CSS con prefijo `autisi-` para evitar conflictos
   - Usa las variables CSS ya definidas en `index.css`

2. **`frontend/src/index.css`** (MODIFICADO)
   - Agregado import del design-system.css
   - Las variables CSS existentes ya son excelentes y se mantienen

## Variables CSS Existentes (en index.css)

El proyecto ya tiene un sistema de variables muy completo:

### Colores de Identidad
- `--color-brand: #43A1F2` (Azul principal)
- `--color-teal: #59C2BA` (Turquesa)
- `--color-coral: #EC7054` (Coral)
- `--color-violet: #961E67` (Violeta/Magenta)
- `--color-yellow: #FFC83D` (Amarillo)

### Colores Neutros
- `--color-bg: #F5F5F5` (Fondo general)
- `--color-white: #FFFFFF` (Superficies)
- `--color-ink: #444443` (Texto principal)
- `--color-text-secondary: #6B7280` (Texto secundario)
- `--color-text-light: #9CA3AF` (Texto claro)

### Paleta Pastel
- `--pastel-blue: #E0F2FE`
- `--pastel-green: #D1FAE5`
- `--pastel-coral: #FED7AA`
- `--pastel-yellow: #FEF3C7`
- `--pastel-pink: #FCE7F3`
- `--pastel-purple: #E9D5FF`
- `--pastel-gray: #F3F4F6`

### Border Radius
- `--radius-sm: 12px`
- `--radius-md: 16px`
- `--radius-lg: 20px`
- `--radius-xl: 24px`
- `--radius-2xl: 28px`

### Sombras
- `--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.04)`
- `--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.06)`
- `--shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.08)`

### Transiciones
- `--transition-fast: 0.2s ease`
- `--transition-base: 0.3s ease`
- `--transition-slow: 0.4s ease`

## Componentes Globales Creados

### 1. Contenedor Principal
```html
<div class="autisi-page">
  <div class="autisi-container">
    <!-- Contenido -->
  </div>
</div>
```

### 2. Encabezado de Página
```html
<header class="autisi-page-header">
  <p class="autisi-page-eyebrow">SECCIÓN</p>
  <h1 class="autisi-page-title">Título Principal</h1>
  <p class="autisi-page-subtitle">Descripción breve</p>
</header>
```

### 3. Encabezado de Sección
```html
<section class="autisi-section">
  <div class="autisi-section-header">
    <h2 class="autisi-section-title">Título de Sección</h2>
    <p class="autisi-section-subtitle">Descripción de sección</p>
  </div>
</section>
```

### 4. Cards
```html
<div class="autisi-card padded">
  <!-- Contenido -->
</div>
```

### 5. Botones
```html
<!-- Primario (Azul) -->
<button class="autisi-btn-primary">Acción principal</button>

<!-- Secundario (Gris) -->
<button class="autisi-btn-secondary">Acción secundaria</button>

<!-- Terciario (Texto azul) -->
<button class="autisi-btn-tertiary">Texto</button>

<!-- Compacto -->
<button class="autisi-btn-primary autisi-btn-compact">Compacto</button>
```

### 6. Buscador
```html
<div class="autisi-search">
  <SearchIcon />
  <input type="text" placeholder="Buscar..." />
  <button>Filtros</button>
</div>
```

### 7. Chips/Tags
```html
<span class="autisi-chip">Tag</span>
<span class="autisi-chip active">Activo</span>
```

### 8. Grids
```html
<div class="autisi-grid-2">
  <!-- 2 columnas -->
</div>

<div class="autisi-grid-3">
  <!-- 3 columnas -->
</div>
```

### 9. Estados
```html
<!-- Empty State -->
<div class="autisi-empty-state">
  <div class="autisi-empty-state-icon">🔍</div>
  <h3 class="autisi-empty-state-title">Sin resultados</h3>
  <p class="autisi-empty-state-text">No encontramos...</p>
</div>

<!-- Loading -->
<div class="autisi-loading">
  <div class="autisi-spinner"></div>
  <p>Cargando...</p>
</div>
```

### 10. Overlay y Drawer
```html
<!-- Overlay -->
<div class="autisi-overlay"></div>

<!-- Drawer -->
<aside class="autisi-drawer">
  <!-- Contenido -->
</aside>
```

## Cómo Aplicar el Sistema a las Páginas

### Estrategia Progresiva

**Fase 1: Reemplazar contenedores**
- Reemplazar clases de contenedor por `autisi-container`
- Reemplazar encabezados por clases `autisi-page-header`
- Reemplazar secciones por `autisi-section`

**Fase 2: Unificar cards**
- Reemplazar estilos de card por `autisi-card`
- Usar `autisi-card.padded` para padding estándar
- Eliminar duplicados de CSS específicos de cada página

**Fase 3: Unificar botones**
- Reemplazar botones por clases `autisi-btn-*`
- Mantener funcionalidad existente
- Unificar estados hover/disabled

**Fase 4: Unificar grids**
- Reemplazar grids por `autisi-grid-2` o `autisi-grid-3`
- Eliminar duplicados de grid CSS

**Fase 5: Unificar buscadores**
- Reemplazar estilos de buscador por `autisi-search`
- Mantener funcionalidad específica de cada página

## Componentes Existentes que Pueden Reutilizarse

### Desde index.css
- Variables CSS (todas)
- Sistema de sombras
- Sistema de border-radius
- Sistema de transiciones
- Navbar (`.navbar`, `.nav-link`, etc.)
- Mobile navigation

### Desde design-system.css (NUEVO)
- Todos los componentes con prefijo `autisi-`
- Clases utility para spacing
- Clases utility para texto
- Estados (empty, loading)
- Overlay y drawer

## Cómo Evitar Duplicación de CSS

### Regla 1: Usar componentes globales primero
Antes de crear CSS específico para una página, verificar si existe un componente global que se adapte.

### Regla 2: Extender, no reemplazar
Si un componente global no se adapta perfectamente:
- Usar el componente base
- Agregar clases específicas solo para lo necesario
- Ejemplo: `<div class="autisi-card mi-card-especial">`

### Regla 3: Prefijo específico por página
Si es necesario CSS específico:
- Usar prefijo de la página para evitar conflictos
- Ejemplo: `.profesionales-specific-style` en lugar de `.card`

### Regla 4: Consolidar estilos similares
Si múltiples páginas tienen estilos similares:
- Moverlos al design-system.css
- Parametrizar con CSS variables cuando sea posible

## Aplicación por Página

### Prioridad Sugerida

1. **Profesionales** (Ya tiene algunas mejoras)
   - Reemplazar contenedor por `autisi-container`
   - Reemplazar encabezado por `autisi-page-header`
   - Reemplazar cards por `autisi-card`
   - Reemplazar buscador por `autisi-search`

2. **Información**
   - Aplicar contenedor unificado
   - Aplicar encabezado unificado
   - Revisar cards de categorías

3. **Técnicas**
   - Aplicar contenedor unificado
   - Aplicar encabezado unificado
   - Revisar grid de técnicas

4. **Comunidad**
   - Aplicar contenedor unificado
   - Aplicar encabezado unificado
   - Revisar cards de posts

5. **Checklist**
   - Aplicar contenedor unificado
   - Aplicar encabezado unificado
   - Revisar items de checklist

6. **Mapa**
   - Aplicar contenedor unificado
   - Aplicar encabezado unificado

## Beneficios del Sistema Unificado

1. **Consistencia visual**: Todas las páginas se sienten parte de la misma app
2. **Mantenimiento**: Cambios en un lugar afectan a todas las páginas
3. **Desarrollo más rápido**: Menos CSS duplicado que escribir
4. **Responsive consistente**: Todos los componentes tienen el mismo comportamiento responsive
5. **Escalabilidad**: Fácil agregar nuevas páginas reutilizando componentes

## Próximos Pasos

1. Revisar cada página actual
2. Identificar qué puede reemplazarse por componentes globales
3. Aplicar cambios página por página
4. Eliminar CSS duplicado después de la migración
5. Documentar cualquier excepción necesaria

## Notas Importantes

- **NO eliminar funcionalidad**: Solo cambiar presentación visual
- **NO romper responsive**: Verificar en desktop, tablet y mobile
- **Mantener colores de identidad**: Cada sección puede usar sus colores pastel
- **PreservarNavbar**: No modificar el navbar existente
- **Iconografía**: Mantener Lucide React como sistema principal
