// Build and pre-render must be network independent. Allow local IPC pipes only.
const net = require('node:net');
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const target = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (process.env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8080" && target?.host === "127.0.0.1" && [8080,9099].includes(Number(target.port))) return connect.apply(this,args);
  if (target?.path && !target.port) return connect.apply(this, args);
  throw new Error('Unexpected TCP destination during local tests');
};
