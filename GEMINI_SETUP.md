# 🤖 Gemini AI Chatbot Setup Guide

## ✨ What's Changed

The RescueAI chatbot is now **powered by Google's Gemini AI** instead of simple rule-based responses!

### Features:
- 🧠 **Natural Language Understanding** - Understands context and nuance
- 💡 **Intelligent Recommendations** - Provides expert emergency response guidance  
- 🚀 **Real-time Responses** - Instant AI-generated advice
- 🎯 **Emergency-Focused** - Trained context for incident analysis, risk assessment, protocols
- 🔄 **Fallback Support** - Works without API key (limited functionality)

---

## 🔑 Getting Started

### Step 1: Get Your Gemini API Key

1. Go to **[Google AI Studio](https://makersuite.google.com/app/apikey)**
2. Click **"Create API Key"**
3. Select or create a project
4. Copy your API key

### Step 2: Configure Backend

#### Option A: Using .env File (Recommended)

1. Create `.env` file in `d:\resqon\backend\`:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

2. Save the file

#### Option B: Set Environment Variable

**Windows PowerShell:**
```powershell
$env:GEMINI_API_KEY = "your_api_key_here"
```

**Windows Command Prompt:**
```cmd
set GEMINI_API_KEY=your_api_key_here
```

### Step 3: Install Dependencies

```powershell
cd d:\resqon\backend
pip install -r app/requirements.txt
```

This installs:
- `google-generativeai` - Gemini API client
- `python-dotenv` - Environment variable management

### Step 4: Restart Backend

```powershell
cd d:\resqon\backend
& d:\resqon\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

You'll see in the console:
```
INFO:     Application startup complete.
```

---

## 🧪 Testing the Chatbot

### Debug Mode

View API logs:
1. Send a message in the chatbot
2. Backend console will show:
   ```
   Gemini API response: {response_text}
   ```

### Example Queries

Try asking the chatbot:

1. **Incident Analysis**
   - "Analyze a multi-vehicle highway accident with 5 people injured"
   - "Risk assessment for fire in commercial building"
   
2. **Emergency Protocols**
   - "What's the best response to a medical emergency?"
   - "How should we triage victims?"
   
3. **Resource Optimization**
   - "How to allocate resources for this incident?"
   - "What's the optimal dispatch route?"

4. **Risk Prediction**
   - "Predict risks during severe weather"
   - "Hazard assessment for hazmat incident"

---

## ⚙️ Backend Integration

### Chatbot Endpoint

**POST** `/api/llm/chat`

Request:
```json
{
  "message": "How to handle a car accident?",
  "context": "emergency_response"
}
```

Response:
```json
{
  "response": "For vehicle accidents: 1) Ensure scene safety...",
  "context": "emergency_response",
  "model": "Gemini Pro",
  "timestamp": "2026-03-13T10:30:00"
}
```

### System Prompt

The chatbot uses this system context:
```
You are an expert AI emergency response assistant for RescueAI.
Your role is to help rescue coordinators, administrators, and 
emergency personnel with:
- Incident analysis and severity assessment
- Resource allocation optimization
- Risk prediction and hazard evaluation
- Response protocol recommendations
- Best practices for emergency situations

Be concise, actionable, and professional.
```

---

## 📊 Frontend Changes

### Chatbot Component Updates

**Location:** `d:\resqon\frontend\src\components\Chatbot.tsx`

**Visual Changes:**
- Button color changed from red to **purple** (gradient)
- Header shows **"🤖 Gemini Assistant"**
- Model name displayed with each response
- Enhanced UI with better message formatting

**New Features:**
- Displays which AI model generated response
- Improved message history formatting
- Better placeholder text suggestions
- Enhanced loading animation

---

## 🚨 Troubleshooting

### Issue: "Gemini API not configured" warning

**Solution:** Set your `GEMINI_API_KEY` environment variable:
```powershell
$env:GEMINI_API_KEY = "your_key"
uvicorn app.main:app --reload
```

### Issue: Slow responses

**Possible causes:**
- Network latency
- API rate limiting (free tier limit: 60 requests/minute)
- Large message payloads

**Solution:**
- Check your internet connection
- Wait a moment and retry
- Consider upgrading Gemini API plan

### Issue: Responses not appearing

**Debug steps:**
1. Check browser console (F12) for errors
2. Check backend console for Gemini API logs
3. Verify API key is correct
4. Restart backend service

### Issue: "Failed to fetch" error

**Solution:**
- Ensure backend is running on `http://localhost:8000`
- Check CORS is enabled
- Verify no firewall blocking requests

---

## 📈 API Quota & Limits

**Free Tier:**
- 60 requests per minute
- 1.5 million requests per day

**For more:**
- Visit [Google AI Studio Billing](https://makersuite.google.com/app/settings)
- Enable billing for higher limits

---

## 🎯 Production Deployment

When deploying to production:

1. **Use environment variables** (never hardcode keys):
   ```bash
   export GEMINI_API_KEY="prod_key_here"
   ```

2. **Use secrets management** (AWS Secrets Manager, Azure Key Vault, etc.)

3. **Implement rate limiting** to protect API quota

4. **Add monitoring** for API failures

5. **Use caching** for common queries

---

## ✅ Verification Checklist

- [ ] Gemini API key obtained from Google AI Studio
- [ ] `.env` file created with API key
- [ ] `python-dotenv` installed (`pip install python-dotenv`)
- [ ] `google-generativeai` installed (`pip install google-generativeai`)
- [ ] Backend restarted after installing packages
- [ ] Frontend rebuilt (`npm run build`)
- [ ] Chatbot button visible (✨ emoji, purple color)
- [ ] First message shows Gemini branding
- [ ] Test message returns response from Gemini

---

## 📚 Resources

- [Google AI Studio](https://makersuite.google.com/app/apikey)
- [Google Generative AI Python SDK](https://github.com/google/generative-ai-python)
- [Gemini API Documentation](https://ai.google.dev/)
- [RescueAI Documentation](../README.md)

---

**Status: ✅ Gemini Integration Complete**

The chatbot is now ready to provide intelligent, context-aware emergency response guidance! 🚀
