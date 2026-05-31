import { performance } from 'node:perf_hooks';
import process from 'node:process';

export function createProfiler(label = 'run') {
  let startCpu;
  let startTime;

  return {
    start() {
      startCpu = process.cpuUsage();
      startTime = performance.now();
    },

    stop() {
      const endTime = performance.now();
      const cpu = process.cpuUsage(startCpu);

      const elapsedMs = endTime - startTime;

      const cpuTotalMicros =
        cpu.user + cpu.system;

      const cpuPercent =
        (cpuTotalMicros / (elapsedMs * 1000)) * 100;

      const mem = process.memoryUsage();

      return {
        label,

        cpuAvgPercent: `${cpuPercent.toFixed(2)} %`,
        cpuPeakPercent: `${cpuPercent.toFixed(2)} %`,

        rssMB: `${(mem.rss / 1024 / 1024).toFixed(2)} MB`,
        heapUsedMB: `${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        externalMB: `${(mem.external / 1024 / 1024).toFixed(2)} MB`
        };
    }
  };
}