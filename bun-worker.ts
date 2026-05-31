import os from 'node:os';
import { performance } from 'node:perf_hooks';

import {
  validateWorkload
} from './workload.js';

import { createProfiler } from './profiler.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];

validateWorkload(workloadType);

function runWorker(workloadType: string) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL('./bun-task.ts', import.meta.url).href
    );

    worker.onmessage = (event) => {
      resolve(event.data);
      worker.terminate();
    };

    worker.onerror = reject;

    worker.postMessage({ workloadType });
  });
}

// ---- warmup ----
await Promise.all(
  Array.from({ length: THREADS }, () =>
    runWorker(workloadType)
  )
);

// ---- profiling ----
const profiler = createProfiler('bun-worker');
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
  strategy: 'bun-worker',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2),
  ...metrics
});