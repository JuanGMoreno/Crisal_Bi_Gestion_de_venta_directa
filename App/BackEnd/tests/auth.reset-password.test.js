import argon2 from 'argon2';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/index.js';
import { signAccessToken } from '../src/utils/jwt.js';
import { createMockRegistry } from './helpers/mock.js';

const RESET_URL = '/api/auth/admin/password';
const WEBMASTER_ID = '6430d648-05f3-4a67-8b4a-96903d68117e';
const USER_ID = 'f9150986-6791-4afd-93e3-305ff89f1ce8';
const USER_EMAIL = 'usuario@correo.test';
const OLD_PASSWORD = 'anterior123';
const NEW_PASSWORD = ' contraseña nueva ';

describe('Restablecimiento de contraseña por el webmaster', () => {
  const originalWebmasterId = process.env.WEBMASTER_USER_ID;
  let mocks;
  let webmasterStatus;
  let user;
  let updates;

  beforeEach(() => {
    process.env.WEBMASTER_USER_ID = WEBMASTER_ID;
    webmasterStatus = 'Activo';
    user = { id_usuario: USER_ID, correo: USER_EMAIL };
    updates = [];
    mocks = createMockRegistry();
    mocks.replace(User, 'findByPk', async (id) => (
      id === WEBMASTER_ID ? { id_usuario: WEBMASTER_ID, estado: webmasterStatus } : null
    ));
    mocks.replace(User, 'findOne', async ({ where }) => (where.correo === USER_EMAIL ? user : null));
    mocks.replace(User, 'update', async (values, { where }) => {
      updates.push({ values, where });
      if (where.correo !== USER_EMAIL) return [0];
      Object.assign(user, values);
      return [1];
    });
  });

  afterEach(() => {
    mocks.restoreAll();

    if (originalWebmasterId === undefined) {
      delete process.env.WEBMASTER_USER_ID;
    } else {
      process.env.WEBMASTER_USER_ID = originalWebmasterId;
    }
  });

  function resetAs(id) {
    const token = signAccessToken({ id, email: USER_EMAIL });
    return request(app).patch(RESET_URL).set('Authorization', `Bearer ${token}`);
  }

  test('rechaza solicitudes sin sesión y cuentas distintas del webmaster', async () => {
    const body = { correo: USER_EMAIL, nuevaContraseña: NEW_PASSWORD };

    await request(app).patch(RESET_URL).send(body).expect(401);
    await resetAs(USER_ID).send(body).expect(403);
    expect(updates).toHaveLength(0);
  });

  test('rechaza el acceso con la cuenta inactiva o sin webmaster configurado', async () => {
    const body = { correo: USER_EMAIL, nuevaContraseña: NEW_PASSWORD };
    webmasterStatus = 'Inactivo';
    await resetAs(WEBMASTER_ID).send(body).expect(403);

    webmasterStatus = 'Activo';
    delete process.env.WEBMASTER_USER_ID;
    await resetAs(WEBMASTER_ID).send(body).expect(403);
    expect(updates).toHaveLength(0);
  });

  test('valida los campos y devuelve 404 si la cuenta no existe', async () => {
    await resetAs(WEBMASTER_ID).send({ correo: 'inválido', nuevaContraseña: NEW_PASSWORD }).expect(400);
    await resetAs(WEBMASTER_ID).send({ correo: USER_EMAIL, nuevaContraseña: 12345678 }).expect(400);
    await resetAs(WEBMASTER_ID).send({ correo: USER_EMAIL, nuevaContraseña: 'corta' }).expect(400);
    expect(updates).toHaveLength(0);

    await resetAs(WEBMASTER_ID)
      .send({ correo: 'ausente@correo.test', nuevaContraseña: NEW_PASSWORD })
      .expect(404, { message: 'Usuario no encontrado' });
  });

  test('actualiza el hash por correo y permite iniciar sesión con la nueva contraseña', async () => {
    user.contrasena = await argon2.hash(OLD_PASSWORD);

    await resetAs(WEBMASTER_ID)
      .send({ correo: ` ${USER_EMAIL.toUpperCase()} `, nuevaContraseña: NEW_PASSWORD })
      .expect(200, { message: 'Contraseña actualizada' });

    expect(updates).toEqual([{
      values: { contrasena: expect.stringMatching(/^\$argon2id\$/) },
      where: { correo: USER_EMAIL }
    }]);

    await request(app).post('/api/auth/signin').send({ correo: USER_EMAIL, contraseña: OLD_PASSWORD }).expect(401);
    await request(app).post('/api/auth/signin').send({ correo: USER_EMAIL, contraseña: NEW_PASSWORD }).expect(200);
  });
});
