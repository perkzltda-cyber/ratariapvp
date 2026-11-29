module.exports = {
  apps: [{
    name: 'ratariapvp-server',
    script: './server.js',
    cwd: __dirname,
    instances: 1,
    exec_mode: 'fork',
    watch: ['./server.js', './shared.js'],
    ignore_watch: ['node_modules', 'img', 'assets', 'maps', 'backups', 'logs'],
    env: {
      NODE_ENV: 'production',
      PORT: process.env.PORT || 80,
      ADMIN_KEY: process.env.ADMIN_KEY || '123',
      EXTRACT_TIME: process.env.EXTRACT_TIME || 15000,
      AIRDROP_TIME: process.env.AIRDROP_TIME || 90
    },
    max_memory_restart: '256M',
    error_file: './logs/ratariapvp-error.log',
    out_file: './logs/ratariapvp-out.log',
    merge_logs: true,
    autorestart: true
  }]
};
