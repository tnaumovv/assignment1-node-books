const http = require('node:http');
const { route } = require('./router');
const { sendError } = require('./utils');

const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  res.on('finish', () => {
    const time = new Date().toISOString();
    const duration = Date.now() - start;
    console.log(`[${time}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });

  try {
    await route(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    }
  }
});

server.listen(port, () => {
  console.log(`Server running on http://localhost:${server.address().port}`);
});
