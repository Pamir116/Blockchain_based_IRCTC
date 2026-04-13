import React, { useState, useEffect } from "react";
import { connectWallet } from "../utils/web3";
import { ethers } from "ethers";
import WLQueueABI from "../abi/WLQueueContract.json";
import addresses from "../abi/addresses.json";

function getWLContract(signer) {
  return new ethers.Contract(addresses.WLQueueContract, WLQueueABI.abi, signer);
}

export default function WaitingList() {
  const [trainNumber, setTrainNumber] = useState("");
  const [seatType, setSeatType] = useState("SL");
  const [waitingList, setWaitingList] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const joinWaitingList = async () => {
    try {
      setLoading(true);
      setStatus("Connecting wallet...");
      const { signer } = await connectWallet();
      const contract = getWLContract(signer);
      setStatus("Confirm transaction in MetaMask...");
      const tx = await contract.joinWaitingList(trainNumber, seatType);
      setStatus("Waiting for confirmation...");
      await tx.wait();
      setStatus("✅ Added to waiting list!");
      loadWaitingList();
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadWaitingList = async () => {
    if (!trainNumber) return;
    try {
      const { signer } = await connectWallet();
      const contract = getWLContract(signer);
      const list = await contract.getWaitingList(trainNumber);
      setWaitingList(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (trainNumber) loadWaitingList();
  }, [trainNumber]);

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <h2>Waiting List</h2>

      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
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
        </select>

        <button onClick={joinWaitingList} disabled={loading}
          style={{ width: "100%", padding: "10px 0", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
          {loading ? "Processing..." : "Join Waiting List"}
        </button>

        {status && <p style={{ marginTop: 12, color: status.startsWith("✅") ? "green" : "red" }}>{status}</p>}
      </div>

      <h3>Current Waiting List {trainNumber && `— Train ${trainNumber}`}</h3>
      {waitingList.length === 0 && <p>No one in waiting list.</p>}
      {waitingList.map((entry, index) => (
        <div key={index} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 12 }}>
          <p><strong>Position:</strong> #{index + 1}</p>
          <p><strong>Passenger:</strong> {entry[0].slice(0, 6)}...{entry[0].slice(-4)}</p>
          <p><strong>Seat Type:</strong> {entry[2]}</p>
          <p><strong>Status:</strong> {entry[4] ? "✅ Upgraded" : "⏳ Waiting"}</p>
        </div>
      ))}
    </div>
  );
}
