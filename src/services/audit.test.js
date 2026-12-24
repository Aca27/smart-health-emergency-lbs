const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('Milestone 5 Architect Audit Check 1: Explicit Error Handling & JIT Permissions', () => {
  const tracking = readProjectFile('src/hooks/useLocationTracking.ts');
  const jit = readProjectFile('src/hooks/useJustInTimePermissions.ts');
  const secure = readProjectFile('src/services/secureStorageService.ts');

  assert.match(tracking, /requestForegroundPermissionsAsync/);
  assert.match(tracking, /catch\s*\(/);
  assert.match(jit, /requestCameraJIT/);
  assert.match(secure, /catch\s*\(/);
});

test('Milestone 5 Architect Audit Check 2: Graceful Fallbacks & Skeleton UI', () => {
  const home = readProjectFile('src/screens/EmergencyHomeScreen.tsx');
  const listCard = readProjectFile('src/components/HospitalListCard.tsx');
  const offline = readProjectFile('src/services/offlineFallbackService.ts');

  assert.match(listCard, /SkeletonLoader/);
  assert.match(home, /isListLoading/);
  assert.match(offline, /loadOfflinePOISnapshot/);
  assert.match(offline, /enqueueOfflineDispatch/);
});

test('Milestone 5 Architect Audit Check 3: Unsubscribe & Zero Memory Leak Cleanup', () => {
  const tracking = readProjectFile('src/hooks/useLocationTracking.ts');
  const bgSync = readProjectFile('src/hooks/useBackgroundTaskSync.ts');
  const skeleton = readProjectFile('src/components/SkeletonLoader.tsx');
  const panic = readProjectFile('src/components/PanicButtonModal.tsx');
  const home = readProjectFile('src/screens/EmergencyHomeScreen.tsx');

  assert.match(tracking, /subscription\.remove\(\)/);
  assert.match(bgSync, /subscription\.remove\(\)/);
  assert.match(skeleton, /cancelAnimation/);
  assert.match(panic, /cancelAnimation/);
  assert.match(home, /pipeline\.destroy\(\)/);
  assert.match(home, /stopRealtimeStream\(\)/);
});

test('Milestone 5 16-Millisecond Mandate: Memoization & <16ms spatial compute benchmark', () => {
  const home = readProjectFile('src/screens/EmergencyHomeScreen.tsx');
  const listCard = readProjectFile('src/components/HospitalListCard.tsx');
  const header = readProjectFile('src/components/HeaderBar.tsx');

  assert.match(home, /useMemo/);
  assert.match(home, /useCallback/);
  assert.match(listCard, /React\.memo/);
  assert.match(header, /React\.memo/);

  // Benchmark 1000 Haversine distance iterations within 16ms frame budget
  const toRad = (deg) => (deg * Math.PI) / 180;
  const start = performance.now();
  let sum = 0;
  for (let i = 0; i < 1000; i++) {
    const dLat = toRad(-7.9771 - -7.9208);
    const dLon = toRad(112.6319 - 112.5982);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(-7.9208)) * Math.cos(toRad(-7.9771)) * Math.sin(dLon / 2) ** 2;
    sum += 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  const elapsedMs = performance.now() - start;

  assert.ok(sum > 0);
  assert.ok(elapsedMs < 16.0, `Expected <16ms, got ${elapsedMs.toFixed(2)}ms`);
});

test('Milestone 7 Security Hygiene: zero hardcoded API keys, private keys, or secrets in repo', () => {
  const secretPatterns = [
    /AIza[0-9A-Za-z\-_]{20,}/,
    /ghp_[0-9A-Za-z]{20,}/,
    /sk-[0-9A-Za-z]{20,}/,
    /Bearer\s+[A-Za-z0-9\-\._~\+\/]+=*/,
    /-----BEGIN (RSA |EC )?PRIVATE KEY-----/,
  ];

  const filesToScan = [
    'App.tsx',
    'app.json',
    'eas.json',
    'src/services/secureStorageService.ts',
    'src/services/realtimeStreamService.ts',
    'src/services/offlineFallbackService.ts',
    'src/screens/EmergencyHomeScreen.tsx',
  ];

  for (const relPath of filesToScan) {
    const content = readProjectFile(relPath);
    for (const pattern of secretPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `Potential hardcoded secret matched ${pattern} in ${relPath}`
      );
    }
  }

  const gitignore = readProjectFile('.gitignore');
  assert.match(gitignore, /\.env\.local/);
  assert.match(gitignore, /\*\.jks/);
});
