#!/usr/bin/env node

const os = require('os');

function getLocalIP() {
    const interfaces = os.networkInterfaces();
    const addresses = [];

    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal (loopback) and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                addresses.push({
                    interface: name,
                    address: iface.address
                });
            }
        }
    }

    return addresses;
}

const ips = getLocalIP();

if (ips.length === 0) {
    console.log('❌ No local IP addresses found. Make sure you are connected to a network.');
    process.exit(1);
}

console.log('\n📱 Mobile Testing - Local IP Addresses:\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

ips.forEach((ip, index) => {
    console.log(`  ${index + 1}. ${ip.interface}:`);
    console.log(`     http://${ip.address}:3000`);
    console.log('');
});

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('💡 Instructions:');
console.log('   1. Make sure your mobile device is on the same Wi-Fi network');
console.log('   2. Open a browser on your mobile device');
console.log('   3. Enter one of the URLs above');
console.log('   4. If it doesn\'t work, check your firewall settings\n');

// Suggest the first non-loopback IP
if (ips.length > 0) {
    const primaryIP = ips[0].address;
    console.log(`✨ Recommended: http://${primaryIP}:3000\n`);
}
