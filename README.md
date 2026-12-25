# JupyterLite Xeus

[![Github Actions Status](https://github.com/jupyterlite/xeus/workflows/Build/badge.svg)](https://github.com/jupyterlite/xeus/actions/workflows/build.yml)

`jupyterlite-xeus` is an extension for JupyterLite that enables fully client-side Jupyter environments powered by xeus kernels compiled to WebAssembly (Wasm). It allows users to create statically-served Jupyter deployments with custom pre-built environments — no server required.

The core feature of `jupyterlite-xeus` is its integration with [emscripten-forge](https://github.com/emscripten-forge), a conda package distribution tailored for WebAssembly. This makes it possible to bundle your favorite scientific or data analysis packages directly into the browser-based environment, delivering a reproducible computing experience with zero backend dependencies.

Ideal for demos, educational resources, and offline computing. Use it in combination with [Voici](https://github.com/voila-dashboards/voici)!

Currently supported kernels are:

- [xeus-python](https://github.com/jupyter-xeus/xeus-python)
- [xeus-lua](https://github.com/jupyter-xeus/xeus-lua)
- [xeus-r](https://github.com/jupyter-xeus/xeus-r)
- [xeus-cpp](https://github.com/compiler-research/xeus-cpp)
- [xeus-javascript](https://github.com/jupyter-xeus/xeus-javascript)

## Quickstart

The easiest way to deploy your Notebooks using xeus lite kernels is through [Notebook.link](https://notebook.link), try it!

Alternatively, you can use the template repository https://github.com/jupyterlite/xeus-lite-demo to quickstart your own deployment of jupyterlite on Github pages including jupyterlite-xeus.

## Requirements

- JupyterLab >= 4.0.0

## Installation

You can install `jupyterlite-xeus` with conda/mamba

```
mamba install -c conda-forge jupyterlite-xeus
```

Or with `pip`:

```
pip install jupyterlite-xeus
```

## Threads

Kernels built with threads (the `pthreads` flavor of emscripten-forge) make their web workers, one per thread, when they start; the pool cannot grow. Two options set its size and the number of cores the kernel reports:

- `pthreadPoolSize`: the most threads that can run at the same time. The default is the kernel's (4), the maximum is 32: every thread is a web worker that uses memory even when idle.
- `numLogicalCores`: what e.g. `os.cpu_count()` returns, which many libraries use to choose their number of threads. The default is half the pool, at most the cores of the machine. It is limited to the size of the pool.

Set them for a site in `jupyter-lite.json`:

```json
{
  "jupyter-lite-schema-version": 0,
  "jupyter-config-data": {
    "litePluginSettings": {
      "@jupyterlite/xeus-kernel:register": {
        "pthreadPoolSize": 8,
        "numLogicalCores": 4
      }
    }
  }
}
```

Query parameters of the page override the site: `lab/index.html?path=notebook.ipynb&pthreadPoolSize=8&numLogicalCores=4`.

Values that are not positive integers are ignored, with a warning in the browser console. The options are read when the page loads and apply to every xeus kernel started from it. Restarting a kernel keeps them; to change them, load the page with another URL. Threads need a [cross-origin isolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated) page; kernels without threads ignore the options.

## Documentation

Learn more about `jupyterlite-xeus` and test our live demo on https://jupyterlite-xeus.readthedocs.io

## Contributing

### Development install from a conda / mamba environment

Create the conda environment with `conda`/`mamba`/`micromamba` (replace `micromamba` with `conda` or `mamba` according to your preference):

```bash
micromamba create -f environment-dev.yaml -n xeus-lite-dev
```

Activate the environment:

```bash
micromamba activate xeus-lite-dev
```

```bash
python -m pip install . -v --no-build-isolation
```

Then make your `jupyterlite` build as usual, [see the JupyterLite documentation for more info](https://jupyterlite.readthedocs.io/en/stable/howto/index.html)

### Packaging the extension

See [RELEASE](RELEASE.md).
