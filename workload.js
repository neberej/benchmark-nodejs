import crypto from 'node:crypto';

export const WORKLOADS = {
  CPU_MATH: 'cpu-math',
  CPU_CRYPTO: 'cpu-crypto',
  TRANSFERABLE: 'transferable'
};

export function validateWorkload(type) {
  if (!Object.values(WORKLOADS).includes(type)) {
    throw new Error(
      `Invalid workload: ${type}`
    );
  }
}

export function runWorkload(type) {
  switch (type) {
    case WORKLOADS.CPU_MATH:
      return cpuMath();

    case WORKLOADS.CPU_CRYPTO:
      return cpuCrypto();

    case WORKLOADS.TRANSFERABLE:
      return transferablePayload();

    default:
      throw new Error(`Unknown workload ${type}`);
  }
}

function cpuMath() {
  let result = 0;

  for (let i = 0; i < 5_000_000; i++) {
    result += Math.sqrt(i) * Math.sin(i);
  }

  return result;
}

function cpuCrypto() {
  let result = '';

  for (let i = 0; i < 1_000_000; i++) {
    result = crypto
      .createHash('sha512')
      .update(`${i}-${result}`)
      .digest('hex');
  }

  return result;
}

function transferablePayload() {
  return new ArrayBuffer(
    100 * 1024 * 1024
  );
}