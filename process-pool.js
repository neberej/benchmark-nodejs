import { fork } from 'node:child_process';
import os from 'node:os';

export class ProcessPool {
  constructor(scriptPath, poolSize = os.cpus().length) {
    this.scriptPath = scriptPath;
    this.poolSize = poolSize;
    this.processes = [];
    this.queue = [];
    this.init();
  }

  init() {
    for (let i = 0; i < this.poolSize; i++) {
      const child = fork(this.scriptPath);
      const processInfo = { child, isBusy: false };

      child.on('error', () => {
        processInfo.isBusy = false;
        this.next();
      });

      this.processes.push(processInfo);
    }
  }

  runTask(taskData, profilerInstance = null) {
    return new Promise((resolve, reject) => {
      this.queue.push({ taskData, resolve, reject, profilerInstance });
      this.next();
    });
  }

  next() {
    if (this.queue.length === 0) return;
    const availableProcess = this.processes.find(p => !p.isBusy);
    if (!availableProcess) return;

    const { taskData, resolve, reject, profilerInstance } = this.queue.shift();
    availableProcess.isBusy = true;

    availableProcess.child.removeAllListeners('message');
    availableProcess.child.removeAllListeners('error');

    availableProcess.child.once('message', ({ result, metrics }) => {
      availableProcess.isBusy = false;
      
      if (profilerInstance && metrics) {
        // Log individual child performance telemetry transparently
        profilerInstance.recordChild(availableProcess.child.pid, metrics.cpuMicros, metrics.rss);
      }
      
      resolve(result);
      this.next();
    });

    availableProcess.child.once('error', (err) => {
      availableProcess.isBusy = false;
      reject(err);
      this.next();
    });

    availableProcess.child.send(taskData);
  }

  destroy() {
    for (const pInfo of this.processes) pInfo.child.kill();
  }
}