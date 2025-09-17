# 🎬 Complete Hireflix Setup Guide

## Current Status
- ✅ **API Key**: Working (`dde0fc60-bd68-4166-853e-4c852faa94db`)
- ✅ **Authentication**: Connected as Hilly (hilly@globaltalentsolutions.net)
- ⚠️ **Position**: Found but needs configuration

## 🔧 Position Configuration Required

### Current Position Details:
- **ID**: `68bebf34f645b450b7944dbb`
- **Name**: "(Write the job title here)" 
- **Description**: None
- **Status**: Not ready for invites

### Steps to Configure Position:

#### Option 1: Configure Existing Position
1. **Login to Hireflix**: https://app.hireflix.com
2. **Navigate to Positions**
3. **Edit the position** "(Write the job title here)"
4. **Update the following**:
   - Change title to something like "Global Internship Program"
   - Add a job description
   - Add interview questions (minimum 1 required)
   - Set position to active/ready

#### Option 2: Create New Position
1. **Create New Position** in Hireflix dashboard
2. **Set Title**: "Golf Operations Intern" or "Hospitality Trainee"
3. **Add Description**: Brief job description
4. **Add Questions**: 
   - "Tell us about yourself"
   - "Why are you interested in this role?"
   - "What experience do you have in hospitality/golf?"
5. **Activate Position**

## 🧪 Testing Steps

### Step 1: Configure Position (Choose Option 1 or 2 above)

### Step 2: Test API Connection
```bash
export HIREFLIX_API_KEY="dde0fc60-bd68-4166-853e-4c852faa94db"
node test-hireflix-real-api.js
```

Expected output after configuration:
```
✅ Candidate invited successfully!
🆔 Interview ID: [real_interview_id]
🔗 Interview URL: https://app.hireflix.com/interview/[real_id]
```

### Step 3: Test Full Application
1. **Submit application** through web form
2. **Check console logs** for real Hireflix integration
3. **Verify interview creation** in Hireflix dashboard
4. **Check candidate email** for interview invitation

## 🎯 Expected Behavior After Setup

### Before Position Setup (Current):
```json
{
  "interview_id": "hf_fallback_1758093564076",
  "interview_url": "https://app.hireflix.com/interview/1758093564076",
  "status": "fallback_pending",
  "error": "Position is not ready to accept invites"
}
```

### After Position Setup (Target):
```json
{
  "interview_id": "67890abcdef12345",
  "interview_url": "https://app.hireflix.com/interview/67890abcdef12345",
  "position_name": "Global Internship Program",
  "status": "invited"
}
```

## 🔍 Troubleshooting

### Common Issues:

1. **"Position is not ready to accept invites"**
   - Solution: Add interview questions to the position
   - Ensure position is active/published

2. **"No active positions found"**
   - Solution: Create a new position or unarchive existing ones

3. **Authentication errors**
   - Solution: Verify API key is correct and active

### Debug Commands:

```bash
# Check positions
curl -X POST https://api.hireflix.com/me \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: dde0fc60-bd68-4166-853e-4c852faa94db" \
  -d '{"query":"query { positions { id name archived } }"}'

# Check specific position
curl -X POST https://api.hireflix.com/me \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: dde0fc60-bd68-4166-853e-4c852faa94db" \
  -d '{"query":"query { position(id: \"68bebf34f645b450b7944dbb\") { id name description } }"}'
```

## 🚀 Next Steps

1. **Configure Position** (5 minutes)
2. **Test Integration** (2 minutes)
3. **Verify End-to-End** (3 minutes)
4. **Production Ready!** 🎉

Once configured, your application will:
- ✅ Create real candidates in Manatal
- ✅ Send real interview invitations via Hireflix
- ✅ Provide complete audit trail with logging
- ✅ Handle all error scenarios gracefully

## 📞 Support

If you need help with Hireflix configuration:
- **Hireflix Support**: Available in their dashboard
- **API Documentation**: https://help.hireflix.com/article/c6l3n1qgrw-integrating-hireflix-in-your-ats
- **Test Scripts**: Use the provided test scripts for debugging
