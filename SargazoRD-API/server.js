const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(cors());          // permite que la app React (puerto 5173) consulte esta API
app.use(express.json());

// Si llega un POST/PATCH sin body, lo dejamos como objeto vacio para que
// la validacion responda 400 (y no un error 500)
app.use((req, res, next) => {
  if (['POST', 'PATCH', 'PUT'].includes(req.method) && !req.body) {
    req.body = {};
  }
  next();
});

app.get('/', (req, res) => {
  res.json({
    mensaje: 'API SargazoRD funcionando',
    endpoints: ['/api/playas', '/api/incidencias', '/api/acciones']
  });
});


const playas = [
  { id: 1, nombre: 'Playa Bayahibe', municipio: 'La Romana', zona: 'Bayahibe',
    latitud: 18.3706, longitud: -68.8400 },
  { id: 2, nombre: 'Playa Bavaro', municipio: 'Punta Cana', zona: 'Punta Cana',
    latitud: 18.6786, longitud: -68.4189 },
  { id: 3, nombre: 'Playa Minitas', municipio: 'La Romana', zona: 'La Romana',
    latitud: 18.4097, longitud: -68.9147 }
];

const incidencias = [
  { id: 1, playaId: 1, severidad: 'critico', cantidadEstimada: 'alta',
    descripcion: 'Orilla cubierta por completo', estado: 'pendiente',
    fecha: '2026-11-01' },
  { id: 2, playaId: 2, severidad: 'bajo', cantidadEstimada: 'baja',
    descripcion: 'Algunas manchas en la orilla', estado: 'pendiente',
    fecha: '2026-11-02' }
];

const acciones = [
  { id: 1, incidenciaId: 1, equipo: 'Equipo de limpieza La Romana',
    descripcion: 'Retiro de sargazo con rastrillos', fecha: '2026-11-02' }
];

let siguientePlayaId = 4;
let siguienteIncidenciaId = 3;
let siguienteAccionId = 2;

const ARCHIVO_DATOS = path.join(__dirname, 'datos.json');

// Esta función permite guardar en datos.json las tres colecciones y los contadores de id
function guardarDatos() {
  const contenido = {
    playas, incidencias, acciones,
    siguientePlayaId, siguienteIncidenciaId, siguienteAccionId
  };
  fs.writeFileSync(ARCHIVO_DATOS, JSON.stringify(contenido, null, 2));
}

// Al arrancar: carga datos.json si existe; si no, lo crea con los datos iniciales
function cargarDatos() {
  if (!fs.existsSync(ARCHIVO_DATOS)) return guardarDatos();
  const guardado = JSON.parse(fs.readFileSync(ARCHIVO_DATOS, 'utf8'));
  playas.splice(0, playas.length, ...guardado.playas);
  incidencias.splice(0, incidencias.length, ...guardado.incidencias);
  acciones.splice(0, acciones.length, ...guardado.acciones);
  siguientePlayaId = guardado.siguientePlayaId;
  siguienteIncidenciaId = guardado.siguienteIncidenciaId;
  siguienteAccionId = guardado.siguienteAccionId;
}

cargarDatos();

const SEVERIDADES = ['bajo', 'moderado', 'critico'];
const ESTADOS = ['pendiente', 'en_proceso', 'resuelta'];
const CANTIDADES = ['baja', 'media', 'alta'];


function textoValido(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function validarPlaya(datos) {
  if (!textoValido(datos.nombre)) {
    return 'El campo "nombre" es obligatorio y debe ser texto';
  }
  if (!textoValido(datos.municipio)) {
    return 'El campo "municipio" es obligatorio y debe ser texto';
  }
  if (!textoValido(datos.zona)) {
    return 'El campo "zona" es obligatorio y debe ser texto';
  }
  if (typeof datos.latitud !== 'number' || datos.latitud < -90 || datos.latitud > 90) {
    return 'El campo "latitud" es obligatorio y debe ser un numero entre -90 y 90';
  }
  if (typeof datos.longitud !== 'number' || datos.longitud < -180 || datos.longitud > 180) {
    return 'El campo "longitud" es obligatorio y debe ser un numero entre -180 y 180';
  }
  return null;
}

function validarIncidencia(datos) {
  if (!Number.isInteger(datos.playaId) || !playas.some(p => p.id === datos.playaId)) {
    return 'El campo "playaId" es obligatorio y debe ser el id de una playa existente';
  }
  if (!SEVERIDADES.includes(datos.severidad)) {
    return `El campo "severidad" debe ser uno de: ${SEVERIDADES.join(', ')}`;
  }
  if (!CANTIDADES.includes(datos.cantidadEstimada)) {
    return `El campo "cantidadEstimada" debe ser uno de: ${CANTIDADES.join(', ')}`;
  }
  if (!textoValido(datos.descripcion) || datos.descripcion.trim().length < 5) {
    return 'El campo "descripcion" es obligatorio (minimo 5 caracteres)';
  }
  return null;
}

function validarAccion(datos) {
  if (!Number.isInteger(datos.incidenciaId) || !incidencias.some(i => i.id === datos.incidenciaId)) {
    return 'El campo "incidenciaId" es obligatorio y debe ser el id de una incidencia existente';
  }
  if (!textoValido(datos.equipo)) {
    return 'El campo "equipo" es obligatorio';
  }
  if (!textoValido(datos.descripcion) || datos.descripcion.trim().length < 5) {
    return 'El campo "descripcion" es obligatorio (minimo 5 caracteres)';
  }
  return null;
}


app.get('/api/playas', (req, res) => {
  res.status(200).json(playas);
});

app.get('/api/playas/:id', (req, res) => {
  const playa = playas.find(p => p.id === Number(req.params.id));
  if (!playa) {
    return res.status(404).json({ error: 'Playa no encontrada' });
  }
  res.status(200).json(playa);
});

app.post('/api/playas', (req, res) => {
  const error = validarPlaya(req.body);
  if (error) return res.status(400).json({ error });

  const nueva = {
    id: siguientePlayaId++,
    nombre: req.body.nombre.trim(),
    municipio: req.body.municipio.trim(),
    zona: req.body.zona.trim(),
    latitud: req.body.latitud,
    longitud: req.body.longitud
  };
  playas.push(nueva);
  guardarDatos();
  res.status(201).json(nueva);
});


app.get('/api/incidencias', (req, res) => {
  let resultado = incidencias;
  if (req.query.severidad) {
    resultado = resultado.filter(i => i.severidad === req.query.severidad);
  }
  res.status(200).json(resultado);
});

app.get('/api/incidencias/:id', (req, res) => {
  const incidencia = incidencias.find(i => i.id === Number(req.params.id));
  if (!incidencia) {
    return res.status(404).json({ error: 'Incidencia no encontrada' });
  }
  res.status(200).json(incidencia);
});

app.post('/api/incidencias', (req, res) => {
  const error = validarIncidencia(req.body);
  if (error) return res.status(400).json({ error });

  const nueva = {
    id: siguienteIncidenciaId++,
    playaId: req.body.playaId,
    severidad: req.body.severidad,
    cantidadEstimada: req.body.cantidadEstimada,
    descripcion: req.body.descripcion.trim(),
    estado: 'pendiente',
    fecha: new Date().toISOString().slice(0, 10)
  };
  incidencias.push(nueva);
  guardarDatos();
  res.status(201).json(nueva);
});

app.patch('/api/incidencias/:id', (req, res) => {
  const incidencia = incidencias.find(i => i.id === Number(req.params.id));
  if (!incidencia) {
    return res.status(404).json({ error: 'Incidencia no encontrada' });
  }

  const { severidad, estado } = req.body;
  if (severidad === undefined && estado === undefined) {
    return res.status(400).json({ error: 'Envia al menos "severidad" o "estado"' });
  }
  if (severidad !== undefined && !SEVERIDADES.includes(severidad)) {
    return res.status(400).json({ error: `"severidad" debe ser uno de: ${SEVERIDADES.join(', ')}` });
  }
  if (estado !== undefined && !ESTADOS.includes(estado)) {
    return res.status(400).json({ error: `"estado" debe ser uno de: ${ESTADOS.join(', ')}` });
  }

  if (severidad !== undefined) incidencia.severidad = severidad;
  if (estado !== undefined) incidencia.estado = estado;
  guardarDatos();
  res.status(200).json(incidencia);
});

app.delete('/api/incidencias/:id', (req, res) => {
  const indice = incidencias.findIndex(i => i.id === Number(req.params.id));
  if (indice === -1) {
    return res.status(404).json({ error: 'Incidencia no encontrada' });
  }
  incidencias.splice(indice, 1);
  guardarDatos();
  res.status(204).send();
});


app.get('/api/acciones', (req, res) => {
  res.status(200).json(acciones);
});

app.post('/api/acciones', (req, res) => {
  const error = validarAccion(req.body);
  if (error) return res.status(400).json({ error });

  const nueva = {
    id: siguienteAccionId++,
    incidenciaId: req.body.incidenciaId,
    equipo: req.body.equipo.trim(),
    descripcion: req.body.descripcion.trim(),
    fecha: new Date().toISOString().slice(0, 10)
  };
  acciones.push(nueva);
  guardarDatos();
  res.status(201).json(nueva);
});

app.use((req, res) => {
  res.status(404).json({ error: `La ruta ${req.method} ${req.originalUrl} no existe` });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El JSON enviado es invalido' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en puerto ${PORT}`));