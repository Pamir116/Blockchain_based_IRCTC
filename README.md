# 🚂 IRCTC Blockchain — Fraud Prevention System

A full-stack blockchain-based railway ticket booking system built on **Polygon (Ethereum)** that prevents ticket fraud using smart contracts.

---

## 🎯 Problem Statement

IRCTC faces massive fraud every year:
- Agents bulk-book tickets using bots
- Black market resale at 3x price
- Fake cancellations to manipulate charts
- Duplicate QR tickets
- No transparent audit trail

## ✅ Our Solution

Every ticket booking, cancellation, and transfer is recorded on the **blockchain** — tamper-proof, transparent, and permanent. Smart contracts automatically enforce anti-fraud rules with zero human intervention.

---

## 🏗️ Project Structure

```
irctc-blockchain/
├── contracts/
│   ├── BookingContract.sol       ← Core booking logic
│   ├── WLQueueContract.sol       ← Waiting list queue
│   └── SwapContract.sol          ← Official seat swap
├── scripts/
│   └── deploy.js                 ← Deployment script
├── test/
│   └── booking.test.js           ← Fraud prevention tests
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── components/
│   │   │   ├── BookTicket.jsx
│   │   │   ├── MyTickets.jsx
│   │   │   ├── WaitingList.jsx
│   │   │   ├── SwapTicket.jsx
│   │   │   └── TTEScanner.jsx
│   │   ├── utils/
│   │   │   ├── web3.js
│   │   │   └── contract.js
│   │   └── abi/
├── backend/
│   ├── server.js
│   └── routes/
│       ├── kyc.js
│       └── qr.js
├── hardhat.config.js
└── .env
```

---

## 🛡️ Fraud Prevention Features

| Fraud Type | Smart Contract Feature |
|---|---|
| Bulk booking by agents | Max 2 tickets per wallet |
| Bot booking at open | Randomized booking window |
| Fake cancellations | Tamper-proof cancel rules |
| Multiple accounts | KYC hash + verified users |
| Black market resale | SwapContract only |
| Chart manipulation | WLQueue auto-upgrade |
| No audit trail | SeatHistory struct |
| Ticket duplication | Wallet-linked QR codes |
| No-show hoarding | 20% penalty system |
| Corrupt admin | onlyOwner + multisig |

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Blockchain | Polygon Amoy Testnet |
| Smart Contracts | Solidity 0.8.20 + Hardhat |
| Contract Library | OpenZeppelin v4.9.3 |
| Frontend | React.js + Ethers.js |
| Wallet | MetaMask |
| Backend | Node.js + Express |
| Database | MongoDB |
| QR Scanner | html5-qrcode |
| Testing | Chai + Mocha |

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MetaMask browser extension
- MongoDB

### 1. Clone & Install

```bash
git clone https://github.com/your-username/irctc-blockchain.git
cd irctc-blockchain
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_wallet_private_key_here
```

### 3. Start Local Blockchain

```bash
npx hardhat node --hostname 0.0.0.0
```

### 4. Deploy Contracts

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 5. Verify Your Wallet (KYC)

```bash
npx hardhat console --network localhost
```

```js
const contract = await ethers.getContractAt("BookingContract", "0x5FbDB2315678afecb367f032d93F642f64180aa3")
await contract.verifyUser("YOUR_WALLET_ADDRESS")
await contract.setBookingWindow("YOUR_WALLET_ADDRESS", 0)
```

### 6. Start Backend

```bash
cd backend
node server.js
```

### 7. Start Frontend

```bash
cd frontend
npm start
```

### 8. Open Browser

```
http://localhost:3000
```

Connect MetaMask → Switch to Hardhat Local (Chain ID: 31337) → Start booking!

---

## 🧪 Run Tests

```bash
npx hardhat test
```

Expected output:
```
BookingContract
  ✔ Should book a ticket successfully
  ✔ Should enforce per-wallet booking limit
  ✔ Should reject unverified users
  ✔ Should cancel and refund correctly

4 passing (816ms)
```

---

## 🌐 Deploy to Polygon Amoy Testnet

### Get free test POL
Visit: https://faucet.polygon.technology

### Deploy
```bash
npx hardhat run scripts/deploy.js --network amoy
```

### Verify on Polygonscan
```bash
npx hardhat verify --network amoy <CONTRACT_ADDRESS>
```

View live transactions: https://amoy.polygonscan.com

---

## 📱 Features

### 🎫 Book Ticket
- KYC verified wallet required
- Max 2 tickets per wallet (anti-agent)
- Randomized booking window (anti-bot)
- ETH payment on blockchain

### 🎟️ My Tickets
- View all booked tickets
- Blockchain-linked QR code
- Cancel with automatic refund
  - 48hrs+ before journey: 100% refund
  - 12-48hrs before: 75% refund
  - Under 12hrs: 50% refund

### ⏳ Waiting List
- Join queue for sold-out trains
- Position tracked on blockchain
- Auto-upgrade when seat available

### 🔄 Swap Ticket
- Official seat swap between passengers
- Both parties must approve
- Prevents black market resale

### 🔍 TTE Scanner
- Camera QR scanner
- Manual QR data verification
- Blockchain verification in real-time
- Detects duplicate/fake tickets

---

## 🔌 Backend APIs

### KYC Verification
```
POST /api/kyc/verify
Body: { walletAddress, aadhaarNumber, name }
Response: { success, aadhaarHash, txHash }
```

### KYC Status
```
GET /api/kyc/status/:wallet
Response: { wallet, isVerified }
```

### Generate QR
```
POST /api/qr/generate
Body: { ticketId, walletAddress, trainNumber }
Response: { qrImage, qrData }
```

### Verify QR
```
POST /api/qr/verify
Body: { qrData, walletAddress }
Response: { valid, ticketId }
```

---

## 🔍 View Blockchain Ledger

```bash
npx hardhat console --network localhost
```

```js
// Get ticket details
await contract.getTicket(1)

// Get seat history audit trail
await contract.getSeatHistory(1)

// Get all tickets for a wallet
await contract.getUserTickets("0x...")

// Check KYC status
await contract.verifiedUsers("0x...")
```

---

## 🚀 Upcoming Features (v2.0)

### 🔴 High Priority
- **Real Aadhaar/DigiLocker KYC** — Government API integration
- **Multisig Admin Wallet** — Gnosis Safe, requires 3/5 admins

### 🟡 Medium Priority
- **NFT Tickets** — ERC-721 NFT, visually beautiful tickets
- **Seat Selection UI** — Like airplane booking, choose your seat visually
- **Dynamic Ticket Pricing** — Price based on distance, class, demand, tatkal
- **Real Train Data** — Live IRCTC API integration, real PNR numbers
- **Automated Waiting List** — Auto-trigger on cancellation

### 🟢 Nice to Have
- **Mobile App** — React Native for passengers and TTE
- **Analytics Dashboard** — Fraud attempts, revenue, popular routes
- **Gasless Transactions** — Railway authority pays gas fees
- **Chainlink Oracle** — Real-time seat availability and price feeds
- **Multi-Chain Support** — Ethereum, Polygon, BSC

---

## 📊 Smart Contract Addresses (Localhost)

| Contract | Address |
|---|---|
| BookingContract | 0x5FbDB2315678afecb367f032d93F642f64180aa3 |
| WLQueueContract | 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 |
| SwapContract | 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0 |

---

## 👨‍💻 Author

**Pamir Mondal**
- Built with ❤️ to solve real railway fraud in India
- Powered by Blockchain + Smart Contracts

---

## 📄 License

MIT License — feel free to use and improve!
# Blockchain_based_IRCTC
