import os from 'node:os';
import { performance } from 'node:perf_hooks';
import { validateWorkload } from './workload.js';
import { createProfiler } from './profiler.js';

const THREADS = os.cpus().length;
const workloadType = process.argv[2];
validateWorkload(workloadType);

// Bun Worker Pool Simulation
class BunWorkerPool {
  workers: Worker[] = [];
  queue: { taskData: any; resolve: Function }[] = [];
  activeCount = 0;

  constructor(size: number) {
    for (let i = 0; i < size; i++) {
      this.workers.push(new Worker(new URL('./bun-task.ts', import.meta.url).href));
    }
  }

  runTask(taskData: any) {
    return new Promise((resolve) => {
      this.queue.push({ taskData, resolve });
      this.next();
    });
  }

  next() {
    if (this.queue.length === 0 || this.activeCount >= this.workers.length) return;

    const worker = this.workers[this.activeCount];
    this.activeCount++;

    const { taskData, resolve } = this.queue.shift()!;

    worker.onmessage = (event) => {
      this.activeCount--;
      resolve(event.data);
      this.next();
    };

    worker.postMessage(taskData);
  }

  destroy() {
    this.workers.forEach(w => w.terminate());
  }
}

const pool = new BunWorkerPool(THREADS);

// Warmup sequence
await Promise.all(
  Array.from({ length: THREADS }, () => pool.runTask({ workloadType }))
);

const profiler = createProfiler('bun-worker');
profiler.start();
const start = performance.now();

await Promise.all(
  Array.from({ length: THREADS }, () => pool.runTask({ workloadType }))
);

const elapsedSeconds = (performance.now() - start) / 1000;
const metrics = profiler.stop();

pool.destroy();

console.log({
  strategy: 'bun-worker',
  workload: workloadType,
  threads: THREADS,
  elapsedSeconds: elapsedSeconds.toFixed(2),
  ...metrics
});