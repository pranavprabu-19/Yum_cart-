
# 📧 How to Setup Gmail for YumCart

To send real emails (Login alerts, Order confirmations), you need a **Gmail App Password**.
Using your regular password or an API Key (starting with `AIza...`) will **NOT** work.

## Step 1: Enable 2-Step Verification
1. Go to your [Google Account Security Page](https://myaccount.google.com/security).
2. Look for **"2-Step Verification"** and enable it if not already on.

## Step 2: Generate App Password
1. In the search bar at the top, type `App Passwords` and click it.
2. If asked, sign in again.
3. **App name**: Type `YumCart`.
4. Click **Create**.
5. You will see a 16-character code (e.g., `abcd efgh ijkl mnop`).

## Step 3: Update .env File
Copy that 16-character code and paste it into your `.env` file like this:

```env
EMAIL_SERVER_USER=pranavprabu325@gmail.com
EMAIL_SERVER_PASSWORD=abcd efgh ijkl mnop
```
(Spaces are allowed, or you can remove them).

## Restart Server
After updating `.env`, stop the server (`Ctrl+C`) and run `npm start` again.
