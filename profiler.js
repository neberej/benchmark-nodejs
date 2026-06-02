import { performance } from 'node:perf_hooks';
import process from 'node:process';

export function createProfiler(label = 'run') {
  let startCpu;
  let startTime;
  let childMetrics = []; // Internal trace vector

  return {
    start() {
      startCpu = process.cpuUsage();
      startTime = performance.now();
      childMetrics = []; // FIX: Defensive reset to ensure absolute idempotency
    },

    recordChild(pid, cpuMicros, rssBytes) {
      childMetrics.push({ pid, cpuMicros, rss: rssBytes });
    },

    stop() {
      const endTime = performance.now();
      const endCpu = process.cpuUsage(startCpu);
      const elapsedMs = endTime - startTime;

      // Parent orchestrator footprint metrics
      const parentCpuMicros = endCpu.user + endCpu.system;
      const parentCpuPercent = (parentCpuMicros / (elapsedMs * 1000)) * 100;
      const parentMem = process.memoryUsage();

      // Child processes footprint metrics
      const childCount = childMetrics.length;
      let sumChildCpuMicros = 0;
      let sumChildRssBytes = 0;
      let maxChildRssBytes = 0;

      for (const cm of childMetrics) {
        sumChildCpuMicros += cm.cpuMicros;
        sumChildRssBytes += cm.rss;
        if (cm.rss > maxChildRssBytes) {
          maxChildRssBytes = cm.rss;
        }
      }

      const avgChildRssBytes = childCount > 0 ? sumChildRssBytes / childCount : 0;
      
      // Real Host System Pressure = Parent RSS + Sum of all Child RSS contexts
      const combinedSystemRssBytes = parentMem.rss + sumChildRssBytes;

      return {
        label,
        elapsedSeconds: (elapsedMs / 1000).toFixed(2),
        
        // Compute metrics
        parentCpuPercent: `${parentCpuPercent.toFixed(2)} %`,
        totalChildCpuMicros: sumChildCpuMicros,
        
        // Isolated process memory footprints
        parentRssMB: `${(parentMem.rss / 1024 / 1024).toFixed(2)} MB`,
        avgChildRssMB: `${(avgChildRssBytes / 1024 / 1024).toFixed(2)} MB`,
        maxChildRssMB: `${(maxChildRssBytes / 1024 / 1024).toFixed(2)} MB`,
        
        // Cumulative host system pressure metrics
        sumAllChildrenRssMB: `${(sumChildRssBytes / 1024 / 1024).toFixed(2)} MB`,
        totalCombinedSystemRssMB: `${(combinedSystemRssBytes / 1024 / 1024).toFixed(2)} MB`
      };
    }
  };
}