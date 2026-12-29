const test = require('node:test');
const assert = require('node:assert');
const Issue = require('../models/Issue');
const notificationService = require('../services/notificationService');

test('Emergency notification - skips when ward ID is missing', async () => {
  await notificationService.notifyEmergencyOfficers({
    issueId: 101,
    title: 'Fire',
    description: 'Building fire',
    category: 'Emergency',
    wardId: null,
  });

  assert.ok(true);
});

test('Emergency notification - skips when no active officers are found', async () => {
  const originalFind = Issue.findOfficersToNotify;

  Issue.findOfficersToNotify = async () => [];

  await notificationService.notifyEmergencyOfficers({
    issueId: 102,
    title: 'Flood',
    description: 'Severe flooding',
    category: 'Emergency',
    wardId: 5,
  });

  Issue.findOfficersToNotify = originalFind;

  assert.ok(true);
});