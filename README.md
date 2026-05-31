

### Single thread

```
node single-thread.js cpu-math //2.31s, 99.63% cpu, 45.77MB
node single-thread.js cpu-crypto //11.34s, 99.95%, 118MB
node single-thread.js transferable //0.04s 119.68%, 242.75MB

```


### Worker thread

```
node worker-thread.js cpu-math //0.41s, 714% cpu (parallelism/8 core), 67.11MB
node worker-thread.js cpu-crypto //7.80s, 739.48% cpu, 201.47MB
node worker-thread.js transferable //0.21s, 216.98% cpu, 2143.05MB
```


### Child process

```
node child-process.js cpu-math //0.44s,  1.23%, 43.95MB
node child-process.js cpu-crypto //2.04s, 0.26%, 44.02MB
node child-process.js transferable //0.07s, 7.07%, 42.22MB
```


### Bun task

```
bun bun-worker.ts cpu-math //0.07s
bun bun-worker.ts cpu-crypto //2.09s
bun bun-worker.ts transferable //0.11s
```


