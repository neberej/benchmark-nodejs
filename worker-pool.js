import { Worker } from 'node:worker_threads';
import os from 'node:os';

export class WorkerPool {
  constructor(workerPath, poolSize = os.cpus().length) {
    this.workerPath = workerPath;
    this.poolSize = poolSize;
    this.workers = [];
    this.queue = [];
    this.init();
  }

  init() {
    for (let i = 0; i < this.poolSize; i++) {
      const worker = new Worker(this.workerPath);
      const workerInfo = { worker, isBusy: false };
      
      worker.on('error', (err) => {
        console.error('Worker Pool Error:', err);
        workerInfo.isBusy = false;
        this.next();
      });

      this.workers.push(workerInfo);
    }
  }

  runTask(taskData) {
    return new Promise((resolve, reject) => {
      this.queue.push({ taskData, resolve, reject });
      this.next();
    });
  }

  next() {
    if (this.queue.length === 0) return;

    const availableWorker = this.workers.find(w => !w.isBusy);
    if (!availableWorker) return;

    const { taskData, resolve, reject } = this.queue.shift();
    availableWorker.isBusy = true;

    availableWorker.worker.removeAllListeners('message');
    availableWorker.worker.removeAllListeners('error');

    availableWorker.worker.once('message', (result) => {
      availableWorker.isBusy = false;
      resolve(result);
      this.next();
    });

    availableWorker.worker.once('error', (err) => {
      availableWorker.isBusy = false;
      reject(err);
      this.next();
    });

    availableWorker.worker.postMessage(taskData);
  }

  destroy() {
    for (const wInfo of this.workers) {
      wInfo.worker.terminate();
    }
  }
}