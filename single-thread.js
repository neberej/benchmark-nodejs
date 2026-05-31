import os from 'node:os';
import { performance } from 'node:perf_hooks';

import {
  runWorkload,
  validateWorkload
} from './workload.js';

import { createProfiler } from './profiler.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];

validateWorkload(workloadType);

// ---- warmup ----
for (let i = 0; i < 2; i++) {
  runWorkload(workloadType);
}

// ---- profiling ----
const profiler = createProfiler('single-thread');
profiler.start();

const start = performance.now();

for (let i = 0; i < THREADS; i++) {
  runWorkload(workloadType);
}

const elapsedSeconds =
  (performance.now() - start) / 1000;

const metrics = profiler.stop();

console.log({
  strategy: 'single-thread',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2),
  ...metrics
});