# API Lugares Seguros - Personas autistas y su familia

## Configuración segura

El servidor requiere `JWT_SECRET` para iniciar. Debe contener al menos 24 bytes aleatorios; no uses una contraseña, un valor de ejemplo ni el mismo secreto de un repositorio público. Podés generar uno localmente con:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Copiá el resultado a `JWT_SECRET` en el `.env` local y configuralo como variable secreta en producción. No lo publiques, no lo agregues al repositorio y no lo escribas en logs. Si el valor actual de producción ya cumple estos requisitos, mantenerlo conserva las sesiones vigentes; cambiarlo invalida los JWT existentes.

`backend/.env.example` documenta las variables requeridas sin incluir secretos reales.

Los límites de intentos de autenticación usan la IP de Express y memoria del proceso. Si el despliegue usa un proxy inverso, configurá `TRUST_PROXY_HOPS` con la cantidad exacta de proxies confiables para que Express identifique la IP real sin confiar en encabezados de cliente arbitrarios. Si el backend se ejecuta en varias instancias, se debe configurar un almacén compartido de rate limiting para aplicar los límites en todo el servicio.

Nombre y Apellido
o Nombre de la materia
o Nombre del docente
o Comisión


``` bash
    npm init
```

instalamos express
```bash
npm install express dotenv
```
/project-root
├── /models
│   ├── usuario.model.js
│   ├── lugar.model.js
│   └── reseña.model.js
├── /controllers
│   ├── usuario.controller.js
│   ├── lugar.controller.js
│   └── reseña.controller.js
├── /routes
│   ├── usuario.routes.js
│   ├── lugar.routes.js
│   └── reseña.routes.js
├── /config
│   └── db.js       (conexión a MongoDB)
├── package.json
└── server.js 
