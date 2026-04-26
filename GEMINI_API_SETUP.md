# Gemini API Setup Guide

## Problem
The chatbot is showing: "I'm having trouble connecting to my brain (API Key missing or Error). Currently only keyword search works."

## Solution

### 1. Get a Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key

### 2. Add to Environment Variables

Create or update your `.env` file in the project root:

```bash
GEMINI_API_KEY=your_api_key_here
```

**Important:** 
- Never commit your `.env` file to git
- The `.env` file should already be in `.gitignore`
- Restart your development server after adding the key

### 3. Verify the Setup

After adding the key, restart your dev server:

```bash
npm run dev
```

Then test the chatbot by typing something like "I want pizza" or "Show me burgers".

### 4. Troubleshooting

#### If the error persists:

1. **Check if the key is loaded:**
   ```bash
   node check-env.js
   ```
   This should show your GEMINI_API_KEY (masked).

2. **Verify the key format:**
   - Should start with `AIza...`
   - No quotes or spaces around it
   - Should be on a single line: `GEMINI_API_KEY=AIzaSy...`

3. **Check server logs:**
   - Look for "❌ Gemini API Key missing" in your terminal
   - Check for any API error messages

4. **Test the API key directly:**
   ```bash
   node test-gemini.js
   ```

### 5. Alternative: Use Keyword Search

If you can't set up the API key right now, the chatbot will still work with keyword search:
- Try: "Idli", "Pizza", "Burger", "Dosa"
- The fallback search will find matching menu items

### 6. Model Information

The chatbot uses:
- **Model:** `gemini-2.0-flash`
- **SDK:** `@google/generative-ai`

Make sure your API key has access to Gemini 2.0 Flash model.

## Error Messages Explained

- **"API Key missing"**: `GEMINI_API_KEY` is not set in `.env`
- **"API_KEY_INVALID"**: The key is incorrect or expired
- **"QUOTA exceeded"**: You've hit the free tier limit
- **"MODEL_NOT_FOUND"**: The model name might be incorrect

## Need Help?

Check the server console for detailed error messages. The improved error handling will now show more specific issues.
