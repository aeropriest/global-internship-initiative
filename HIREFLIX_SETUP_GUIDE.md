# Hireflix Integration Setup Guide

## Current Status
✅ **Manatal Integration**: Working perfectly  
⚠️ **Hireflix Integration**: Ready for testing with real API key

## How to Test Hireflix Integration

### Step 1: Get Your Hireflix API Key
1. **Sign up/Login** to your Hireflix account at https://app.hireflix.com
2. **Navigate to Settings** → API Keys
3. **Generate a new API key**
4. **Copy the API key** (it will look something like: `hf_1234567890abcdef...`)

### Step 2: Set Environment Variable
Add your Hireflix API key to your environment:

```bash
# Option 1: Set for current session
export HIREFLIX_API_KEY="your-actual-api-key-here"

# Option 2: Add to your .env.local file
echo "HIREFLIX_API_KEY=your-actual-api-key-here" >> .env.local

# Option 3: Add to your shell profile (permanent)
echo 'export HIREFLIX_API_KEY="your-actual-api-key-here"' >> ~/.zshrc
source ~/.zshrc
```

### Step 3: Create a Position in Hireflix
Before testing, you need at least one active position:

1. **Login to Hireflix dashboard**
2. **Create a new position** (e.g., "Golf Operations Intern", "Hospitality Trainee")
3. **Make sure the position is ACTIVE** (not archived)
4. **Note the position name** for verification

### Step 4: Test the API Connection
Run the test script to verify everything works:

```bash
# Test with your real API key
node test-hireflix-real-api.js
```

Expected output when working:
```
✅ Authentication successful!
✅ Found X positions
✅ Candidate invited successfully!
🆔 Interview ID: 12345
🔗 Interview URL: https://app.hireflix.com/interview/12345
```

### Step 5: Test the Full Application
1. **Restart your Next.js server** (to pick up environment variables):
   ```bash
   npm run dev
   ```

2. **Submit a test application** through the web form

3. **Check the console logs** - you should see:
   ```
   🔑 Hireflix: Using real API integration
   📋 Hireflix: Fetching available positions...
   🎯 Hireflix: Using position: Your Position Name
   ✅ Hireflix: Interview created successfully!
   ```

4. **Verify in Hireflix dashboard** - the candidate should appear in your interviews

## What Happens Without API Key

If no API key is set, the system gracefully falls back to mock responses:

```json
{
  "interview_id": "hf_mock_1234567890",
  "interview_url": "https://app.hireflix.com/interview/1234567890",
  "status": "mock_pending",
  "note": "This is a mock response. Set HIREFLIX_API_KEY to enable real integration."
}
```

## Error Handling

The integration handles common scenarios:

- **No API Key**: Falls back to mock response
- **API Errors**: Falls back to mock with error details
- **Duplicate Invites**: Returns existing interview status
- **No Positions**: Clear error message

## Testing Scenarios

### Scenario 1: First Time Setup
```bash
# Without API key
node test-hireflix-real-api.js
# Expected: Shows setup instructions

# With API key but no positions
HIREFLIX_API_KEY="your-key" node test-hireflix-real-api.js
# Expected: Shows "create position" message
```

### Scenario 2: Working Integration
```bash
# With API key and positions
HIREFLIX_API_KEY="your-key" node test-hireflix-real-api.js
# Expected: Creates real interview
```

### Scenario 3: Duplicate Candidate
```bash
# Run the same test twice
HIREFLIX_API_KEY="your-key" node test-hireflix-real-api.js
# Expected: Second run shows "already invited" status
```

## Troubleshooting

### Common Issues

1. **"Authentication failed"**
   - Check your API key is correct
   - Ensure it's properly set in environment

2. **"No active positions found"**
   - Create a position in Hireflix dashboard
   - Make sure it's not archived

3. **"Candidate already invited"**
   - This is normal behavior
   - Use different email for testing

4. **Network errors**
   - Check internet connection
   - Verify Hireflix API is accessible

### Debug Mode
Enable detailed logging by checking browser console and server logs when submitting applications.

## Next Steps

Once working:
1. **Set up webhooks** for interview completion notifications
2. **Customize position matching** logic based on candidate role interest
3. **Add email notifications** when interviews are created
4. **Implement interview status tracking**

## API Documentation
- **Hireflix API Docs**: https://help.hireflix.com/article/c6l3n1qgrw-integrating-hireflix-in-your-ats
- **GraphQL Playground**: https://api.hireflix.com
- **Test Scripts**: `test-hireflix-real-api.js` and `test-hireflix-api.js`
