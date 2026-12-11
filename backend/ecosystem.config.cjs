module.exports = {
  apps: [
    {
      name: "coaching-backend",
      cwd: __dirname,
      script: "dist/backend/src/server.js",
      instances: 2,
      exec_mode: "cluster",
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      kill_timeout: 5000,
      listen_timeout: 5000,
      wait_ready: false,
      log_type: "json",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      out_file: "./logs/pm2-out.log",
      error_file: "./logs/pm2-error.log",
      merge_logs: true,
      env: {
        NODE_ENV: "development",
        PORT: 4000,
        PM2_INSTANCES: 2,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 4000,
        PM2_INSTANCES: 2,
      },
    },
  ],
};
