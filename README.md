# Foco 📱

Aplicación móvil de productividad personal desarrollada con React Native, Node.js y MongoDB.

---

## ¿Qué es Foco?

Foco es una app que te ayuda a organizar tu día agrupando tareas por proyectos personalizados. Abre la app y ve de un vistazo qué tienes pendiente para hoy, sin complicaciones.

---

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | React Native + Expo |
| Backend | Node.js + Express |
| Base de datos | MongoDB Atlas |
| Autenticación | JWT + bcryptjs |
| Despliegue backend | Render |
| Compilación APK | EAS Build (Expo) |

---

## Estructura del proyecto

```
foco/
├── foco-backend/          # Servidor Node.js
│   ├── src/
│   │   ├── config/        # Conexión a MongoDB
│   │   ├── controllers/   # Lógica de negocio
│   │   ├── middleware/    # Verificación JWT
│   │   ├── models/        # Esquemas Mongoose
│   │   └── routes/        # Endpoints de la API
│   └── package.json
│
└── foco-frontend/         # App React Native
    ├── src/
    │   ├── components/    # Componentes reutilizables
    │   ├── config/        # Temas y contexto de color
    │   ├── context/       # AuthContext
    │   ├── models/        # Interfaces de datos
    │   ├── navigation/    # React Navigation
    │   ├── services/      # Cliente HTTP (Axios)
    │   ├── viewmodels/    # Lógica y llamadas a la API
    │   └── views/         # Pantallas de la app
    └── package.json
```

---

## Instalación y desarrollo local

### Backend

```bash
cd foco-backend
npm install
cp .env.example .env
# Edita .env con tu MONGO_URI y JWT_SECRET
npm run dev
```

### Frontend

```bash
cd foco-frontend
npm install
npx expo start
```

Escanea el QR con Expo Go en tu móvil o pulsa `w` para abrir en el navegador.

---

## Variables de entorno del backend

Crea un archivo `.env` en `foco-backend/` con:

```
PORT=3000
MONGO_URI=mongodb+srv://<usuario>:<password>@cluster.mongodb.net/foco
JWT_SECRET=tu_clave_secreta
JWT_EXPIRES_IN=7d
```

---

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/auth/register | Registro de usuario |
| POST | /api/auth/login | Login, devuelve JWT |
| GET | /api/projects | Listar proyectos |
| POST | /api/projects | Crear proyecto |
| PUT | /api/projects/:id | Editar proyecto |
| DELETE | /api/projects/:id | Eliminar proyecto |
| GET | /api/tasks | Todas las tareas |
| GET | /api/tasks/today | Tareas de hoy |
| GET | /api/tasks/project/:id | Tareas de un proyecto |
| POST | /api/tasks | Crear tarea |
| PUT | /api/tasks/:id | Editar tarea |
| PUT | /api/tasks/:id/toggle | Marcar completada |
| DELETE | /api/tasks/:id | Eliminar tarea |

Todos los endpoints excepto `/auth` requieren el header `Authorization: Bearer <token>`.

---

## Pantallas

- **Login / Registro** — Autenticación con JWT
- **Hoy** — Tareas con fecha límite de hoy
- **Proyectos** — Lista de proyectos con colores personalizados
- **Detalle de proyecto** — Tareas de un proyecto concreto
- **Nueva tarea** — Formulario con título, descripción, fecha, prioridad y proyecto
- **Perfil** — Datos del usuario, modo oscuro y cerrar sesión

---

## Patrón de diseño

El frontend sigue el patrón **MVVM**:

- **Model** → `src/models/` — Interfaces de datos
- **ViewModel** → `src/viewmodels/` — Lógica y llamadas a la API
- **View** → `src/views/` — Pantallas de la app

---

## Autor

David — 2º DAM Dual  
Módulo: DWEC | Profesor: Carlos Basulto Pardo
