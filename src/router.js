const { sendError } = require('./utils');

function route(req, res) {
  sendError(res, 404, 'Route not found');
}

module.exports = { route };
