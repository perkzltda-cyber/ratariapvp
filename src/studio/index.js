// v7.1.0 — fachada do Rataria Studio (módulos independentes, contexto injetado).
import { setStudioContext, getStudioContext } from './context.js?v=7.4.1&b=mx28flnt';
import * as explorer from './explorer.js?v=7.4.1&b=mx28flnt';
import * as properties from './properties.js?v=7.4.1&b=mx28flnt';
import * as workshop from './workshop.js?v=7.4.1&b=mx28flnt';
import * as calibrator from './calibrator.js?v=7.4.1&b=mx28flnt';
import * as luaConsole from './lua-console.js?v=7.4.1&b=mx28flnt';
import * as drafts from './drafts.js?v=7.4.1&b=mx28flnt';
import * as quickEdit from './quick-edit.js?v=7.4.1&b=mx28flnt';

export function initStudio(ctx) {
  setStudioContext(ctx);
  ctx.fields = ctx.fields || properties.PROPERTY_FIELDS;
  explorer.init(); properties.init(); workshop.init(); calibrator.init();
  luaConsole.init(); drafts.init(); quickEdit.init(ctx);
  return api;
}

export const api = { explorer, properties, workshop, calibrator, luaConsole, drafts, quickEdit, getStudioContext };
export { explorer, properties, workshop, calibrator, luaConsole, drafts };
