const { WebSocketServer } = require('ws');

const server = new WebSocketServer({ port: 3001 });
console.log('Canlı veri sunucusu: ws://localhost:3001');

setInterval(() => {
  const message = JSON.stringify({
    time: Date.now(),
    value: Number((15 + Math.random() * 10).toFixed(1)),
  });

  server.clients.forEach((client) => {
    if (client.readyState === 1) client.send(message);
  });
}, 1000);
