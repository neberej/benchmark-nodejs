import os from 'node:os';
import { performance } from 'node:perf_hooks';
import { validateWorkload } from './workload.js';
import { createProfiler } from './profiler.js';
import { WorkerPool } from './worker-pool.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];
validateWorkload(workloadType);

const pool = new WorkerPool(
  new URL('./worker-task.js', import.meta.url),
  THREADS
);

// Warmup on the persistent pool
await Promise.all(
  Array.from({ length: THREADS }, () => pool.runTask({ workloadType }))
);

const profiler = createProfiler('worker-thread');
profiler.start();
const start = performance.now();

await Promise.all(
  Array.from({ length: THREADS }, () => pool.runTask({ workloadType }))
);

const elapsedSeconds = (performance.now() - start) / 1000;
const metrics = profiler.stop();

pool.destroy();

console.log({
  strategy: 'worker-thread',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2),
  ...metrics
});