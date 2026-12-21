import assert from 'node:assert/strict';
import {closestStop, stops, walkable} from '../src/room/village.js';

// Flood-fill from the cottage to verify every prompt can be reached on foot.
const visited = new Set();
const found = new Set();
const queue = [[72,157]];
for (const [x,y] of queue) {
  const key = x+','+y;
  if (visited.has(key) || !walkable(x,y)) continue;
  visited.add(key);
  found.add(closestStop(x,y));
  queue.push([x-2,y], [x+2,y], [x,y+2], [x,y-2]);
}
for (const [id] of stops) assert(found.has(id), 'Unreachable landmark: '+id);
assert(!walkable(244,110));
assert(!walkable(244,205));
for (let x=72;x<=453;x++) assert(walkable(x,157), 'Bridge route blocked at '+x);
console.log('All '+stops.length+' landmarks and the bridge are reachable.');
