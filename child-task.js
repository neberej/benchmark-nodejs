import { runWorkload } from './workload.js';

process.on('message', ({ workloadType }) => {
  const startCpu = process.cpuUsage();

  const result = runWorkload(workloadType);

  const cpuUsage = process.cpuUsage(startCpu);
  const totalCpuMicros = cpuUsage.user + cpuUsage.system;
  const rssBytes = process.memoryUsage().rss;

  // Pass execution payloads alongside localized process metrics back to pool manager
  process.send({
    result,
    metrics: {
      cpuMicros: totalCpuMicros,
      rss: rssBytes
    }
  });
});