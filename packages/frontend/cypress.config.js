const { defineConfig } = require("cypress");

module.exports = defineConfig({
  expose: {
    apiUrl: "http://localhost/api",
  },
  e2e: {
    baseUrl: "http://localhost",
  },
});
