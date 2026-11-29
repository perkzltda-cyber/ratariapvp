// v7.0.0 — utilitários compartilhados das rotas HTTP.
'use strict';
function corsHeaders() {
  return { 'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-admin-key',
    'Access-Control-Max-Age': '86400' };
}
function safeName(value, max = 40) {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, max);
}
module.exports = { corsHeaders, safeName };
