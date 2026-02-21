const net = require('net');

console.log('--- DIAGNOSTIC CHECK ---');

const client = new net.Socket();
client.connect(3306, '127.0.0.1', () => {
    console.log('[SUCCESS] MySQL server is RUNNING on port 3306.');
    console.log('          However, the backend still failed to connect.');
    console.log('          This almost certainly means your PASSWORD is wrong in the .env file or the database "fleet_db" does not exist.');
    client.destroy();
});

client.on('error', (err) => {
    console.log('[ERROR] Could NOT connect to port 3306 on your machine.');
    console.log('        Reason:', err.message);
    if (err.code === 'ECONNREFUSED') {
        console.log('\n>>> SOLUTION: Your MySQL server is NOT running. If you have XAMPP, open it and click "Start" next to MySQL. If you installed MySQL directly, start the MySQL service.');
    }
});
