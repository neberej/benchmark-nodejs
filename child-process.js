import os from 'node:os';
import { fork } from 'node:child_process';
import { performance } from 'node:perf_hooks';

import { validateWorkload } from './workload.js';
import { createProfiler } from './profiler.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];

validateWorkload(workloadType);

function runChild(workloadType) {
  return new Promise((resolve, reject) => {
    const child = fork('./child-task.js');

    child.once('message', (result) => {
      resolve(result);
      child.kill();
    });

    child.once('error', reject);

    child.send({ workloadType });
  });
}

// ---- warmup ----
await Promise.all(
  Array.from({ length: THREADS }, () =>
    runChild(workloadType)
  )
);

// ---- profiling ----
const profiler = createProfiler('child-process');
profiler.start();

const start = performance.now();

await Promise.all(
  Array.from({ length: THREADS }, () =>
    runChild(workloadType)
  )
);

const elapsedSeconds =
  (performance.now() - start) / 1000;

const metrics = profiler.stop();

console.log({
  strategy: 'child-process',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2),
  ...metrics
});