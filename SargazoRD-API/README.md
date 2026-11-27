# SargazoRD API

API REST para la plataforma SargazoRD, que permite reportar y gestionar la acumulacion de sargazo en las playas de la Region Yuma, Republica Dominicana (La Romana, Bayahibe y Punta Cana).

**Equipo:** 
Michael Angelo Herrera Made,
 Melvin Fausto Montero Paniagua, 
 Esbenni Johan Frias Morel, 
 Jhansel Valdez 
 y Joel Villegas Medina.

## Tecnologias

- Node.js
- Express
- Datos almacenados en memoria (se reinician al apagar el servidor)

## Instalacion y ejecucion

```bash
npm install
node server.js
```

El servidor corre en `http://localhost:3000`.

## Recursos

| Recurso | Descripcion |
|---|---|
| playas | Playas de la Region Yuma |
| incidencias | Reportes de sargazo en una playa |
| acciones | Intervenciones de limpieza sobre una incidencia |

## Tabla de endpoints

| Metodo | Ruta | Descripcion | Codigos |
|---|---|---|---|
| GET | /api/playas | Listar playas | 200 |
| GET | /api/playas/:id | Ver una playa | 200, 404 |
| POST | /api/playas | Crear playa | 201, 400 |
| GET | /api/incidencias | Listar incidencias (filtro opcional `?severidad=`) | 200 |
| GET | /api/incidencias/:id | Ver una incidencia | 200, 404 |
| POST | /api/incidencias | Reportar sargazo | 201, 400 |
| PATCH | /api/incidencias/:id | Cambiar severidad o estado | 200, 400, 404 |
| DELETE | /api/incidencias/:id | Eliminar incidencia | 204, 404 |
| GET | /api/acciones | Listar historial de acciones | 200 |
| POST | /api/acciones | Registrar una accion | 201, 400 |

## Valores permitidos

- **severidad:** `bajo`, `moderado`, `critico`
- **cantidadEstimada:** `baja`, `media`, `alta`
- **estado:** `pendiente`, `en_proceso`, `resuelta`

## Ejemplos

### POST /api/incidencias

Solicitud:
```json
{
  "playaId": 1,
  "severidad": "moderado",
  "cantidadEstimada": "media",
  "descripcion": "Sargazo en el muelle"
}
```

Respuesta (201 Created):
```json
{
  "id": 3,
  "playaId": 1,
  "severidad": "moderado",
  "cantidadEstimada": "media",
  "descripcion": "Sargazo en el muelle",
  "estado": "pendiente",
  "fecha": "2026-11-02"
}
```

### PATCH /api/incidencias/1

Solicitud:
```json
{ "estado": "en_proceso" }
```

Respuesta (200 OK): la incidencia con el estado actualizado.

### POST /api/acciones

Solicitud:
```json
{
  "incidenciaId": 1,
  "equipo": "Equipo Norte",
  "descripcion": "Limpieza con maquinaria"
}
```

Respuesta (201 Created): la accion creada con su `id` y `fecha`.

## Manejo de errores

Todos los errores devuelven JSON con el campo `error`.

| Codigo | Cuando ocurre | Ejemplo |
|---|---|---|
| 400 | Datos invalidos o faltantes | `{"error": "El campo \"severidad\" debe ser uno de: bajo, moderado, critico"}` |
| 404 | Recurso o ruta no existe | `{"error": "Incidencia no encontrada"}` |
| 500 | Error interno del servidor | `{"error": "Error interno del servidor"}` |

## Pruebas

Todos los endpoints fueron probados con Thunder Client. Las evidencias estan en el PDF de entrega.