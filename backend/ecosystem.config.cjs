module.exports = {
  apps: [
    {
      name: "coaching-backend",
      script: "dist/server.js",
      instances: "max", // Runs worker instances matching CPU cores
      exec_mode: "cluster",
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 4000,
      },
    },
  ],
};
