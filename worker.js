// Entry point when deployed as a Cloudflare Worker (Workers Builds / `wrangler deploy`).
// Pages deployments use functions/api.js directly; both share the same AI handler.
import { onRequestPost, onRequestGet } from './functions/api.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname === '/api/') {
      return request.method === 'POST' ? onRequestPost({ request, env, ctx }) : onRequestGet();
    }
    return env.ASSETS.fetch(request);
  },
};
