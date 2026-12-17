const { sendJson, sendError } = require('./utils');
const handlers = require('./handlers');
const { fullName, group, variant, resource } = require('./config');

const base = '/api/' + resource;
const endpoints = [
  'GET /', 'GET ' + base, 'POST ' + base,
  'GET ' + base + '/:id', 'PUT ' + base + '/:id',
  'PATCH ' + base + '/:id', 'DELETE ' + base + '/:id'
];

function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed);
  sendError(res, 405, 'Method not allowed');
}

function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const method = req.method;

  if (path === '/') {
    if (method !== 'GET') return methodNotAllowed(res, 'GET');
    return sendJson(res, 200, {
      data: { fullName, group, variant, resource, endpoints }
    });
  }

  if (path === base) {
    if (method === 'GET') return handlers.listRecords(res, url.searchParams);
    if (method === 'POST') return handlers.createRecord(req, res);
    return methodNotAllowed(res, 'GET, POST');
  }

  if (path.startsWith(base + '/')) {
    const id = path.slice(base.length + 1);
    if (id && !id.includes('/')) {
      if (method === 'GET') return handlers.getRecord(res, id);
      if (method === 'PUT' || method === 'PATCH') return handlers.updateRecord(req, res, id);
      if (method === 'DELETE') return handlers.deleteRecord(res, id);
      return methodNotAllowed(res, 'GET, PUT, PATCH, DELETE');
    }
  }

  sendError(res, 404, 'Route not found');
}

module.exports = { route };
