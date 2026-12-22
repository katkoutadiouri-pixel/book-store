import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import Book from '../models/Livre.js';

process.env.JWT_SECRET = 'cle-uniquement-pour-les-tests-automatiques-123456789';
let server;
let base;
before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));

async function request(path, method, body, token) {
    return fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
}

test('Toutes les écritures du catalogue exigent un token', async () => {
    for (const [path, method] of [
        ['/api/books', 'POST'], ['/api/books/invalid', 'PUT'],
        ['/api/books/invalid', 'DELETE'], ['/api/categories', 'POST']
    ]) {
        assert.equal((await request(path, method, {})).status, 401);
    }
});

test('JWT expiré, fausse signature et algorithme différent refusés', async () => {
    const tokens = [
        jwt.sign({}, process.env.JWT_SECRET, { expiresIn: -1 }),
        jwt.sign({}, 'autre-cle'),
        jwt.sign({}, process.env.JWT_SECRET, { algorithm: 'HS384' }),
        'token.invalide'
    ];
    for (const token of tokens) {
        assert.equal((await request('/api/categories', 'POST', { name: 'Test' }, token)).status, 401);
    }
});

test('JWT valide : la requête atteint le contrôleur', async () => {
    const token = jwt.sign({}, process.env.JWT_SECRET, { expiresIn: '1h' });
    const response = await request('/api/categories', 'POST', {}, token);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).message, 'Nom de catégorie requis');
});

test('Entrées invalides de signup et signin refusées', async () => {
    assert.equal((await request('/api/auth/signup', 'POST', { name: 'Test', email: 'incorrect', password: '123' })).status, 400);
    assert.equal((await request('/api/auth/signin', 'POST', { email: { $ne: null }, password: 'test' })).status, 400);
});

test('Un nouveau livre exige une catégorie et un prix positif ou nul', () => {
    const book = new Book({ title: 'Test', author: 'Auteur', price: -1 });
    const error = book.validateSync();
    assert.ok(error.errors.category);
    assert.ok(error.errors.price);
});
