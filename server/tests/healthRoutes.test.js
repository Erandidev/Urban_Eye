const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const db = require('../config/db');
const healthRoutes = require('../routes/healthRoutes');
const { once } = require('node:events');

test('Health Routes - Liveness and Readiness Checks', async () => {
  const originalQuery = db.query;

  const app = express();
  app.use('/api/health', healthRoutes);

  const server = app.listen(0);
  await once(server, 'listening');

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/health`;

  try {
    // Test 1: Liveness check
    const liveResponse = await fetch(`${baseUrl}/live`);
    const liveData = await liveResponse.json();

    assert.equal(liveResponse.status, 200);
    assert.equal(liveData.status, 'alive');
    assert.equal(typeof liveData.uptime, 'number');
    assert.ok(Date.parse(liveData.timestamp));

    // Test 2: Readiness check when database is available
    db.query = async () => [[]];

    const readyResponse = await fetch(baseUrl);
    const readyData = await readyResponse.json();

    assert.equal(readyResponse.status, 200);
    assert.equal(readyData.status, 'ok');
    assert.equal(readyData.db, 'connected');

    // Test 3: Readiness check when database is unavailable
    db.query = async () => {
      throw new Error('Database unavailable');
    };

    const failedResponse = await fetch(baseUrl);
    const failedData = await failedResponse.json();

    assert.equal(failedResponse.status, 503);
    assert.equal(failedData.status, 'error');
    assert.equal(failedData.db, 'disconnected');

  } finally {
    db.query = originalQuery;

    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
});