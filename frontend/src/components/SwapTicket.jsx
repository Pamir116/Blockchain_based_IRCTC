import React, { useState } from "react";
import { connectWallet } from "../utils/web3";
import { ethers } from "ethers";
import SwapABI from "../abi/SwapContract.json";
import addresses from "../abi/addresses.json";

function getSwapContract(signer) {
  return new ethers.Contract(addresses.SwapContract, SwapABI.abi, signer);
}

export default function SwapTicket() {
  const [myTicket, setMyTicket] = useState("");
  const [theirTicket, setTheirTicket] = useState("");
  const [theirAddress, setTheirAddress] = useState("");
  const [swapId, setSwapId] = useState("");
  const [approveSwapId, setApproveSwapId] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const requestSwap = async () => {
    try {
      setLoading(true);
      setStatus("Connecting wallet...");
      const { signer } = await connectWallet();
      const contract = getSwapContract(signer);
      setStatus("Confirm transaction in MetaMask...");
      const tx = await contract.requestSwap(
        parseInt(myTicket),
        parseInt(theirTicket),
        theirAddress
      );
      setStatus("Waiting for confirmation...");
      const receipt = await tx.wait();
      setStatus(`✅ Swap requested! Tx: ${receipt.hash.slice(0, 16)}...`);
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const approveSwap = async () => {
    try {
      setLoading(true);
      setStatus("Connecting wallet...");
      const { signer } = await connectWallet();
      const contract = getSwapContract(signer);
      setStatus("Confirm transaction in MetaMask...");
      const tx = await contract.approveSwap(parseInt(approveSwapId));
      setStatus("Waiting for confirmation...");
      await tx.wait();
      setStatus(`✅ Swap approved!`);
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <h2>Swap Ticket</h2>

      {/* Request Swap */}
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h3>Request a Swap</h3>

        <label>My Ticket ID</label>
        <input type="number" value={myTicket} onChange={e => setMyTicket(e.target.value)}
          placeholder="1" style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />

        <label>Their Ticket ID</label>
        <input type="number" value={theirTicket} onChange={e => setTheirTicket(e.target.value)}
          placeholder="2" style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />

        <label>Their Wallet Address</label>
        <input value={theirAddress} onChange={e => setTheirAddress(e.target.value)}
          placeholder="0x..." style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />

        <button onClick={requestSwap} disabled={loading}
          style={{ width: "100%", padding: "10px 0", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
          {loading ? "Processing..." : "Request Swap"}
        </button>
      </div>

      {/* Approve Swap */}
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h3>Approve a Swap Request</h3>

        <label>Swap ID</label>
        <input type="number" value={approveSwapId} onChange={e => setApproveSwapId(e.target.value)}
          placeholder="1" style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />

        <button onClick={approveSwap} disabled={loading}
          style={{ width: "100%", padding: "10px 0", background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
          {loading ? "Processing..." : "Approve Swap"}
        </button>
      </div>

      {status && <p style={{ marginTop: 12, color: status.startsWith("✅") ? "green" : "red" }}>{status}</p>}
    </div>
  );
}
