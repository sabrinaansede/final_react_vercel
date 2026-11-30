# AutiSi Plus: pendientes antes de habilitar pagos

La página `/autisi-plus` es informativa. No crea una suscripción, no inicia pagos y no habilita beneficios Premium. El frontend y el backend actuales no incluyen un modelo de suscripción ni una forma de verificar pagos.

## Definiciones de producto

- Confirmar qué funciones actuales quedan disponibles en Gratis y cuáles, si corresponde, se reservan para Plus.
- Definir beneficios adicionales concretos de Plus y cualquier límite de uso.
- Aprobar precios mensual y anual, moneda, impuestos, prueba gratuita y descuentos antes de publicarlos.
- Definir renovación, cancelación, reembolsos, comprobantes y textos legales aplicables.

## Integración técnica

- Elegir un proveedor de pagos y definir checkout, portal de gestión y manejo de credenciales en servidor.
- Añadir un modelo de suscripción persistente asociado al usuario, con identificadores del proveedor, plan, estado, fechas del período, renovación y cancelación.
- Crear endpoints de checkout y consulta de estado; validar las notificaciones del proveedor mediante firma, idempotencia y transiciones de estado permitidas.
- Actualizar la API de usuario para devolver el estado de suscripción verificado desde el backend.
- Proteger cada beneficio Premium en el servidor según el estado verificado. La interfaz nunca debe ser la fuente de autorización y no debe confiar en valores guardados en el cliente.
- Definir manejo de pagos fallidos, períodos de gracia, reembolsos, cancelaciones y discrepancias entre el proveedor y AutiSi.

## Estado de esta entrega

- El menú lateral de escritorio y el menú desplegable móvil incluyen el acceso a AutiSi Plus; la navbar inferior permanece sin cambios.
- La página compara Gratis y Plus, y señala como pendientes los precios y beneficios que todavía no están definidos.
- El botón de contratación queda deshabilitado hasta que exista checkout real y verificación de suscripción.
