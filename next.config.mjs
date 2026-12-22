export default {
  poweredByHeader: false,
  serverExternalPackages: ["mongoose", "jsonwebtoken"],
  async redirects() {
    return [
      { source: "/flat/:id", destination: "/households/:id", permanent: false },
    ];
  },
};
