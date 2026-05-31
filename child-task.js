import {
  runWorkload
} from './workload.js';

process.on(
  'message',
  ({ workloadType }) => {
    const result =
      runWorkload(workloadType);

    process.send(result);
  }
);