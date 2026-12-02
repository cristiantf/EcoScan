// Pruebas de la API con el runner integrado de Node: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBaseDatos } from '../src/db.js';
import { crearApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  const app = crearApp({ db: await abrirBaseDatos({ url: ':memory:' }), secreto: 'secreto-de-prueba' });
  await new Promise((ok) => { servidor = app.listen(0, ok); });
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});
after(() => servidor.close());

async function api(ruta, { metodo = 'GET', cuerpo, token } = {}) {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  return { estado: res.status, datos: res.status === 204 ? null : await res.json() };
}

const registrar = (email, nombre = 'Ana') =>
  api('/auth/registro', { metodo: 'POST', cuerpo: { nombre, email, password: 'secreta123' } });

test('registro, login y /yo', async () => {
  const r = await registrar('ana@test.com');
  assert.equal(r.estado, 201);
  assert.ok(r.datos.token);
  assert.equal(r.datos.usuario.email, 'ana@test.com');
  assert.equal(r.datos.usuario.password_hash, undefined, 'nunca devuelve el hash');

  assert.equal((await registrar('ANA@test.com')).estado, 409, 'correo duplicado sin importar mayúsculas');

  const mal = await api('/auth/login', { metodo: 'POST', cuerpo: { email: 'ana@test.com', password: 'otra' } });
  assert.equal(mal.estado, 401);

  const ok = await api('/auth/login', { metodo: 'POST', cuerpo: { email: 'ana@test.com', password: 'secreta123' } });
  assert.equal(ok.estado, 200);
  const yo = await api('/auth/yo', { token: ok.datos.token });
  assert.equal(yo.datos.usuario.nombre, 'Ana');
});

test('validaciones de registro', async () => {
  const r = await api('/auth/registro', { metodo: 'POST', cuerpo: { nombre: 'B', email: 'x', password: '1' } });
  assert.equal(r.estado, 400);
  assert.match(r.datos.error, /nombre/);
});

test('registros: requieren sesión, el servidor calcula los puntos y son privados', async () => {
  assert.equal((await api('/registros')).estado, 401);
  assert.equal((await api('/registros', { token: 'falso' })).estado, 401);

  const { datos: { token } } = await registrar('luis@test.com', 'Luis');
  const nuevo = await api('/registros', {
    metodo: 'POST', token,
    cuerpo: { tipoId: 'vidrio', puntos: 9999, fotoUri: 'file:///foto.jpg', iaTipoId: 'vidrio', iaConfianza: 0.8 },
  });
  assert.equal(nuevo.estado, 201);
  assert.equal(nuevo.datos.registro.puntos, 12, 'ignora los puntos enviados por el cliente');
  assert.equal(nuevo.datos.registro.iaConfianza, 0.8);

  assert.equal((await api('/registros', { metodo: 'POST', token, cuerpo: { tipoId: 'uranio' } })).estado, 400);

  const lista = await api('/registros', { token });
  assert.equal(lista.datos.registros.length, 1);

  const { datos: otro } = await registrar('eva@test.com', 'Eva');
  assert.equal((await api('/registros', { token: otro.token })).datos.registros.length, 0, 'no ve registros ajenos');

  assert.equal((await api('/registros', { metodo: 'DELETE', token })).estado, 204);
  assert.equal((await api('/registros', { token })).datos.registros.length, 0);
});

test('puntos compartidos: ver sin sesión, crear con sesión, borrar solo el creador', async () => {
  const iniciales = await api('/puntos');
  assert.equal(iniciales.estado, 200);
  assert.equal(iniciales.datos.puntos.length, 3, 'carga los 3 puntos de ejemplo');

  const sinSesion = await api('/puntos', { metodo: 'POST', cuerpo: { nombre: 'X', lat: 0, lng: 0 } });
  assert.equal(sinSesion.estado, 401);

  const { datos: a } = await registrar('dueno@test.com', 'Dueño');
  const { datos: b } = await registrar('otro@test.com', 'Otro');

  assert.equal((await api('/puntos', { metodo: 'POST', token: a.token, cuerpo: { nombre: 'Mal', lat: 200, lng: 0 } })).estado, 400);

  const creado = await api('/puntos', {
    metodo: 'POST', token: a.token,
    cuerpo: { nombre: 'Tienda Don Pepe', acepta: 'Pilas', lat: 0.96, lng: -79.65 },
  });
  assert.equal(creado.estado, 201);
  assert.equal(creado.datos.punto.creadorNombre, 'Dueño');

  const todos = await api('/puntos', { token: b.token });
  assert.equal(todos.datos.puntos.length, 4, 'el otro usuario también lo ve');

  const id = creado.datos.punto.id;
  assert.equal((await api(`/puntos/${id}`, { metodo: 'DELETE', token: b.token })).estado, 403);
  assert.equal((await api(`/puntos/1`, { metodo: 'DELETE', token: a.token })).estado, 403, 'los iniciales no se borran');
  assert.equal((await api(`/puntos/${id}`, { metodo: 'DELETE', token: a.token })).estado, 204);
  assert.equal((await api(`/puntos/${id}`, { metodo: 'DELETE', token: a.token })).estado, 404);
});

test('JSON roto y rutas inexistentes', async () => {
  const res = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{mal' });
  assert.equal(res.status, 400);
  assert.equal((await api('/no-existe')).estado, 404);
});
