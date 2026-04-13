const express = require("express");
const QRCode = require("qrcode");
const router = express.Router();

// Generate QR for a ticket (wallet-linked)
router.post("/generate", async (req, res) => {
  const { ticketId, walletAddress, trainNumber } = req.body;

  const qrData = JSON.stringify({ ticketId, walletAddress, trainNumber, ts: Date.now() });
  const qrImage = await QRCode.toDataURL(qrData);

  res.json({ qrImage, qrData });
});

// Verify QR at station (TTE app)
router.post("/verify", async (req, res) => {
  const { qrData, walletAddress } = req.body;
  const parsed = JSON.parse(qrData);

  if (parsed.walletAddress === walletAddress) {
    res.json({ valid: true, ticketId: parsed.ticketId });
  } else {
    res.json({ valid: false, reason: "Wallet mismatch — possible duplicate ticket" });
  }
});

module.exports = router;
