export const DBS_QUESTIONS = [
  {
    id: 1,
    question: "Do you share OTP with anyone?",
    options: [
      { id: "opt1-1", text: "Never", score: 5 },
      { id: "opt1-2", text: "Sometimes", score: 0 },
      { id: "opt1-3", text: "Often", score: -5 },
    ],
  },
  {
    id: 2,
    question: "Do you click unknown links?",
    options: [
      { id: "opt2-1", text: "Never", score: 5 },
      { id: "opt2-2", text: "Rarely", score: 2 },
      { id: "opt2-3", text: "Often", score: -5 },
    ],
  },
  {
    id: 3,
    question: "Do you use the same password across multiple accounts?",
    options: [
      { id: "opt3-1", text: "Never", score: 5 },
      { id: "opt3-2", text: "For important accounts only", score: 2 },
      { id: "opt3-3", text: "Frequently", score: -5 },
    ],
  },
  {
    id: 4,
    question: "Do you lock your device when stepping away from your desk?",
    options: [
      { id: "opt4-1", text: "Always", score: 5 },
      { id: "opt4-2", text: "Sometimes", score: 2 },
      { id: "opt4-3", text: "Never", score: -5 },
    ],
  },
  {
    id: 5,
    question: "Do you verify the sender's email address before clicking links or downloading attachments?",
    options: [
      { id: "opt5-1", text: "Always", score: 5 },
      { id: "opt5-2", text: "Sometimes", score: 2 },
      { id: "opt5-3", text: "Never", score: -5 },
    ],
  },
  {
    id: 6,
    question: "Do you connect unknown USB drives to your work computer?",
    options: [
      { id: "opt6-1", text: "Never", score: 5 },
      { id: "opt6-2", text: "Rarely", score: 1 },
      { id: "opt6-3", text: "Often", score: -5 },
    ],
  },
  {
    id: 7,
    question: "Do you regularly update your software and applications?",
    options: [
      { id: "opt7-1", text: "Always automatically", score: 5 },
      { id: "opt7-2", text: "Usually within a week", score: 2 },
      { id: "opt7-3", text: "Rarely / manually", score: -2 },
    ],
  },
  {
    id: 8,
    question: "Do you use public Wi-Fi without a VPN for work-related tasks?",
    options: [
      { id: "opt8-1", text: "Never", score: 5 },
      { id: "opt8-2", text: "Sometimes for non-sensitive tasks", score: 0 },
      { id: "opt8-3", text: "Often", score: -5 },
    ],
  },
  {
    id: 9,
    question: "Do you verify website URLs (HTTPS/lock icon) before entering sensitive information?",
    options: [
      { id: "opt9-1", text: "Always", score: 5 },
      { id: "opt9-2", text: "Sometimes", score: 2 },
      { id: "opt9-3", text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 10,
    question: "Do you report suspicious emails/phishing attempts to your IT team?",
    options: [
      { id: "opt10-1", text: "Always", score: 5 },
      { id: "opt10-2", text: "Sometimes", score: 2 },
      { id: "opt10-3", text: "Never", score: -5 },
    ],
  },
  {
    id: 11,
    question: "Do you enable two-factor authentication (2FA) wherever possible?",
    options: [
      { id: "opt11-1", text: "Always", score: 5 },
      { id: "opt11-2", text: "Sometimes", score: 2 },
      { id: "opt11-3", text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 12,
    question: "Do you share your work device with family members or others?",
    options: [
      { id: "opt12-1", text: "Never", score: 5 },
      { id: "opt12-2", text: "Sometimes with family only", score: 1 },
      { id: "opt12-3", text: "Frequently", score: -5 },
    ],
  },
  {
    id: 13,
    question: "Do you use strong, unique passwords for each of your accounts?",
    options: [
      { id: "opt13-1", text: "Always use a password manager", score: 5 },
      { id: "opt13-2", text: "Usually create strong ones", score: 2 },
      { id: "opt13-3", text: "Rarely/Password reuse", score: -5 },
    ],
  },
  {
    id: 14,
    question: "Do you check privacy settings on social media accounts?",
    options: [
      { id: "opt14-1", text: "Always", score: 5 },
      { id: "opt14-2", text: "Sometimes", score: 2 },
      { id: "opt14-3", text: "Never", score: -5 },
    ],
  },
  {
    id: 15,
    question: "Do you verify charity or donation requests through official channels?",
    options: [
      { id: "opt15-1", text: "Always", score: 5 },
      { id: "opt15-2", text: "Sometimes", score: 2 },
      { id: "opt15-3", text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 16,
    question: "Do you lock your computer screen (Win+L / Cmd+Ctrl+Q) when away?",
    options: [
      { id: "opt16-1", text: "Always", score: 5 },
      { id: "opt16-2", text: "Sometimes", score: 2 },
      { id: "opt16-3", text: "Never", score: -5 },
    ],
  },
  {
    id: 17,
    question: "Do you read and understand privacy policies before agreeing?",
    options: [
      { id: "opt17-1", text: "Always read them", score: 5 },
      { id: "opt17-2", text: "Sometimes read key parts", score: 2 },
      { id: "opt17-3", text: "Never/I accept without reading", score: -2 },
    ],
  },
  {
    id: 18,
    question: "Do you regularly backup important data to secure locations?",
    options: [
      { id: "opt18-1", text: "Automated daily backups", score: 5 },
      { id: "opt18-2", text: "Manual backups occasionally", score: 2 },
      { id: "opt18-3", text: "Never/Rarely", score: -5 },
    ],
  },
  {
    id: 19,
    question: "Do you verify identity through official channels for unexpected requests (money transfers, data changes)?",
    options: [
      { id: "opt19-1", text: "Always verify", score: 5 },
      { id: "opt19-2", text: "Sometimes verify", score: 2 },
      { id: "opt19-3", text: "Rarely/Never verify", score: -5 },
    ],
  },
  {
    id: 20,
    question: "Do you use encrypted communication for sharing sensitive information?",
    options: [
      { id: "opt20-1", text: "Always use encryption", score: 5 },
      { id: "opt20-2", text: "Sometimes use encryption", score: 2 },
      { id: "opt20-3", text: "Rarely/Never use encryption", score: -5 },
    ],
  },
  {
    id: 21,
    question: "Do you monitor your accounts for unusual activity?",
    options: [
      { id: "opt21-1", text: "Daily/Regularly", score: 5 },
      { id: "opt21-2", text: "Weekly", score: 2 },
      { id: "opt21-3", text: "Rarely/Never", score: -5 },
    ],
  },
  {
    id: 22,
    question: "Do you use screen privacy filters in public spaces?",
    options: [
      { id: "opt22-1", text: "Always", score: 5 },
      { id: "opt22-2", text: "Sometimes", score: 2 },
      { id: "opt22-3", text: "Never", score: -2 },
    ],
  },
  {
    id: 23,
    question: "Do you verify app permissions before installing?",
    options: [
      { id: "opt23-1", text: "Always review permissions", score: 5 },
      { id: "opt23-2", text: "Sometimes check key permissions", score: 2 },
      { id: "opt23-3", text: "Rarely/Never check", score: -5 },
    ],
  },
  {
    id: 24,
    question: "Do you use company-approved password managers?",
    options: [
      { id: "opt24-1", text: "Always use approved manager", score: 5 },
      { id: "opt24-2", text: "Use personal manager", score: 2 },
      { id: "opt24-3", text: "Don't use any manager/Rely on memory", score: -3 },
    ],
  },
  {
    id: 25,
    question: "Do you log out of accounts after finishing on shared devices?",
    options: [
      { id: "opt25-1", text: "Always log out", score: 5 },
      { id: "opt25-2", text: "Sometimes log out", score: 2 },
      { id: "opt25-3", text: "Rarely/Never log out", score: -5 },
    ],
  },
  {
    id: 26,
    question: "Do you verify caller identity for phone requests for sensitive information?",
    options: [
      { id: "opt26-1", text: "Always verify identity", score: 5 },
      { id: "opt26-2", text: "Sometimes verify", score: 2 },
      { id: "opt26-3", text: "Rarely/Never verify", score: -5 },
    ],
  },
  {
    id: 27,
    question: "Do you keep your operating system and security patches updated?",
    options: [
      { id: "opt27-1", text: "Automatically updated always", score: 5 },
      { id: "opt27-2", text: "Usually updated promptly", score: 2 },
      { id: "opt27-3", text: "Rarely delay updates", score: -3 },
    ],
  },
  {
    id: 28,
    question: "Do you use secure file-sharing methods (encrypted/approved platforms)?",
    options: [
      { id: "opt28-1", text: "Always use approved methods", score: 5 },
      { id: "opt28-2", text: "Sometimes use secure methods", score: 2 },
      { id: "opt28-3", text: "Rarely/Never use secure methods", score: -5 },
    ],
  },
  {
    id: 29,
    question: "Do you verify the authenticity of QR codes before scanning?",
    options: [
      { id: "opt29-1", text: "Always verify source", score: 5 },
      { id: "opt29-2", text: "Sometimes verify", score: 2 },
      { id: "opt29-3", text: "Rarely/Never verify", score: -5 },
    ],
  },
  {
    id: 30,
    question: "Do you limit personal information shared on professional networks?",
    options: [
      { id: "opt30-1", text: "Minimal personal info only", score: 5 },
      { id: "opt30-2", text: "Share moderately", score: 2 },
      { id: "opt30-3", text: "Share extensively", score: -2 },
    ],
  },
  {
    id: 31,
    question: "Do you use work email for personal account registrations?",
    options: [
      { id: "opt31-1", text: "Never use work email personally", score: 5 },
      { id: "opt31-2", text: "Rarely for non-critical accounts", score: 1 },
      { id: "opt31-3", text: "Frequently", score: -3 },
    ],
  },
  {
    id: 32,
    question: "Do you check URL shorteners expand before clicking?",
    options: [
      { id: "opt32-1", text: "Always expand/verify", score: 5 },
      { id: "opt32-2", text: "Sometimes check", score: 2 },
      { id: "opt32-3", text: "Rarely/Never check", score: -5 },
    ],
  },
  {
    id: 33,
    question: "Do you verify cryptocurrency or investment opportunity legitimacy?",
    options: [
      { id: "opt33-1", text: "Always research independently", score: 5 },
      { id: "opt33-2", text: "Sometimes research", score: 2 },
      { id: "opt33-3", text: "Rarely/Never research", score: -5 },
    ],
  },
  {
    id: 34,
    question: "Do you use device tracking/remote wipe capabilities?",
    options: [
      { id: "opt34-1", text: "Always enabled", score: 5 },
      { id: "opt34-2", text: "Sometimes enabled", score: 2 },
      { id: "opt34-3", text: "Disabled/Never set up", score: -5 },
    ],
  },
  {
    id: 35,
    question: "Do you verify third-party app integrations before connecting?",
    options: [
      { id: "opt35-1", text: "Always verify and authorize carefully", score: 5 },
      { id: "opt35-2", text: "Sometimes verify", score: 2 },
      { id: "opt35-3", text: "Rarely/Never verify", score: -5 },
    ],
  },
];