/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  serverExternalPackages: ['pdf-parse', 'mammoth'],
  turbopack: {},
  webpack: (config, { isServer }) => {
    // Exclude Node.js specific modules from client-side bundle
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        stream: false,
        util: false,
        zlib: false,
        buffer: false,
        assert: false,
      };
      
      // Exclude server-only packages from client bundle
      config.externals = config.externals || [];
      config.externals.push({
        'pdf-parse': 'commonjs pdf-parse',
        mammoth: 'commonjs mammoth',
      });
    }
    
    return config;
  },
  /* config options here */
};

module.exports = nextConfig;
