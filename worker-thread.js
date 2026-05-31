import os from 'node:os';
import { Worker } from 'node:worker_threads';
import { performance } from 'node:perf_hooks';

import {
  validateWorkload
} from './workload.js';

import { createProfiler } from './profiler.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];

validateWorkload(workloadType);

function runWorker(workloadType) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL('./worker-task.js', import.meta.url)
    );

    worker.once('message', (r) => {
      resolve(r);
      worker.terminate();
    });

    worker.once('error', reject);

    worker.postMessage({ workloadType });
  });
}

// ---------------- warmup ----------------
await Promise.all(
  Array.from({ length: THREADS }, () =>
    runWorker(workloadType)
  )
);

// ---------------- profiling ----------------
const profiler = createProfiler(
  'worker-thread'
);

profiler.start();

const start = performance.now();

await Promise.all(
  Array.from({ length: THREADS }, () =>
    runWorker(workloadType)
  )
);

const elapsedSeconds =
  (performance.now() - start) / 1000;

const metrics = profiler.stop();

console.log({
  strategy: 'worker-thread',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2),
  ...metrics
});