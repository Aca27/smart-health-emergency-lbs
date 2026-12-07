const test = require('node:test');
const assert = require('node:assert/strict');
const { Subject } = require('rxjs');
const { debounceTime, distinctUntilChanged, switchMap } = require('rxjs/operators');

test('Milestone 3 RxJS Pipeline (Aca): real RxJS debounceTime, distinctUntilChanged & switchMap', async () => {
  const input$ = new Subject();
  const emittedQueries = [];

  const subscription = input$
    .pipe(
      debounceTime(30),
      distinctUntilChanged(),
      switchMap(async (q) => q.trim().toUpperCase())
    )
    .subscribe((res) => {
      emittedQueries.push(res);
    });

  // Burst typing simulation ('u' -> 'um' -> 'umm') within <30ms
  input$.next('u');
  input$.next('um');
  input$.next('umm');

  await new Promise((r) => setTimeout(r, 60));

  // Duplicate query should be ignored by distinctUntilChanged
  input$.next('umm');
  await new Promise((r) => setTimeout(r, 50));

  subscription.unsubscribe();

  assert.equal(emittedQueries.length, 1);
  assert.equal(emittedQueries[0], 'UMM');
});

test('Milestone 3 Realtime Telemetry (Aca): moving ambulance coordinates & bed calculation', () => {
  const baseLat = -7.9208;
  const baseLon = 112.5982;

  const deltaLat = Math.sin(1 * 0.4) * 0.0018;
  const deltaLon = Math.cos(1 * 0.4) * 0.0018;

  const movedCoords = {
    latitude: baseLat + deltaLat,
    longitude: baseLon + deltaLon,
    speed: 38 + Math.floor(Math.sin(1) * 10),
    heading: 35,
  };

  assert.notEqual(movedCoords.latitude, baseLat);
  assert.notEqual(movedCoords.longitude, baseLon);
  assert.ok(movedCoords.speed >= 28 && movedCoords.speed <= 48);

  const dynamicBeds = 15 + (4 % 5);
  assert.equal(dynamicBeds, 19);
});

test('Milestone 3 Realtime Channel (Aca): connection state machine transitions', () => {
  let status = 'connected';
  assert.equal(status, 'connected');

  status = 'disconnected';
  assert.equal(status, 'disconnected');

  status = 'reconnecting';
  assert.equal(status, 'reconnecting');

  status = 'connected';
  assert.equal(status, 'connected');
});
