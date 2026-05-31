import os from 'node:os';
import { performance } from 'node:perf_hooks';

import {
  runWorkload,
  validateWorkload
} from './workload.js';

const THREADS = os.cpus().length;

const workloadType = process.argv[2];

validateWorkload(workloadType);

const start = performance.now();

for (let i = 0; i < THREADS; i++) {
  runWorkload(workloadType);
}

const elapsedSeconds =
  (performance.now() - start) / 1000;

console.log({
  strategy: 'single-thread',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2)
});