const zlib = require('zlib');

const MIN_COMPRESS_BYTES = 512;

function isCompressibleContentType(contentType = '') {
  const lower = String(contentType).toLowerCase();
  return (
    lower.includes('application/json') ||
    lower.startsWith('text/') ||
    lower.includes('application/javascript') ||
    lower.includes('image/svg+xml')
  );
}

function compressionMiddleware() {
  return function compressResponse(req, res, next) {
    if (req.method === 'HEAD' || req.method === 'OPTIONS') {
      return next();
    }

    const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
    const useGzip = acceptEncoding.includes('gzip');
    const useDeflate = !useGzip && acceptEncoding.includes('deflate');

    if (!useGzip && !useDeflate) {
      return next();
    }

    const originalSend = res.send.bind(res);

    res.send = function compressedSend(body) {
      if (
        res.headersSent ||
        res.statusCode === 204 ||
        res.statusCode === 304 ||
        res.getHeader('Content-Encoding') ||
        body === undefined ||
        body === null
      ) {
        return originalSend(body);
      }

      const contentType = res.getHeader('Content-Type') || (typeof body === 'string' ? 'text/html' : '');
      if (!isCompressibleContentType(contentType)) {
        return originalSend(body);
      }

      const buffer = Buffer.isBuffer(body) ? body : Buffer.from(String(body), 'utf8');
      if (buffer.length < MIN_COMPRESS_BYTES) {
        return originalSend(body);
      }

      const existingVary = res.getHeader('Vary');
      if (!existingVary) {
        res.setHeader('Vary', 'Accept-Encoding');
      } else if (!String(existingVary).toLowerCase().includes('accept-encoding')) {
        res.setHeader('Vary', `${existingVary}, Accept-Encoding`);
      }

      if (useGzip) {
        res.setHeader('Content-Encoding', 'gzip');
        res.removeHeader('Content-Length');
        return originalSend(zlib.gzipSync(buffer, { level: zlib.constants.Z_BEST_SPEED }));
      }

      res.setHeader('Content-Encoding', 'deflate');
      res.removeHeader('Content-Length');
      return originalSend(zlib.deflateSync(buffer));
    };

    return next();
  };
}

module.exports = { compressionMiddleware };
