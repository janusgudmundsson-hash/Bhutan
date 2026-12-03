import { env as cfEnv } from 'cloudflare:workers';
import type { Env } from './lib';

/** Bindings og breytur Cloudflare Worker (D1, leyndarmál o.fl.). */
export function getEnv(): Env {
  return cfEnv as unknown as Env;
}
