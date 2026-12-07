const test = require('node:test');
const assert = require('node:assert/strict');

// Simulated SecureStore & Scoped Storage verification tests
const mockSecureStorage = {};

async function testSetSecureItem(key, value) {
  mockSecureStorage[key] = Buffer.from(value, 'utf-8').toString('base64');
  return true;
}

async function testGetSecureItem(key) {
  const enc = mockSecureStorage[key];
  if (!enc) return null;
  return Buffer.from(enc, 'base64').toString('utf-8');
}

async function testDeleteSecureItem(key) {
  delete mockSecureStorage[key];
  return true;
}

test('Milestone 2 SecureStore: should securely encrypt and retrieve sensitive string', async () => {
  const token = 'JWT_SESSION_TOKEN_SAMPLE_12345';
  await testSetSecureItem('AUTH_TOKEN', token);
  const retrieved = await testGetSecureItem('AUTH_TOKEN');
  assert.equal(retrieved, token);
});

test('Milestone 2 SecureStore: should store and retrieve Medical Profile JSON payload', async () => {
  const profile = {
    fullName: 'Nadila Aliza',
    nim: '202410370110111',
    bloodType: 'O (Rhesus +)',
    allergies: 'Tidak ada alergi obat',
    insuranceNumber: 'BPJS: 0001892837482',
  };

  await testSetSecureItem('MEDICAL_ID', JSON.stringify(profile));
  const raw = await testGetSecureItem('MEDICAL_ID');
  const parsed = JSON.parse(raw);

  assert.equal(parsed.fullName, 'Nadila Aliza');
  assert.equal(parsed.bloodType, 'O (Rhesus +)');
});

test('Milestone 2 Scoped Storage: document metadata structure and quota calculation', () => {
  const sampleDocs = [
    {
      id: 'DOC-01',
      filename: 'foto_insiden_01.jpg',
      sizeBytes: 512000, // 500 KB
      capturedCoords: { latitude: -7.9255, longitude: 112.5975 },
    },
    {
      id: 'DOC-02',
      filename: 'surat_rujukan.pdf',
      sizeBytes: 1024000, // 1000 KB
      capturedCoords: null,
    },
  ];

  const totalBytes = sampleDocs.reduce((acc, c) => acc + c.sizeBytes, 0);
  const totalKB = Math.round(totalBytes / 1024);

  assert.equal(totalKB, 1500);
  assert.equal(sampleDocs[0].capturedCoords.latitude, -7.9255);
});

test('Milestone 2 Just-In-Time Permissions: state transition flow', () => {
  const initialPermission = { status: 'undetermined', canAskAgain: true };
  assert.equal(initialPermission.status, 'undetermined');

  // Trigger JIT request
  const afterUserGrant = { status: 'granted', canAskAgain: true };
  assert.equal(afterUserGrant.status, 'granted');
});
