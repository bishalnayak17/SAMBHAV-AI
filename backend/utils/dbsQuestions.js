const DBS_QUESTIONS = [
  {
    id: 1,
    question: "Do you share OTP with anyone?",
    options: [
      { text: "Never", score: 5 },
      { text: "Sometimes", score: 0 },
      { text: "Often", score: -5 },
    ],
  },
  {
    id: 2,
    question: "Do you click unknown links?",
    options: [
      { text: "Never", score: 5 },
      { text: "Rarely", score: 2 },
      { text: "Often", score: -5 },
    ],
  },
  {
    id: 3,
    question: "Do you use the same password across multiple accounts?",
    options: [
      { text: "Never", score: 5 },
      { text: "For important accounts only", score: 2 },
      { text: "Frequently", score: -5 },
    ],
  },
  {
    id: 4,
    question: "Do you lock your device when stepping away from your desk?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Never", score: -5 },
    ],
  },
  {
    id: 5,
    question: "Do you verify the sender's email address before clicking links or downloading attachments?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Never", score: -5 },
    ],
  },
  {
    id: 6,
    question: "Do you connect unknown USB drives to your work computer?",
    options: [
      { text: "Never", score: 5 },
      { text: "Rarely", score: 1 },
      { text: "Often", score: -5 },
    ],
  },
  {
    id: 7,
    question: "Do you regularly update your software and applications?",
    options: [
      { text: "Always automatically", score: 5 },
      { text: "Usually within a week", score: 2 },
      { text: "Rarely / manually", score: -2 },
    ],
  },
  {
    id: 8,
    question: "Do you use public Wi-Fi without a VPN for work-related tasks?",
    options: [
      { text: "Never", score: 5 },
      { text: "Sometimes for non-sensitive tasks", score: 0 },
      { text: "Often", score: -5 },
    ],
  },
  {
    id: 9,
    question: "Do you verify website URLs (HTTPS/lock icon) before entering sensitive information?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 10,
    question: "Do you report suspicious emails/phishing attempts to your IT team?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Never", score: -5 },
    ],
  },
  {
    id: 11,
    question: "Do you enable two-factor authentication (2FA) wherever possible?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 12,
    question: "Do you share your work device with family members or others?",
    options: [
      { text: "Never", score: 5 },
      { text: "Sometimes with family only", score: 1 },
      { text: "Frequently", score: -5 },
    ],
  },
  {
    id: 13,
    question: "Do you use strong, unique passwords for each of your accounts?",
    options: [
      { text: "Always use a password manager", score: 5 },
      { text: "Usually create strong ones", score: 2 },
      { text: "Rarely/Password reuse", score: -5 },
    ],
  },
  {
    id: 14,
    question: "Do you check privacy settings on social media accounts?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Never", score: -5 },
    ],
  },
  {
    id: 15,
    question: "Do you verify charity or donation requests through official channels?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 16,
    question: "Do you lock your computer screen (Win+L / Cmd+Ctrl+Q) when away?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Never", score: -5 },
    ],
  },
  {
    id: 17,
    question: "Do you read and understand privacy policies before agreeing?",
    options: [
      { text: "Always read them", score: 5 },
      { text: "Sometimes read key parts", score: 2 },
      { text: "Never/I accept without reading", score: -2 },
    ],
  },
  {
    id: 18,
    question: "Do you regularly backup important data to secure locations?",
    options: [
      { text: "Automated daily backups", score: 5 },
      { text: "Manual backups occasionally", score: 2 },
      { text: "Never/Rarely", score: -5 },
    ],
  },
  {
    id: 19,
    question: "Do you verify identity through official channels for unexpected requests (money transfers, data changes)?",
    options: [
      { text: "Always verify", score: 5 },
      { text: "Sometimes verify", score: 2 },
      { text: "Rarely/Never verify", score: -5 },
    ],
  },
  {
    id: 20,
    question: "Do you use encrypted communication for sharing sensitive information?",
    options: [
      { text: "Always use encryption", score: 5 },
      { text: "Sometimes use encryption", score: 2 },
      { text: "Rarely/Never use encryption", score: -5 },
    ],
  },
  {
    id: 21,
    question: "Do you monitor your accounts for unusual activity?",
    options: [
      { text: "Daily/Regularly", score: 5 },
      { text: "Weekly", score: 2 },
      { text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 22,
    question: "Do you use screen privacy filters in public spaces?",
    options: [
      { text: "Always", score: 5 },
      { text: "Sometimes", score: 2 },
      { text: "Never", score: -2 },
    ],
  },
  {
    id: 23,
    question: "Do you verify app permissions before installing?",
    options: [
      { text: "Always review permissions", score: 5 },
      { text: "Sometimes check key permissions", score: 2 },
      { text: "Rarely/Never check", score: -5 },
    ],
  },
  {
    id: 24,
    question: "Do you use company-approved password managers?",
    options: [
      { text: "Always use approved manager", score: 5 },
      { text: "Use personal manager", score: 2 },
      { text: "Don't use any manager/Rely on memory", score: -3 },
    ],
  },
  {
    id: 25,
    question: "Do you log out of accounts after finishing on shared devices?",
    options: [
      { text: "Always log out", score: 5 },
      { text: "Sometimes log out", score: 2 },
      { text: "Rarely/Never log out", score: -5 },
    ],
  },
  {
    id: 26,
    question: "Do you verify caller identity for phone requests for sensitive information?",
    options: [
      { text: "Always verify identity", score: 5 },
      { text: "Sometimes verify", score: 2 },
      { text: "Rarely/Never verify", score: -5 },
    ],
  },
  {
    id: 27,
    question: "Do you keep your operating system and security patches updated?",
    options: [
      { text: "Automatically updated always", score: 5 },
      { text: "Usually updated promptly", score: 2 },
      { text: "Rarely delay updates", score: -3 },
    ],
  },
  {
    id: 28,
    question: "Do you use secure file-sharing methods (encrypted/approved platforms)?",
    options: [
      { text: "Always use approved methods", score: 5 },
      { text: "Sometimes use secure methods", score: 2 },
      { text: "Rarely/Never use secure methods", score: -5 },
    ],
  },
  {
    id: 29,
    question: "Do you verify the authenticity of QR codes before scanning?",
    options: [
      { text: "Always verify source", score: 5 },
      { text: "Sometimes verify", score: 2 },
      { text: "Rarely/Never verify", score: -5 },
    ],
  },
  {
    id: 30,
    question: "Do you limit personal information shared on professional networks?",
    options: [
      { text: "Minimal personal info only", score: 5 },
      { text: "Share moderately", score: 2 },
      { text: "Share extensively", score: -2 },
    ],
  },
  {
    id: 31,
    question: "Do you use work email for personal account registrations?",
    options: [
      { text: "Never use work email personally", score: 5 },
      { text: "Rarely for non-critical accounts", score: 1 },
      { text: "Frequently", score: -3 },
    ],
  },
  {
    id: 32,
    question: "Do you check URL shorteners expand before clicking?",
    options: [
      { text: "Always expand/verify", score: 5 },
      { text: "Sometimes check", score: 2 },
      { text: "Rarely/Never check", score: -5 },
    ],
  },
  {
    id: 33,
    question: "Do you verify cryptocurrency or investment opportunity legitimacy?",
    options: [
      { text: "Always research independently", score: 5 },
      { text: "Sometimes research", score: 2 },
      { text: "Rarely/Never research", score: -5 },
    ],
  },
  {
    id: 34,
    question: "Do you use device tracking/remote wipe capabilities?",
    options: [
      { text: "Always enabled", score: 5 },
      { text: "Sometimes enabled", score: 2 },
      { text: "Disabled/Never set up", score: -5 },
    ],
  },
  {
    id: 35,
    question: "Do you verify third-party app integrations before connecting?",
    options: [
      { text: "Always verify and authorize carefully", score: 5 },
      { text: "Sometimes verify", score: 2 },
      { text: "Rarely/Never verify", score: -5 },
    ],
  },
];

module.exports = DBS_QUESTIONS;