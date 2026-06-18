# SmartLogix Frontend

Dashboard de React para SmartLogix SaaS. Permite interactuar en vivo con los 6 microservicios del backend: inventario, envíos, pedidos, notificaciones, usuarios e integraciones.

## Tecnologías

- React
- Zustand (manejo de estado, actúa como Observer en el frontend)
- Bootstrap 5
- Nginx (para servir el build en producción dentro de Docker)

## Funcionalidades por pestaña

| Pestaña | Microservicio | Acción |
|---|---|---|
| MS-Inventario | ms-inventario (8080) | Descuenta stock en vivo y muestra alertas Observer |
| MS-Envíos | ms-envios (8081) | Calcula costo de envío según estrategia (estándar/express) |
| MS-Pedidos | ms-pedidos (8082) | Procesa un pedido completo (Facade + RestTemplate hacia ms-inventario) |
| MS-Notificaciones | ms-notificaciones (8083) | Publica un evento Observer manualmente |
| MS-Usuarios | ms-usuarios (8084) | Crea usuarios Pyme o Admin (Factory Method) |
| MS-Integraciones | ms-integraciones (8085) | Sincroniza stock con MercadoLibre y/o Shopify (Adapter) |

## Instalación y ejecución local

### Requisitos
- Node.js 18+
- npm

### Pasos

```bash
npm install
npm start
```

La aplicación queda disponible en `http://localhost:3000`.

> Nota: para que las pestañas funcionen correctamente, los 6 microservicios backend deben estar corriendo (ver `docker-compose.yml` en el repositorio [smartlogix-principal](https://github.com/osva-fuentes/smartlogix-principal)).

## Ejecución con Docker

Este proyecto incluye un `Dockerfile` multi-stage que compila el build de React y lo sirve con Nginx, además de un `nginx.conf` que actúa como proxy interno hacia cada microservicio.

```bash
docker build -t smartlogix-frontend .
docker run -p 3000:80 smartlogix-frontend
```

Dentro de Docker Compose, Nginx redirige automáticamente las rutas `/api/*` hacia el microservicio correspondiente usando los nombres de servicio de la red interna (`ms-inventario`, `ms-envios`, etc).

## Scripts disponibles

| Script | Descripción |
|---|---|
| `npm start` | Corre la app en modo desarrollo |
| `npm run build` | Genera el build de producción |
| `npm test` | Corre las pruebas (si existen) |

## Estructura del proyecto

```
frontend/
├── public/
├── src/
│   ├── App.js        Componente principal con las 6 pestañas
│   ├── store.js       Estado global con Zustand (Observer)
│   └── index.js
├── nginx.conf          Proxy interno para producción
├── Dockerfile
└── package.json
```
