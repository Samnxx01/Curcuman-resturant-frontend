# Frontend Pixel Viajes

React + TypeScript + Vite. `npm run dev` inicia el frontend en http://localhost:5173.

## Configuración

Copia `.env.example` a `.env` si aún no existe. `BACKEND_URL` es la dirección de la API para el proxy de desarrollo. `VITE_API_BASE_URL` parametriza la URL base de las llamadas; las rutas de cada endpoint son parte del contrato con la API y no se configuran por entorno. Nunca copies claves JWT ni credenciales MongoDB al frontend.

Las pantallas se resuelven desde el catálogo `rutasseguridad` del backend. No hay paths de pantallas fijos en el código React. Los componentes disponibles son `LoginPage`, `RegisterPage` y `AccountPage`; cambiar un path en la BD cambia su URL al recargar el catálogo. Agregar un nuevo tipo de pantalla requiere implementar su componente.

Antes de abrir el frontend, configura MongoDB y ejecuta en el backend `npm run bootstrap` para crear el catálogo inicial y el administrador. Si no hay conexión o catálogo, se muestra el error con opción de reintento; no se generan rutas de respaldo.

## Flujo

Registro crea el usuario y vuelve al login. Login guarda el JWE en sessionStorage de la pestaña, verifica la cuenta al recargar y cierra la sesión local al expirar. El logout borra la sesión de la pestaña. Los formularios muestran validaciones y errores de la API. Cada llamada envía `X-Client-Component`, para que el backend registre su resultado en `apisconumo`.

## Comandos

```powershell
npm run dev
npm run build
npm run lint
```

Para producción configura la URL pública de la API o un reverse proxy para `/api`. El proxy de Vite se utiliza en desarrollo. Cerrar sesión elimina el token del navegador; el backend acepta un token ya emitido hasta su expiración.
