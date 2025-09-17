# 🔔 Hireflix Webhook Setup Guide

## 🎯 **Purpose**
The webhook automatically detects when candidates complete their video interviews in Hireflix and triggers the following actions:
1. Updates candidate status in Manatal
2. Creates shareable interview link
3. Sends completion email to candidate
4. Redirects candidate back to confirmation page
5. Notifies admin team

---

## 🔧 **Webhook Configuration**

### **Step 1: Access Hireflix Dashboard**
1. Login to https://app.hireflix.com
2. Navigate to **Settings** → **Webhooks**
3. Click **"Add New Webhook"**

### **Step 2: Configure Webhook URL**
```
Webhook URL: http://localhost:3000/api/webhooks/hireflix
Method: POST
Events: interview.finish
```

### **Step 3: Production Setup**
For production, replace `localhost:3000` with your actual domain:
```
Production URL: https://yourdomain.com/api/webhooks/hireflix
```

---

## 📡 **Webhook Events**

### **Supported Events**
- ✅ `interview.finish` - When candidate completes video interview
- ℹ️ Other events are ignored

### **Payload Structure**
```json
{
  "event": "interview.finish",
  "interview": {
    "id": "interview_123456",
    "candidate": {
      "name": "John Doe",
      "email": "john@example.com"
    },
    "position": {
      "id": "position_789",
      "name": "Operations Internship"
    },
    "status": "completed",
    "completed_at": "2024-01-15T10:30:00Z",
    "video_url": "https://hireflix.com/video/123",
    "share_url": "https://hireflix.com/share/123"
  },
  "external_id": "manatal_candidate_456"
}
```

---

## 🔄 **Automated Workflow**

### **When Interview Completes:**
1. **Webhook Triggered** → Hireflix sends notification
2. **Candidate Lookup** → Find candidate by external_id or email
3. **Shareable Link** → Create public link for interview video
4. **Manatal Update** → Add interview completion status and link
5. **Email Notification** → Send branded completion email
6. **Admin Alert** → Notify recruitment team
7. **Redirect Ready** → Confirmation page URL generated

### **Enhanced Tracking**
- **External ID**: Manatal candidate ID passed to Hireflix
- **Email Matching**: Fallback lookup by candidate email
- **Status Updates**: Real-time status in both systems
- **Link Generation**: Automatic shareable interview links

---

## 🧪 **Testing the Webhook**

### **Test Webhook Endpoint**
```bash
# Test webhook accessibility
curl -X GET http://localhost:3000/api/webhooks/hireflix

# Expected response:
{
  "webhook": "Hireflix Interview Completion Handler",
  "events": ["interview.finish"],
  "description": "Handles completed interview notifications from Hireflix",
  "actions": [
    "Creates shareable link for interview",
    "Updates Manatal candidate record", 
    "Sends admin notification"
  ],
  "setup": {
    "url": "http://localhost:3000/api/webhooks/hireflix",
    "method": "POST",
    "events": ["interview.finish"]
  }
}
```

### **Simulate Webhook Event**
```bash
# Test interview completion
curl -X POST http://localhost:3000/api/webhooks/hireflix \
  -H "Content-Type: application/json" \
  -d '{
    "event": "interview.finish",
    "interview": {
      "id": "test_interview_123",
      "candidate": {
        "name": "Test Candidate",
        "email": "test@example.com"
      },
      "position": {
        "id": "68bebf34f645b450b7944dbb",
        "name": "Operations Internship"
      },
      "status": "completed",
      "completed_at": "2024-01-15T10:30:00Z"
    },
    "external_id": "test_candidate_456"
  }'
```

---

## 🔗 **Integration Benefits**

### **For Candidates**
- **Automatic Processing**: No manual steps after interview
- **Instant Confirmation**: Immediate email notification
- **Seamless Return**: Direct link back to confirmation page
- **Status Transparency**: Clear next steps communication

### **For Recruiters**
- **Real-time Updates**: Instant notification of completions
- **Automated Workflow**: No manual status tracking needed
- **Shareable Links**: Easy access to interview videos
- **Centralized Data**: All information updated in Manatal

### **For System**
- **Reliability**: Webhook ensures no missed completions
- **Scalability**: Handles multiple simultaneous interviews
- **Traceability**: Complete audit trail of all events
- **Integration**: Seamless connection between all systems

---

## 🛠️ **Troubleshooting**

### **Common Issues**

**Webhook Not Receiving Events**
- ✅ Check webhook URL is accessible from internet
- ✅ Verify HTTPS for production (required by Hireflix)
- ✅ Confirm webhook is enabled in Hireflix dashboard
- ✅ Check server logs for incoming requests

**Candidate Not Found**
- ✅ Verify external_id is being passed correctly
- ✅ Check email matching logic
- ✅ Ensure candidate exists in Manatal
- ✅ Review candidate creation process

**Email Not Sending**
- ✅ Check Resend API key configuration
- ✅ Verify email API is working independently
- ✅ Check candidate email address validity
- ✅ Review email service logs

### **Debug Mode**
Enable detailed logging by checking server console:
```bash
# Watch webhook logs
tail -f server.log | grep "Webhook:"
```

---

## 🚀 **Production Deployment**

### **Security Considerations**
- **HTTPS Required**: Hireflix requires HTTPS for webhooks
- **Webhook Validation**: Consider adding signature verification
- **Rate Limiting**: Implement webhook rate limiting
- **Error Handling**: Robust error handling and retries

### **Monitoring**
- **Webhook Health**: Monitor webhook endpoint availability
- **Processing Time**: Track webhook processing duration
- **Success Rate**: Monitor successful vs failed webhook events
- **Alert System**: Set up alerts for webhook failures

### **Scaling**
- **Queue System**: Consider queue for high-volume processing
- **Database**: Replace in-memory storage with persistent database
- **Caching**: Cache frequently accessed data
- **Load Balancing**: Distribute webhook processing load

---

## 📊 **Webhook Analytics**

### **Key Metrics to Track**
- **Completion Rate**: % of interviews completed vs started
- **Processing Time**: Average webhook processing duration
- **Email Delivery**: Success rate of completion emails
- **Error Rate**: Failed webhook processing attempts

### **Success Indicators**
- ✅ **Webhook Response Time**: < 2 seconds
- ✅ **Email Delivery**: > 95% success rate
- ✅ **Manatal Updates**: 100% success rate
- ✅ **Error Rate**: < 1% failed processing

---

## 🎉 **Webhook System Ready!**

Your webhook system is now configured to:
- ✅ **Automatically detect** interview completions
- ✅ **Update both systems** in real-time
- ✅ **Send branded emails** to candidates
- ✅ **Notify admin team** of completions
- ✅ **Provide seamless experience** from start to finish

**The recruitment process is now fully automated!** 🚀
