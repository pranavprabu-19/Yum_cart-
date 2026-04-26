# ✅ Mobile Testing Checklist

## Pre-Testing Setup

### 1. Verify Database is Seeded
```bash
npm run check-users
```
This will show all available test accounts. If no users found, run:
```bash
npx prisma db seed
```

### 2. Start Mobile Server
```bash
npm run dev:mobile
```

### 3. Get Your IP Address
- **Mac:** `ipconfig getifaddr en0`
- **Windows:** `ipconfig` (look for IPv4 Address)
- **Linux:** `hostname -I | awk '{print $1}'`

### 4. Access on Mobile
Open browser on phone: `http://YOUR_IP:3000`

---

## Login Test

- [ ] Navigate to `/login` page
- [ ] Enter email: `test@yumcart.com`
- [ ] Enter password: `password`
- [ ] Click "Sign In"
- [ ] Successfully logged in
- [ ] Redirected to home page

---

## Mobile Navigation Test

### Hamburger Menu
- [ ] Hamburger icon visible in navbar (top-left)
- [ ] Tap opens menu smoothly
- [ ] Menu slides in from left
- [ ] All menu items visible
- [ ] User name/email shown in menu header
- [ ] Premium badge visible (if applicable)
- [ ] "Deliver with YumCart" link works
- [ ] "Go Premium" CTA visible (if not premium)
- [ ] All navigation links work
- [ ] Sign out button works
- [ ] Tap outside closes menu
- [ ] X button closes menu

### Bottom Navigation
- [ ] Bottom nav bar visible on mobile
- [ ] 5 icons visible: Home, Search, Cart, Orders, Profile
- [ ] Active page highlighted
- [ ] Cart badge shows item count
- [ ] All icons are tappable
- [ ] Smooth transitions between pages
- [ ] Hidden on checkout/driver pages

---

## Feature Accessibility Test

### All Desktop Features Available on Mobile
- [ ] "Deliver with YumCart" accessible (in mobile menu)
- [ ] "Go Premium" accessible (in mobile menu)
- [ ] Premium badge visible (in menu header)
- [ ] User name visible (in menu header)
- [ ] All profile features accessible
- [ ] All navigation items accessible
- [ ] Cart functionality works
- [ ] Checkout works
- [ ] Order tracking works

---

## Touch Interactions Test

### Button Sizes
- [ ] All buttons are at least 44px tall/wide
- [ ] Quantity controls easy to tap
- [ ] Add to cart buttons easy to tap
- [ ] Navigation buttons easy to tap
- [ ] Form inputs easy to tap

### Visual Feedback
- [ ] Buttons show visual feedback on tap
- [ ] Cards respond to touch
- [ ] Smooth animations
- [ ] No lag or jank
- [ ] Loading states visible

### Gestures
- [ ] Scroll works smoothly
- [ ] No accidental clicks
- [ ] Touch targets don't overlap
- [ ] Swipe gestures work (if implemented)

---

## Layout & Responsiveness Test

### Home Page
- [ ] Hero section fits mobile screen
- [ ] Text is readable (minimum 16px)
- [ ] Search bar usable on mobile
- [ ] Category grid shows 2 columns
- [ ] Restaurant cards stack properly
- [ ] No horizontal scrolling

### Restaurant Page
- [ ] Menu items display correctly
- [ ] Add to cart buttons accessible
- [ ] Delivery estimate visible
- [ ] Images load properly

### Cart Page
- [ ] Items display correctly
- [ ] Quantity controls work
- [ ] Order summary stacks below items
- [ ] Checkout button accessible
- [ ] Total price visible

### Checkout Page
- [ ] Address input usable
- [ ] Payment methods selectable
- [ ] Full-width buttons
- [ ] Order summary visible
- [ ] Place order button accessible

### Profile Page
- [ ] Navigation tabs scrollable (horizontal)
- [ ] All profile sections accessible
- [ ] Settings work
- [ ] Wallet accessible
- [ ] Orders list works

---

## Performance Test

- [ ] Page loads quickly (< 3 seconds)
- [ ] Images load progressively
- [ ] Animations are smooth (60fps)
- [ ] No lag when scrolling
- [ ] No memory leaks
- [ ] Works on slow 3G connection

---

## Browser Compatibility Test

Test on:
- [ ] Chrome (Android)
- [ ] Safari (iOS)
- [ ] Firefox (Android)
- [ ] Samsung Internet

---

## Device Size Test

Test on different screen sizes:
- [ ] Small phone (iPhone SE - 375px)
- [ ] Standard phone (iPhone 14 - 390px)
- [ ] Large phone (iPhone 14 Pro Max - 428px)
- [ ] Tablet (iPad - 768px+)

---

## Common Issues to Check

- [ ] No console errors
- [ ] No network errors
- [ ] Forms submit correctly
- [ ] Images don't break layout
- [ ] Text doesn't overflow
- [ ] Buttons aren't cut off
- [ ] Navigation works on all pages
- [ ] Back button works
- [ ] Refresh doesn't break state

---

## Premium Features Test

- [ ] Premium badge visible in menu
- [ ] Premium benefits shown in checkout
- [ ] Free delivery applied (if premium)
- [ ] Priority delivery option visible
- [ ] Loyalty points displayed correctly

---

## Final Checklist

- [ ] All features work on mobile
- [ ] No features hidden unnecessarily
- [ ] Touch interactions feel natural
- [ ] Layout is optimized for small screens
- [ ] Performance is acceptable
- [ ] User experience is smooth

---

## Issues Found?

Document any issues:
1. What page/feature
2. What device/browser
3. Steps to reproduce
4. Expected vs actual behavior

---

**Happy Testing!** 🎉
