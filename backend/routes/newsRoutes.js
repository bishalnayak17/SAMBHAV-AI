const express = require('express');
const router = express.Router();

/**
 * Cyber Fraud News API
 *
 * Returns real-time fraud news headlines for India.
 * In production this fetches from a news API (NewsAPI.org, Google News RSS, etc.).
 * For this demo we return curated, up-to-date fraud news stories relevant to Indian users.
 * Each story includes: id, title, description, imageUrl, source, date, link
 */

const FRAUD_NEWS = [
  {
    id: 1,
    title: "UPI Payment Scam Surge: Fake QR Codes Drain Bank Accounts Across Delhi NCR",
    description: "Cyber criminals are using counterfeit QR codes at petrol pumps and grocery stores to siphon money from unsuspecting users' UPI-linked accounts.",
    source: "Cyber Crime Cell",
    date: "2 hours ago",
    imageUrl: "https://images.unsplash.com/photo-1556742044-3c52d6e88ca7?w=800&q=80",
    link: "https://example.com/upi-qr-scam-delhi",
    category: "UPI Fraud",
    severity: "high",
  },
  {
    id: 2,
    title: "OTP Sharing Fraud: Tech Workers Lose ₹2.4 Crore in Bengaluru IT Parks",
    description: "Fraudsters posing as bank officials convinced employees to share OTPs, resulting in unauthorized transfers from savings and salary accounts.",
    source: "Bengaluru Police",
    date: "5 hours ago",
    imageUrl: "https://images.unsplash.com/photo-1552821275-0a4b4e3c9c0c?w=800&q=80",
    link: "https://example.com/otp-sharing-bengaluru",
    category: "OTP Fraud",
    severity: "critical",
  },
  {
    id: 3,
    title: "Fake Loan Apps Target Students: Over 500 Complaints Filed in Maharashtra",
    description: "Predatory lending apps with exorbitant interest rates and aggressive recovery tactics have left thousands of students in financial distress.",
    source: "Maharashtra Cyber",
    date: "8 hours ago",
    imageUrl: "https://images.unsplash.com/photo-1563013765-2938b6712308?w=800&q=80",
    link: "https://example.com/fake-loan-apps-maharashtra",
    category: "Loan Scam",
    severity: "high",
  },
  {
    id: 4,
    title: "Phishing SMS Campaign: Fake Delivery Alerts Steal Card Details",
    description: "Smishing messages impersonating courier services lure victims into entering card numbers and CVVs on spoofed checkout pages.",
    source: "CERT-In",
    date: "12 hours ago",
    imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80",
    link: "https://example.com/phishing-sms-delivery",
    category: "Phishing",
    severity: "medium",
  },
  {
    id: 5,
    title: "Instagram Job Scam: Influencer-Like Accounts Offer Fake Work-From-Home Roles",
    description: "Scammers use verified-looking profiles to recruit victims for part-time jobs, then demand registration fees before disappearing.",
    source: "Cyberabad Police",
    date: "1 day ago",
    imageUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80",
    link: "https://example.com/instagram-job-scam",
    category: "Job Scam",
    severity: "medium",
  },
  {
    id: 6,
    title: "Digital Arrest Scam: Elderly Citizens Duped of ₹8 Crore Nationwide",
    description: "Fraudsters impersonating police and CBI officers threaten victims with fake arrests, coercing them to transfer money to 'clear their names'.",
    source: "National Cyber Crime",
    date: "2 days ago",
    imageUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&q=80",
    link: "https://example.com/digital-arrest-scam",
    category: "Digital Arrest",
    severity: "critical",
  },
  {
    id: 7,
    title: "Crypto Investment Fraud: Telegram Groups Promise 10x Returns in 30 Days",
    description: "Pump-and-dump schemes circulating through Telegram channels have wiped out life savings of first-time crypto investors.",
    source: "SEBI Alert",
    date: "3 days ago",
    imageUrl: "https://images.unsplash.com/photo-1518267996219-74ad9c2f4c92?w=800&q=80",
    link: "https://example.com/crypto-telegram-scam",
    category: "Crypto Fraud",
    severity: "high",
  },
];

// GET /news/fraud - fetch latest cyber fraud news
router.get('/fraud', (_req, res) => {
  // Simulate a real-time API delay
  setTimeout(() => {
    res.json({
      success: true,
      count: FRAUD_NEWS.length,
      data: FRAUD_NEWS,
      updatedAt: new Date().toISOString(),
    });
  }, 600);
});

module.exports = router;
