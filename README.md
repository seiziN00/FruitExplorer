# FruitExplorer

API REST para explorar información de frutas, sus regiones de cultivo, valores nutricionales y registro de consultas de usuarios.

## 📋 Descripción

FruitExplorer es un backend desarrollado con Node.js, Express y MySQL que permite consultar un catálogo de frutas con información detallada (sabor, aroma, forma, cáscara, interior, macronutrientes, micronutrientes e imágenes) y registrar consultas realizadas por usuarios (escaneos TFLite, búsquedas manuales, uso de TTS, zona geográfica).

## 🏗️ Estructura del Proyecto

```
FruitExplorer/
├── backend/
│   ├── database.sql          # Esquema de base de datos y datos semilla
│   ├── package.json          # Dependencias y scripts
│   └── src/
│       ├── server.js         # Punto de entrada (Express + CORS + JSON)
│       ├── config/
│       │   └── database.js   # Pool de conexiones MySQL2 (promesas)
│       ├── routes/
│       │   ├── fruitRoutes.js   # GET /api/fruits, GET /api/fruits/:id
│       │   └── logRoutes.js     # POST /api/logs
│       └── controllers/      # (No usados actualmente, ver notas)
│           ├── fruitController.js
│           └── logController.js
```

## 🗄️ Modelo de Datos (MySQL)

| Tabla | Descripción |
|-------|-------------|
| `regiones` | Regiones geográficas (Selva, Costa, Sierra) |
| `frutas` | Catálogo base de frutas (macronutrientes por 100g) |
| `fruta_regiones` | Relación muchos-a-muchos fruta ↔ región |
| `micronutrientes` | Vitaminas y minerales (tipo: `vitamina` / `mineral`) |
| `fruta_micronutrientes` | Contenido de micronutrientes por fruta (`cantidad` varchar, ej: `30 mg`) |
| `fruta_imagenes` | Galería de imágenes por fruta (`tipo_vista`: `entera`, `cortada`, `racimo`) |
| `query_logs` | Registro de consultas de usuario (método detección, TTS, zona, timestamp) |

> **Nota:** La relación fruta–región es **muchos a muchos** mediante `fruta_regiones`. La tabla `frutas` **no** tiene columna `region_id`.

### Datos semilla incluidos
- 3 regiones: Selva, Costa, Sierra
- 1 fruta: Maracuyá (Passiflora edulis) con macronutrientes, 3 micronutrientes, 2 imágenes y asociación a Selva + Costa

## 🚀 Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/fruits` | Listar todas las frutas con su región |
| `GET` | `/api/fruits/:id` | Obtener una fruta por ID |
| `POST` | `/api/logs` | Registrar consulta de usuario |

### Ejemplo `POST /api/logs`
```json
{
  "fruit_id": 1,
  "metodo_deteccion": "tflite_scan",
  "tts_usado": true,
  "ubicacion_zona": "Lima, Perú"
}
```

Respuesta exitosa (201):
```json
{
  "message": "Consulta registrada exitosamente",
  "logId": 42
}
```

## ⚙️ Instalación y Ejecución

### Requisitos
- Node.js ≥ 18
- MySQL ≥ 8.0

### Pasos
```bash
cd backend

# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno (.env)
cp .env.example .env  # si existe, sino crear manualmente
# Editar .env con tus credenciales MySQL

# 3. Crear base de datos y tablas
mysql -u root -p < database.sql

# 4. Iniciar servidor
npm start        # requiere script "start" en package.json
# o directamente:
node src/server.js
```

Servidor por defecto en `http://localhost:3000`.

### Variables de entorno (`.env`)
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=fruit_explorer
DB_PORT=3306
PORT=3000
```

## 📦 Dependencias Principales
| Paquete | Versión | Uso |
|---------|---------|-----|
| `express` | ^5.3.0 | Framework web |
| `mysql2` | ^3.24.6 | Cliente MySQL (promesas, pool) |
| `cors` | ^2.8.6 | CORS middleware |
| `dotenv` | ^18.0.10 | Carga de variables de entorno |

## ⚠️ Inconsistencias Conocidas (Pendientes de Corrección)

1. **`fruitRoutes.js`** consulta `f.region_id` que **no existe** en la tabla `frutas`. La relación es many-to-many vía `fruta_regiones`.
2. **`fruitController.js`** y **`logController.js`** usan nombres de tabla/columna en inglés (`fruits`, `regions`, `detection_method`, `used_tts`, `location_zone`) que no coinciden con el SQL.
3. Los controladores **no se importan** en `server.js`; las rutas contienen la lógica inline (código duplicado/muerto).
4. `logRoutes.js` (usado) y `logController.js` (no usado) difieren en nombres de campo del body (`metodo_deteccion` vs `detection_method`, etc.).

Ver reporte completo en la conversación de revisión de código.

## 📄 Licencia
ISC — Luis Felipe Tello Arteaga