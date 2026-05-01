const { exec } = require('child_process');
const server = exec('node dist/wp-mini/server/server.mjs');
server.stdout.on('data', console.log);
server.stderr.on('data', console.error);
setTimeout(() => {
  server.kill();
  console.log('Server stopped');
}, 3000);
