import React, { useState } from "react";
import { connectWallet } from "../utils/web3";
import { getBookingContract } from "../utils/contract";
import { ethers } from "ethers";

export default function BookTicket() {
  const [trainNumber, setTrainNumber] = useState("");
  const [seatType, setSeatType] = useState("SL");
  const [seatNumber, setSeatNumber] = useState("");
  const [journeyDate, setJourneyDate] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBook = async () => {
    try {
      setLoading(true);
      setStatus("Connecting wallet...");
      const { signer } = await connectWallet();
      const contract = getBookingContract(signer);
      const journeyTimestamp = Math.floor(new Date(journeyDate).getTime() / 1000);
      setStatus("Confirm transaction in MetaMask...");
      const tx = await contract.bookTicket(
        trainNumber, seatType, parseInt(seatNumber), journeyTimestamp,
        { value: ethers.parseEther("0.01") }
      );
      setStatus("Waiting for blockchain confirmation...");
      const receipt = await tx.wait();
      setStatus(`✅ Ticket booked! Tx: ${receipt.hash.slice(0, 16)}...`);
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: "2rem auto", padding: "1.5rem", border: "1px solid #ddd", borderRadius: 12 }}>
      <h2>Book Ticket (Blockchain)</h2>
      <label>Train Number</label>
      <input value={trainNumber} onChange={e => setTrainNumber(e.target.value)}
        placeholder="12345" style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />
      <label>Seat Type</label>
      <select value={seatType} onChange={e => setSeatType(e.target.value)}
        style={{ width: "100%", margin: "6px 0 12px", padding: 8 }}>
        <option value="SL">Sleeper (SL)</option>
        <option value="3A">3rd AC</option>
        <option value="2A">2nd AC</option>
        <option value="1A">1st AC</option>
        <option value="RAC">RAC</option>
      </select>
      <label>Seat Number</label>
      <input type="number" value={seatNumber} onChange={e => setSeatNumber(e.target.value)}
        placeholder="45" style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />
      <label>Journey Date</label>
      <input type="date" value={journeyDate} onChange={e => setJourneyDate(e.target.value)}
        style={{ width: "100%", margin: "6px 0 12px", padding: 8 }} />
      <button onClick={handleBook} disabled={loading}
        style={{ width: "100%", padding: "10px 0", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
        {loading ? "Processing..." : "Book Ticket (Pay 0.01 ETH)"}
      </button>
      {status && <p style={{ marginTop: 12, color: status.startsWith("✅") ? "green" : "red" }}>{status}</p>}
    </div>
  );
}
