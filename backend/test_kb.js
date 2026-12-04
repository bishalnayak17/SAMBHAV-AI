const { matchQuickQuestion, pickVariant } = require('./services/aiService');

const testMessages = [
  "How does DBS scoring work?",
  "What's covered in my policy?",
  "How do I file a claim?",
  "What is FIR-light claim process?",
  "How can I improve my risk score?",
  "What if I want to know about policy coverage?", // should match policy_coverage keywords
];

console.log("=== TESTING PUBLIC CHAT ROUTE LOGIC ===");

for (const msg of testMessages) {
  const matched = matchQuickQuestion(msg);
  if (matched) {
    const variant = pickVariant("user1", matched);
    console.log(msg + " -> " + matched.id + " | " + variant.slice(0, 60) + "...");
  } else {
    console.log(msg + " -> NO MATCH");
  }
}