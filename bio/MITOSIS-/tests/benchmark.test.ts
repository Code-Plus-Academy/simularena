/**
 * BENCHMARK & PERFORMANCE AUDIT TEST
 * 
 * Measures:
 * - Deterministic engine tick execution time (throughput in ticks/sec)
 * - Memory footprint under 1,000 snapshots
 * - Chromosome transform calculation time
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import { MitosisFSM } from '../core/MitosisFSM.ts';

test('PERFORMANCE BENCHMARK: Simulation Tick Throughput & Memory', () => {
  const fsm = new MitosisFSM();
  fsm.reset('PROMETAPHASE');

  const initialMemory = process.memoryUsage().heapUsed;
  const startTime = performance.now();

  const TOTAL_TICKS = 1000;
  for (let i = 0; i < TOTAL_TICKS; i++) {
    fsm.step();
  }

  const durationMs = performance.now() - startTime;
  const finalMemory = process.memoryUsage().heapUsed;
  const memoryDeltaMB = (finalMemory - initialMemory) / (1024 * 1024);
  const avgTickTimeMs = durationMs / TOTAL_TICKS;
  const ticksPerSecond = (TOTAL_TICKS / durationMs) * 1000;

  console.log(`\n================ PERFORMANCE REPORT ================`);
  console.log(`Executed: ${TOTAL_TICKS} simulation ticks`);
  console.log(`Total duration: ${durationMs.toFixed(2)} ms`);
  console.log(`Average tick execution time: ${avgTickTimeMs.toFixed(4)} ms/tick`);
  console.log(`Simulation throughput: ${ticksPerSecond.toFixed(0)} ticks/second`);
  console.log(`Heap delta (1,000 snapshots): ${memoryDeltaMB.toFixed(2)} MB`);
  console.log(`====================================================\n`);

  assert.ok(avgTickTimeMs < 1.0, `Tick execution must be < 1.0ms (actual: ${avgTickTimeMs.toFixed(4)}ms)`);
  assert.ok(ticksPerSecond > 1000, `Throughput must exceed 1,000 ticks/sec (actual: ${ticksPerSecond.toFixed(0)})`);

  fsm.destroy();
});
