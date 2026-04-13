const express = require("express");
const crypto = require("crypto");
const { ethers } = require("ethers");
const router = express.Router();

const BookingABI = require("../../frontend/src/abi/BookingContract.json");
const addresses = require("../../frontend/src/abi/addresses.json");

// Submit KYC (in real app: Aadhaar/DigiLocker integration)
router.post("/verify", async (req, res) => {
  const { walletAddress, aadhaarNumber, name } = req.body;

  // Hash Aadhaar number (never store raw)
  const aadhaarHash = crypto.createHash("sha256").update(aadhaarNumber).digest("hex");

  // Call smart contract to mark wallet as verified
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const wallet = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
  const contract = new ethers.Contract(addresses.BookingContract, BookingABI.abi, wallet);

  try {
    const tx = await contract.verifyUser(walletAddress);
    await tx.wait();

    res.json({
      success: true,
      message: "KYC verified and recorded on blockchain",
      aadhaarHash,
      txHash: tx.hash,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check KYC status
router.get("/status/:wallet", async (req, res) => {
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
const contract = new ethers.Contract(addresses.BookingContract, BookingABI.abi, provider);

  const isVerified = await contract.verifiedUsers(req.params.wallet);
  res.json({ wallet: req.params.wallet, isVerified });
});

module.exports = router;
