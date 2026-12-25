// Copyright (c) JupyterLite Contributors
// Distributed under the terms of the Modified BSD License.

/**
 * Emscripten Module options of kernels built with threads (other kernels ignore them).
 */
export interface IThreadOptions {
  /**
   * The number of web workers made at kernel start: the most threads the kernel can
   * run at the same time, as the pool cannot grow.
   */
  pthreadPoolSize?: number;

  /**
   * The number of cores the kernel reports (e.g. `os.cpu_count()`).
   */
  numLogicalCores?: number;
}

/**
 * The options can come from a link, which must not be able to exhaust the browser:
 * every thread of the pool is a web worker, with its own memory, whether used or not.
 */
export const MAX_PTHREAD_POOL_SIZE = 32;

/**
 * The pool size the kernels are built with, used when `pthreadPoolSize` is not set.
 */
const DEFAULT_PTHREAD_POOL_SIZE = 4;

/**
 * Get the thread options from the site settings and the query parameters of the page,
 * which take precedence. Values other than positive integers are ignored.
 *
 * @param settings The site settings
 * @param search The query string of the page
 * @returns The options to set, empty if there are none.
 */
export function getThreadOptions(
  settings: { [key: string]: unknown },
  search: string
): IThreadOptions {
  const params = new URLSearchParams(search);

  const read = (name: keyof IThreadOptions, max: number) => {
    for (const value of [params.get(name), settings[name]]) {
      if (value === null || value === undefined) {
        continue;
      }
      if (!/^[1-9][0-9]*$/.test(String(value))) {
        console.warn(`Ignoring ${name}: not a positive integer`, value);
        continue;
      }
      if (Number(value) > max) {
        console.warn(`${name}=${value} is too large, using ${max}`);
      }
      return Math.min(Number(value), max);
    }
    return undefined;
  };

  const options: IThreadOptions = {};
  const pthreadPoolSize = read('pthreadPoolSize', MAX_PTHREAD_POOL_SIZE);
  if (pthreadPoolSize !== undefined) {
    options.pthreadPoolSize = pthreadPoolSize;
  }
  const numLogicalCores = read(
    'numLogicalCores',
    pthreadPoolSize ?? DEFAULT_PTHREAD_POOL_SIZE
  );
  if (numLogicalCores !== undefined) {
    options.numLogicalCores = numLogicalCores;
  }
  return options;
}
