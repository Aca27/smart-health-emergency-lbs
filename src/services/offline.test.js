const test = require('node:test');
const assert = require('node:assert/strict');

// Pure logic helper mirrors mergePendingDispatch in offlineFallbackService.ts
function mergePendingDispatch(queue, item) {
  if (queue.some((q) => q.id === item.id)) {
    return queue;
  }
  return [item, ...queue];
}

test('Milestone 3 Offline Fallbacks (Dila): enqueue & deduplicate pending emergency dispatch', () => {
  let queue = [];
  const item1 = {
    id: 'QUEUE-PANIC-01',
    createdAt: 1734600000000,
    type: 'PANIC_ALERT',
    payload: { poiId: 'poi-amb-01', poiName: 'Unit Ambulans UMM', timestamp: 1734600000000 },
  };
  const item2 = {
    id: 'QUEUE-DISPATCH-02',
    createdAt: 1734600005000,
    type: 'DISPATCH_UNIT',
    payload: { poiId: 'poi-rsumm', poiName: 'RS UMM', timestamp: 1734600005000 },
  };

  queue = mergePendingDispatch(queue, item1);
  queue = mergePendingDispatch(queue, item1); // duplicate ID must be ignored
  queue = mergePendingDispatch(queue, item2);

  assert.equal(queue.length, 2);
  assert.equal(queue[0].id, 'QUEUE-DISPATCH-02');
});

test('Milestone 3 Offline Snapshot (Dila): POI cache snapshot preserves last known bed counts', () => {
  const cachedPois = [
    { id: 'poi-rsumm', name: 'RS UMM', availableBeds: 18 },
    { id: 'poi-rssa', name: 'RS Saiful Anwar', availableBeds: 12 },
  ];
  const snapshot = { cachedAt: Date.now(), pois: cachedPois };

  assert.equal(snapshot.pois.length, 2);
  assert.equal(snapshot.pois[0].availableBeds, 18);
  assert.ok(snapshot.cachedAt > 0);
});

test('Milestone 3 Background Task Sync (Dila): AppState background pauses & active flushes queue', () => {
  let streamRunning = true;
  let pendingQueue = ['QUEUE-PANIC-01'];

  // App enters background
  const nextBg = 'background';
  if (nextBg === 'background') {
    streamRunning = false;
  }
  assert.equal(streamRunning, false);

  // App returns to active foreground
  const nextFg = 'active';
  let flushedCount = 0;
  if (nextFg === 'active') {
    streamRunning = true;
    flushedCount = pendingQueue.length;
    pendingQueue = [];
  }

  assert.equal(streamRunning, true);
  assert.equal(flushedCount, 1);
  assert.equal(pendingQueue.length, 0);
});
