const net = require('net');

const client = new net.Socket();
client.setTimeout(3000);

client.connect(3306, '127.0.0.1', function() {
	console.log('Connected to MySQL via raw TCP');
});

client.on('data', function(data) {
    console.log('Received data from server:', data.toString());
    client.destroy();
});

client.on('error', function(ex) {
	console.log("Error:", ex.message);
});

client.on('timeout', function() {
    console.log("Connection timed out waiting for server handshake");
    client.destroy();
});
