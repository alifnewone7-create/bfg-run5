const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/source-download',
    createProxyMiddleware({ target: 'http://127.0.0.1:8002', changeOrigin: true, pathFilter: '/source-download', pathRewrite: (p) => (p.startsWith('/source-download') ? p : `/source-download${p}`) })
  );
};
