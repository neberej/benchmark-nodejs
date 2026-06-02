

### Single thread

```
node single-thread.js cpu-math //2.33s, 99.63% cpu, 46.06MB
node single-thread.js cpu-crypto //11.34s, 99.95%, 118MB
node single-thread.js transferable //0.04s 119.68%, 242.75MB

```


### Worker thread

```
node worker-thread.js cpu-math //0.41s, 714% cpu (parallelism/8 core), 109.94MB
node worker-thread.js cpu-crypto //7.80s, 739.48% cpu, 201.47MB
node worker-thread.js transferable //0.01s, 770.80% cpu, 107.48MB
```


### Child process

```
node child-process.js cpu-math //0.44s,  710.06%, 43.95MB
node child-process.js cpu-crypto //2.04s, 743.79%, 767.41MB
node child-process.js transferable //0.07s, 65.86%, 42.22MB
```


### Bun task

```
bun bun-worker.ts cpu-math //0.04s, 671.32%, 767.41MB
bun bun-worker.ts cpu-crypto //2.05s, 743.79%, 801.12MB
bun bun-worker.ts transferable //0.01s, 213.73%, 76.80MB
```


