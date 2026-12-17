function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers
  });
  res.end(JSON.stringify(body));
}

function sendError(res, status, message, details) {
  sendJson(res, status, { error: { status, message, details } });
}

async function parseBody(req) {
  let text = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    text += chunk;
  }

  try {
    const body = JSON.parse(text);
    if (body === null || Array.isArray(body) || typeof body !== 'object') {
      return null;
    }
    return body;
  } catch {
    return null;
  }
}

module.exports = { sendJson, sendError, parseBody };
