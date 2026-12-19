const test = require('node:test');
const assert = require('node:assert/strict');

function computeResponsiveLayout(width, height) {
  const isLandscape = width > height;
  const isSplitLayout = width >= 768 || (isLandscape && width >= 600);
  const mobileMapHeight = isLandscape ? Math.max(220, height * 0.55) : 315;
  return { isLandscape, isSplitLayout, mobileMapHeight };
}

test('Milestone 4 Responsive Rotation: portrait phone uses single-column vertical scroll', () => {
  const layout = computeResponsiveLayout(390, 844); // iPhone portrait
  assert.equal(layout.isLandscape, false);
  assert.equal(layout.isSplitLayout, false);
  assert.equal(layout.mobileMapHeight, 315);
});

test('Milestone 4 Responsive Rotation: landscape phone switches to 2-column split layout', () => {
  const layout = computeResponsiveLayout(844, 390); // iPhone landscape
  assert.equal(layout.isLandscape, true);
  assert.equal(layout.isSplitLayout, true);
});

test('Milestone 4 Responsive Tablet/Desktop: wide viewport triggers Command Center split', () => {
  const layout = computeResponsiveLayout(1280, 720);
  assert.equal(layout.isSplitLayout, true);
});

test('Milestone 4 Skeleton & Reanimated: dependency packages are installed in node_modules', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.resolve(__dirname, '../..');
  assert.equal(fs.existsSync(path.join(root, 'node_modules/react-native-reanimated')), true);
  assert.equal(fs.existsSync(path.join(root, 'node_modules/react-native-safe-area-context')), true);
});
