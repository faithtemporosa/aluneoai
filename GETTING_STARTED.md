# 🚀 AgencyOS AI - Getting Started Guide

Welcome to your autonomous AI marketing agency! This guide will help you get up and running in minutes.

---

## ⚡ Quick Start (5 Minutes)

### 1. Add Your API Keys

Open `.env.local` and add your AI provider keys:

```env
# Required for AI agents to function
OPENAI_API_KEY=sk-proj-your-key-here
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here

# Optional - for lead scraping (uses mock data without it)
APIFY_API_TOKEN=your-token-here
```

**Where to get keys:**
- OpenAI: https://platform.openai.com/api-keys
- Anthropic: https://console.anthropic.com/settings/keys
- Apify: https://console.apify.com/account/integrations

### 2. Start the Development Server

```bash
npm run dev
```

Visit: http://localhost:3000

### 3. Create Your Account

1. Click "Sign Up" in the top right
2. Enter your email and password
3. Check your email for verification (if email is configured)
4. Log in to your dashboard

---

## 📊 Understanding the Dashboard

When you first log in, you'll see:

### Agency Health Score
- **Overall score (0-100)**: How well your agency is operating
- **Automation Rate**: Percentage of actions running automatically
- **Lead Quality**: Average score of your leads
- **Response Time**: How quickly AI responds to emails
- **Content Consistency**: How regularly content is published

### AI Actions Summary
- **Auto-executed**: Actions the AI completed without approval
- **Pending review**: Actions waiting for your decision
- **Approved**: Actions you approved and executed

### Review Queue
**This is where you supervise the AI**

When the AI wants to do something that requires approval, it appears here:
- 🟢 **Low risk** → Usually safe to approve
- 🟡 **Medium risk** → Review carefully before approving
- 🔴 **High risk** → Requires your careful attention

**For each action, you can:**
- ✅ **Approve** → AI executes the action
- ❌ **Reject** → AI doesn't do it

---

## 🎯 Core Workflows

### Workflow 1: Lead Scoring

**Automatic lead qualification and routing**

1. **Add leads** via the Leads page
2. **AI automatically scores** each lead (0-100)
3. **Classification**:
   - 70-100: Hot lead (ready to contact)
   - 40-69: Warm lead (needs nurturing)
   - 0-39: Cold lead (research needed)

**Try it:**
```bash
curl -X POST http://localhost:3000/api/ai/score-lead \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"leadId": "your-lead-id"}'
```

**What happens:**
1. AI analyzes lead data
2. Scores based on:
   - Email quality (business vs. personal)
   - Company presence
   - Website quality
   - Location
   - Profile completeness
3. Updates lead with score and status
4. Logs action in review queue (if needed)
5. Emits event for other modules

### Workflow 2: Email Classification

**Automatic email triage and response**

1. **Email arrives** (webhook or manual input)
2. **AI classifies**:
   - Category: lead, client, support, spam, campaign
   - Sentiment: positive, neutral, negative, urgent
   - Opportunity: revenue potential detected
3. **AI generates suggested reply**
4. **Decision**:
   - Support queries: Auto-reply (if configured)
   - Sales opportunities: Sends to review queue
   - Complaints: Always requires review

**Try it:**
```bash
curl -X POST http://localhost:3000/api/ai/classify-email \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "senderEmail": "john@company.com",
    "senderName": "John Doe",
    "subject": "Question about pricing",
    "emailBody": "I am interested in your services. Can you send pricing?"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": {
    "category": "lead",
    "sentiment": "positive",
    "summary": "Potential customer asking about pricing",
    "suggestedReply": "Thank you for your interest! We'd love to discuss...",
    "requiresReview": true
  }
}
```

### Workflow 3: Content Generation

**Automatic social media content creation**

1. **AI generates content ideas** for the week
2. **Creates platform-specific posts**:
   - Instagram: Visual-focused, hashtags
   - LinkedIn: Professional, insights
   - Twitter: Concise, punchy
   - TikTok: Short, engaging
   - Facebook: Story-driven
3. **Schedules at optimal times**
4. **Sends to review queue** before publishing

**Try it:**
```bash
# Generate a single Instagram post
curl -X POST http://localhost:3000/api/ai/generate-content \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "action": "generate",
    "platform": "instagram",
    "topic": "AI automation for agencies"
  }'

# Generate daily content for all platforms
curl -X POST http://localhost:3000/api/ai/generate-content \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "action": "daily",
    "platforms": ["instagram", "linkedin", "twitter"]
  }'

# Get content ideas
curl -X POST http://localhost:3000/api/ai/generate-content \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"action": "ideas"}'
```

---

## 🎛️ Configuration & Settings

### Auto Mode vs. Review Mode

**Auto Mode** (🟢):
- AI executes immediately
- Low-risk actions only
- Examples:
  - Lead scoring
  - Email classification
  - Content idea generation
  - Task creation

**Review Mode** (🟡):
- AI proposes, you approve
- Medium/high-risk actions
- Examples:
  - First-time cold outreach
  - Client email replies
  - Financial transactions
  - Budget adjustments

**Blocked Mode** (🔴):
- Requires manual override
- Critical actions
- Examples:
  - Large financial decisions (>$5,000)
  - Legal matters
  - Brand crisis management

### Risk Levels

The Decision Engine assesses risk based on:
- **Financial impact**: Amount of money involved
- **Relationship status**: New vs. existing contact
- **Sentiment**: Negative sentiment = higher risk
- **Keywords**: Legal, crisis, urgent, etc.

### Customizing Risk Thresholds

Edit `lib/orchestrator/decision-engine.ts`:

```typescript
// Example: Change max auto-spend
const maxAutoSpend = userConfig?.maxAutoSpend || 500 // Change 500 to your limit
```

---

## 📧 Setting Up Email Integration

To enable automatic email classification:

### Option 1: Email Webhook (Recommended)

1. **Set up email forwarding** to a webhook URL
2. **Create webhook endpoint** (or use existing)
3. **Configure to call** `/api/ai/classify-email`

### Option 2: Manual Entry

Use the Inbox page to manually paste emails for classification.

### Option 3: Email API Integration

Integrate with:
- Gmail API
- Outlook API
- SendGrid Inbound Parse
- Mailgun Routes

---

## 📅 Automating Content Creation

### Daily Content Generation

**Option 1: Cron Job (Recommended)**

Add to `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/cron/daily-content",
    "schedule": "0 6 * * *"
  }]
}
```

**Option 2: Manual Trigger**

Run daily via dashboard or API call.

**Option 3: Scheduled Script**

```bash
# Add to crontab
0 6 * * * curl -X POST http://localhost:3000/api/ai/generate-content \
  -H "Content-Type: application/json" \
  -d '{"action":"daily","platforms":["instagram","linkedin","twitter"]}'
```

---

## 🔄 Event-Driven Automation

AgencyOS uses events to trigger cross-module actions:

### Example Flow: Lead Reply

1. **Lead replies to email** → Event: `lead.replied`
2. **Inbox module** processes reply
3. **Event triggers**:
   - Task: "Follow up with John"
   - Lead: Status → "engaged"
   - Content: Add to nurture sequence
   - Finance: Log opportunity value

### Available Events

```typescript
// Lead events
lead.created, lead.scored, lead.contacted, lead.replied

// Inbox events
inbox.received, inbox.classified, inbox.replied, inbox.opportunity

// Content events
content.generated, content.published, content.high_engagement

// Finance events
finance.transaction, finance.budget_exceeded, finance.roi_calculated

// Task events
task.created, task.completed, task.overdue

// Campaign events
campaign.launched, campaign.underperforming
```

---

## 🧪 Testing Your Setup

### 1. Test Lead Scoring

```bash
# Add a test lead first, then:
curl -X POST http://localhost:3000/api/ai/score-lead \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"leadId": "your-test-lead-id"}'
```

**Expected**: Lead gets scored, enrichment data added, action logged

### 2. Test Email Classification

```bash
curl -X POST http://localhost:3000/api/ai/classify-email \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "senderEmail": "test@example.com",
    "subject": "Help needed",
    "emailBody": "I need help with your product"
  }'
```

**Expected**: Email classified as "support", auto-reply generated

### 3. Test Content Generation

```bash
curl -X POST http://localhost:3000/api/ai/generate-content \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"action":"generate","platform":"twitter"}'
```

**Expected**: Twitter-formatted post generated with hashtags

### 4. Check Review Queue

Visit: http://localhost:3000

**Expected**: See any actions that need review

---

## 🎨 Customizing the UI

### Brand Colors

Edit `app/globals.css`:

```css
:root {
  --primary: oklch(0.488 0.243 264.376); /* Your brand color */
}
```

### Module Colors

Edit `components/dashboard/review-queue.tsx`:

```typescript
const moduleColors: Record<string, string> = {
  leads: 'bg-blue-100 text-blue-700', // Change to your colors
  // ... other modules
}
```

---

## 📊 Monitoring & Analytics

### Daily Summary (Coming Soon)

The AI will email you a daily summary:
- Actions taken
- Items needing review
- Key metrics
- Recommendations

### Viewing Action History

```bash
curl http://localhost:3000/api/ai/actions?type=recent&limit=50
```

### Getting Stats

```bash
curl http://localhost:3000/api/ai/actions?type=stats&period=week
```

---

## 🐛 Troubleshooting

### AI Actions Not Appearing

**Check:**
1. Are API keys set in `.env.local`?
2. Is the database connected?
3. Are there errors in console?

**Fix:**
```bash
# Test database connection
npx tsx scripts/test-connection.ts
```

### Lead Scoring Not Working

**Check:**
1. OpenAI API key valid?
2. Lead has required fields?

**Debug:**
```typescript
// Add console.log in lib/agents/lead-scoring-agent.ts
console.log('Scoring lead:', leadData)
```

### Content Generation Fails

**Check:**
1. OpenAI API key has credits?
2. Platform name is valid?

**Fallback:**
System uses fallback content if API fails.

---

## 🚀 Next Steps

### Phase 1: Core Setup (This Week)
- [ ] Add API keys
- [ ] Create test account
- [ ] Test each AI agent
- [ ] Configure risk thresholds
- [ ] Customize brand colors

### Phase 2: Integration (Next Week)
- [ ] Set up email forwarding
- [ ] Configure content scheduling
- [ ] Connect social media accounts
- [ ] Set up daily summaries
- [ ] Test end-to-end workflows

### Phase 3: Optimization (Ongoing)
- [ ] Monitor automation rate
- [ ] Adjust risk thresholds
- [ ] Train AI on your brand voice
- [ ] Add custom agents
- [ ] Scale to production

---

## 💡 Pro Tips

1. **Start in Review Mode**: Let AI propose, you approve until you're confident
2. **Monitor the First Week**: Check all AI actions daily
3. **Adjust Gradually**: Slowly increase automation as you trust the system
4. **Use Events**: Let modules communicate automatically
5. **Review Queue Daily**: Don't let it pile up
6. **Brand Voice**: Feed examples to AI for better content
7. **Track Metrics**: Use the health score to measure improvement

---

## 📞 Support

- **Documentation**: See [AGENCYOS_DESIGN.md](AGENCYOS_DESIGN.md)
- **Implementation Status**: See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md)
- **Issues**: File on GitHub
- **Questions**: Check the code comments - they're comprehensive!

---

**You're all set! Your AI agency is ready to work. Start by adding a test lead and watching the automation happen.** 🚀

**Remember**: The AI is your assistant, not replacement. It handles the repetitive tasks so you can focus on strategy and growth.
