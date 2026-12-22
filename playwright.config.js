export default {
  testDir: "e2e",
  testMatch: "**/*.pw.js",
  timeout: 45000,
  use: { baseURL: "http://localhost:3150" },
  webServer: {
    command: "node server/src/server.js --local --temporary",
    env: { PORT: "3150" },
    url: "http://127.0.0.1:3150",
    timeout: 120000,
  },
};
