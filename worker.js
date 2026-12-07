// Entry point when deployed as a Cloudflare Worker (Workers Builds / `wrangler deploy`).
// Pages deployments use functions/api.js directly; both share the same AI handler.
import { onRequestPost, onRequestGet } from './functions/api.js';
import assetlinks from './.well-known/assetlinks.json';

const CANONICAL = 'yapsi.app';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname === '/api/') {
      return request.method === 'POST' ? onRequestPost({ request, env, ctx }) : onRequestGet();
    }
    // One home for the app (PWA installs, Play Store link, SEO): send workers.dev / www to yapsi.app
    if (request.method === 'GET' && (url.hostname.endsWith('.workers.dev') || url.hostname === 'www.' + CANONICAL)) {
      url.hostname = CANONICAL;
      url.port = '';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/.well-known/assetlinks.json') {
      return new Response(JSON.stringify(assetlinks), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
