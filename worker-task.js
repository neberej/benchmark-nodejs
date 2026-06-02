import { parentPort } from 'node:worker_threads';
import { runWorkload } from './workload.js';

parentPort.on('message', ({ workloadType }) => {
  const result = runWorkload(workloadType);

  // Transfer memory zero-copy if the object is an ArrayBuffer instance
  if (result instanceof ArrayBuffer) {
    parentPort.postMessage(result, [result]);
  } else {
    parentPort.postMessage(result);
  }
});