import os from 'node:os';
import { Worker } from 'node:worker_threads';
import { performance } from 'node:perf_hooks';

import {
  validateWorkload
} from './workload.js';

const THREADS = os.cpus().length;

const workloadType = process.argv[2];

validateWorkload(workloadType);

function runWorker(workloadType) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL('./worker-task.js', import.meta.url)
    );

    worker.once('message', result => {
      resolve(result);
      worker.terminate();
    });

    worker.once('error', reject);

    worker.postMessage({
      workloadType
    });
  });
}

async function main() {
  const start = performance.now();

  await Promise.all(
    Array.from(
      { length: THREADS },
      () => runWorker(workloadType)
    )
  );

  const elapsedSeconds =
    (performance.now() - start) / 1000;

  console.log({
    strategy: 'worker-thread',
    workload: workloadType,
    threads: THREADS,
    elapsedSeconds: elapsedSeconds.toFixed(2)
  });
}

main().catch(console.error);