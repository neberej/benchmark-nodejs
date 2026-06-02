import { runWorkload, validateWorkload } from './workload.js';

self.onmessage = (event: MessageEvent<{ workloadType: string }>) => {
  const { workloadType } = event.data;
  validateWorkload(workloadType);
  
  const result = runWorkload(workloadType);
  
  if (result instanceof ArrayBuffer) {
    self.postMessage(result, [result]);
  } else {
    self.postMessage(result);
  }
};