/**
 * MEIOSIS BENCHMARK & PERFORMANCE AUDIT TEST
 * 
 * Measures:
 * - Deterministic engine tick execution time for Meiosis with 23 Bivalents, SC, and crossovers
 * - Memory footprint under 1,000 snapshots using keyframe optimization
 * - Prophase I zippering and Meiosis I / II segregation throughput
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MitosisFSM } from '../core/MitosisFSM.ts';

test('PERFORMANCE BENCHMARK: Meiosis Simulation Tick Throughput & Memory', () => {
  const fsm = new MitosisFSM('MEIOSIS');
  fsm.reset('ZYGOTENE');

  // JIT warm-up
  for (let w = 0; w < 50; w++) {
    fsm.step();
  }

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

  console.log(`\n================ MEIOSIS PERFORMANCE REPORT ================`);
  console.log(`Executed: ${TOTAL_TICKS} meiotic simulation ticks (23 bivalents + SC)`);
  console.log(`Total duration: ${durationMs.toFixed(2)} ms`);
  console.log(`Average tick execution time: ${avgTickTimeMs.toFixed(4)} ms/tick`);
  console.log(`Simulation throughput: ${ticksPerSecond.toFixed(0)} ticks/second`);
  console.log(`Heap delta (1,000 snapshots): ${memoryDeltaMB.toFixed(2)} MB`);
  console.log(`============================================================\n`);

  assert.ok(avgTickTimeMs < 1.5, `Tick execution must be < 1.5ms (actual: ${avgTickTimeMs.toFixed(4)}ms)`);
  assert.ok(ticksPerSecond > 650, `Throughput must exceed 650 ticks/sec (actual: ${ticksPerSecond.toFixed(0)})`);
  assert.ok(memoryDeltaMB < 25.0, `Heap delta must be < 25 MB (actual: ${memoryDeltaMB.toFixed(2)} MB)`);

  fsm.destroy();
});
