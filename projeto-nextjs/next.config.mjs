const dev = process.env.NODE_ENV !== 'production';
const csp = ["default-src 'self'", "img-src 'self' data: https:", "style-src 'self' 'unsafe-inline'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`, "font-src 'self' data:", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
const headers = [
  { key: 'Content-Security-Policy', value: csp }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(dev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
];
export default { output: process.env.VERCEL ? undefined : 'standalone', poweredByHeader: false, async headers() { return [{ source: '/:path*', headers }]; } };
