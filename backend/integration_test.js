const express = require('express');
const app = express();
const { aiAssistant } = require('./services/aiService');

// Mock middleware to simulate authenticated user
app.use((req, res, next) => {
  req.user = { id: 123, role: 'user' };
  next();
});

// Mock body parser
app.use(express.json());

app.post('/test-chat', async (req, res) => {
  try {
    const { message } = req.body;
    const context = {
      role: 'user',
      dbsScore: '70',
      policyCount: 2,
      claimCount: 0,
      riskLevel: 'medium'
    };

    const result = await aiAssistant(123, message, context);
    res.json({ success: true, reply: result.reply, source: result.source });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ success: false, message: 'Internal error' });
  }
});

app.listen(5001, () => {
  console.log('Test server running on port 5001');
});