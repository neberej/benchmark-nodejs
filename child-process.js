import os from 'node:os';
import { validateWorkload } from './workload.js';
import { createProfiler } from './profiler.js';
import { ProcessPool } from './process-pool.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];
validateWorkload(workloadType);

const pool = new ProcessPool('./child-task.js', THREADS);

// Warmup loop
await Promise.all(
  Array.from({ length: THREADS }, () => pool.runTask({ workloadType }))
);

const profiler = createProfiler('child-process');
profiler.start();

// Profile execution
await Promise.all(
  Array.from({ length: THREADS }, () => pool.runTask({ workloadType }, profiler))
);

const metrics = profiler.stop();
pool.destroy();

console.log({
  strategy: 'child-process',
  workload: workloadType,
  threads: THREADS,
  ...metrics
});