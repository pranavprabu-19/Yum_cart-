# 🚀 Quick Mobile Testing - Manual Steps

Since automated IP detection isn't available, follow these simple steps:

## Step 1: Find Your IP Address Manually

### On Mac:
1. Open **System Settings** (or System Preferences)
2. Go to **Network**
3. Select your Wi-Fi connection
4. Look for **IP Address** (e.g., `192.168.1.100`)

**OR** use Terminal:
```bash
ipconfig getifaddr en0
```

### On Windows:
1. Open **Command Prompt** (cmd)
2. Type: `ipconfig`
3. Look for **IPv4 Address** under your Wi-Fi adapter (e.g., `192.168.1.100`)

### On Linux:
```bash
hostname -I | awk '{print $1}'
```

## Step 2: Start the Development Server

Run this command in your terminal:
```bash
cd yum-cart
npm run dev:mobile
```

This will start the server accessible from other devices.

## Step 3: Access on Mobile

1. **Make sure your phone is on the SAME Wi-Fi network** as your computer
2. Open a browser on your phone (Chrome, Safari, etc.)
3. Type: `http://YOUR_IP_ADDRESS:3000`
   - Example: `http://192.168.1.100:3000`
4. Press Enter

## Troubleshooting

### Can't Connect?
- ✅ Check both devices are on same Wi-Fi
- ✅ Verify the IP address is correct
- ✅ Make sure firewall allows port 3000
- ✅ Try disabling firewall temporarily to test

### Still Not Working?
Use browser dev tools instead:
1. Run `npm run dev` (regular server)
2. Open Chrome/Edge
3. Press `F12` → Click device icon (📱)
4. Select a mobile device preset

---

**Example IP addresses you might see:**
- `192.168.1.100`
- `192.168.0.105`
- `10.0.0.50`
- `172.20.10.2`

Just replace `YOUR_IP_ADDRESS` with the actual number you find!
