# 📱 Mobile Testing Guide

## Quick Start

### Step 1: Get Your Local IP Address
```bash
npm run ip
```
This will show you all available local IP addresses.

### Step 2: Start Development Server for Mobile Access
```bash
npm run dev:mobile
```
This starts the server accessible from other devices on your network.

### Step 3: Access on Mobile Device
1. Make sure your mobile device is on the **same Wi-Fi network** as your computer
2. Open a browser on your mobile device
3. Enter the URL shown by `npm run ip` (e.g., `http://192.168.1.100:3000`)

## Alternative Methods

### Method 1: Browser Dev Tools (Quick Test)
1. Run `npm run dev`
2. Open Chrome/Edge and press `F12` (or `Cmd+Option+I` on Mac)
3. Click the device toggle icon (📱) or press `Ctrl+Shift+M`
4. Select a device preset or set custom dimensions
5. Test all mobile features

### Method 2: ngrok (Access from Anywhere)
```bash
# Install ngrok: https://ngrok.com/download
npm run dev
# In another terminal:
ngrok http 3000
# Use the ngrok URL on any device, anywhere
```

### Method 3: Deploy to Production
Deploy to Vercel/Netlify for real-world testing:
```bash
npm run build
# Then deploy to your hosting service
```

## Testing Checklist

### Navigation
- [ ] Hamburger menu opens/closes smoothly
- [ ] Bottom navigation bar appears on mobile
- [ ] All menu items are accessible
- [ ] Active states work correctly

### Features
- [ ] "Deliver with YumCart" accessible in mobile menu
- [ ] "Go Premium" CTA visible in mobile menu
- [ ] Premium badge shows in menu header
- [ ] User name visible in menu
- [ ] Cart badge shows correct item count

### Interactions
- [ ] Touch targets are at least 44px
- [ ] Buttons respond to touch with visual feedback
- [ ] No accidental clicks
- [ ] Smooth animations and transitions

### Layout
- [ ] No horizontal scrolling
- [ ] Text is readable (minimum 16px)
- [ ] Images load properly
- [ ] Forms are mobile-friendly
- [ ] Cards and grids are responsive

### Performance
- [ ] Page loads quickly
- [ ] Animations are smooth
- [ ] No lag when scrolling
- [ ] Images are optimized

## Troubleshooting

### Can't Connect from Mobile Device

**Problem**: Mobile device can't access `http://YOUR_IP:3000`

**Solutions**:
1. Check both devices are on the same Wi-Fi network
2. Verify firewall allows port 3000:
   - Mac: System Settings → Firewall → Options
   - Windows: Windows Defender Firewall → Allow an app
3. Try using `npm run dev:mobile` instead of `npm run dev`
4. Check your router settings (some routers block device-to-device communication)

### Features Not Working

**Problem**: Mobile features don't appear or work incorrectly

**Solutions**:
1. Clear browser cache on mobile device
2. Hard refresh: `Ctrl+Shift+R` (or `Cmd+Shift+R` on Mac)
3. Check browser console for errors
4. Ensure all dependencies are installed: `npm install`
5. Try a different browser (Chrome, Safari, Firefox)

### Server Not Starting

**Problem**: `npm run dev` fails

**Solutions**:
1. Check if port 3000 is already in use:
   ```bash
   lsof -i :3000  # Mac/Linux
   netstat -ano | findstr :3000  # Windows
   ```
2. Kill the process or use a different port:
   ```bash
   PORT=3001 npm run dev
   ```
3. Reinstall dependencies:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

## Mobile-Specific Features to Test

### 1. Mobile Menu
- Tap hamburger icon (☰) in top-left
- Menu should slide in from left
- All navigation items should be accessible
- Premium badge should be visible
- User info should display correctly

### 2. Bottom Navigation
- Should appear at bottom of screen
- Icons should be clear and touchable
- Active state should highlight current page
- Cart badge should show item count
- Should hide on checkout/driver pages

### 3. Touch Interactions
- All buttons should have visual feedback when tapped
- Cards should respond to touch
- Quantity controls should be easy to use
- Swipe gestures should work (if implemented)

### 4. Responsive Layouts
- Hero section should fit mobile screen
- Restaurant cards should stack properly
- Category grid should show 2 columns on mobile
- Cart should stack order summary below items
- Checkout should have full-width buttons

## Recommended Test Devices

### iOS
- iPhone SE (small screen)
- iPhone 14/15 (standard)
- iPhone 14/15 Pro Max (large screen)
- iPad (tablet)

### Android
- Small phone (360px width)
- Standard phone (375-414px width)
- Large phone (428px+ width)
- Tablet (768px+ width)

## Performance Tips

1. **Use Chrome DevTools Performance Tab**: Record and analyze mobile performance
2. **Test on Real Devices**: Emulators don't always match real device performance
3. **Check Network Throttling**: Test on slow 3G to see real-world performance
4. **Monitor Bundle Size**: Use `npm run build` to see bundle sizes

## Next Steps

After testing:
1. Fix any issues found
2. Optimize performance if needed
3. Test on multiple devices
4. Get user feedback
5. Deploy to production

---

**Need Help?** Check the main README.md or open an issue.
