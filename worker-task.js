import { parentPort } from 'node:worker_threads';

import {
  runWorkload
} from './workload.js';

parentPort.on(
  'message',
  ({ workloadType }) => {
    const result =
      runWorkload(workloadType);

    parentPort.postMessage(result);
  }
);