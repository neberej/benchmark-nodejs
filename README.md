

### Single thread

```
node single-thread.js cpu-math //2.31s
node single-thread.js cpu-crypto //11.34s
node single-thread.js transferable //0.04s

```


### Worker thread

```
node worker-thread.js cpu-math //0.41s
node worker-thread.js cpu-crypto //7.80s
node worker-thread.js transferable //0.21s
```


### Child process

```
node child-process.js cpu-math //0.44s
node child-process.js cpu-crypto //2.04s
node child-process.js transferable //0.07s
```


### Bun task

```
bun bun-worker.ts cpu-math //0.07s
bun bun-worker.ts cpu-crypto //2.09s
bun bun-worker.ts transferable //0.11s
```


