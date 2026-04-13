import React, { useState, useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { ethers } from "ethers";
import BookingABI from "../abi/BookingContract.json";
import addresses from "../abi/addresses.json";

function getBookingContract(provider) {
  return new ethers.Contract(addresses.BookingContract, BookingABI.abi, provider);
}

export default function TTEScanner() {
  const [scanResult, setScanResult] = useState(null);
  const [ticketInfo, setTicketInfo] = useState(null);
  const [status, setStatus] = useState("");
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner("qr-reader", {
      fps: 10,
      qrbox: { width: 250, height: 250 },
    });

    scanner.render(
      async (decodedText) => {
        scanner.clear();
        setScanning(false);
        setScanResult(decodedText);
        await verifyTicket(decodedText);
      },
      (error) => console.warn(error)
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scanning]);

  const verifyTicket = async (qrData) => {
    try {
      setStatus("Verifying ticket on blockchain...");
      const parsed = JSON.parse(qrData);
      const { ticketId, passenger } = parsed;

      const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
      const contract = getBookingContract(provider);
      const ticket = await contract.getTicket(ticketId);

      const isConfirmed = ticket[6];
      const isCancelled = ticket[8];
      const isQRScanned = ticket[9];
      const ticketPassenger = ticket[1];

      if (isCancelled) {
        setStatus("❌ Ticket is CANCELLED!");
        setTicketInfo(null);
        return;
      }

      if (isQRScanned) {
        setStatus("⚠️ Ticket already scanned — possible duplicate!");
        setTicketInfo(null);
        return;
      }

      if (ticketPassenger.toLowerCase() !== passenger.toLowerCase()) {
        setStatus("❌ Passenger mismatch — FRAUD DETECTED!");
        setTicketInfo(null);
        return;
      }

      setTicketInfo({
        ticketId: ticketId,
        passenger: ticketPassenger,
        train: ticket[2],
        seatType: ticket[3],
        seatNumber: ticket[4].toString(),
        confirmed: isConfirmed,
      });

      setStatus("✅ Ticket is VALID!");

    } catch (err) {
      setStatus(`❌ Error: ${err.message}`);
    }
  };

  const manualVerify = async (e) => {
    e.preventDefault();
    const input = document.getElementById("manual-qr").value;
    if (input) {
      setScanResult(input);
      await verifyTicket(input);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <h2>🎫 TTE Ticket Scanner</h2>
      <p style={{ color: "#666" }}>Scan passenger QR code to verify ticket on blockchain</p>

      {/* Camera Scanner */}
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h3>📷 Camera Scanner</h3>
        {!scanning ? (
          <button onClick={() => setScanning(true)}
            style={{ width: "100%", padding: "10px 0", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
            Start Camera Scanner
          </button>
        ) : (
          <div>
            <div id="qr-reader" style={{ width: "100%" }}></div>
            <button onClick={() => setScanning(false)}
              style={{ width: "100%", marginTop: 8, padding: "8px 0", background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
              Stop Scanner
            </button>
          </div>
        )}
      </div>

      {/* Manual Input */}
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h3>⌨️ Manual QR Data Input</h3>
        <p style={{ fontSize: 13, color: "#666" }}>Paste QR data from My Tickets page</p>
        <textarea id="manual-qr" rows={4}
          placeholder='{"ticketId":"1","passenger":"0x..."}'
          style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #ddd", fontSize: 13 }} />
        <button onClick={manualVerify}
          style={{ width: "100%", marginTop: 8, padding: "10px 0", background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
          Verify Ticket
        </button>
      </div>

      {/* Result */}
      {status && (
        <div style={{
          padding: 16, borderRadius: 12, marginBottom: 16,
          background: status.startsWith("✅") ? "#dcfce7" : status.startsWith("⚠️") ? "#fef9c3" : "#fee2e2",
          border: `1px solid ${status.startsWith("✅") ? "#16a34a" : status.startsWith("⚠️") ? "#ca8a04" : "#ef4444"}`
        }}>
          <p style={{ margin: 0, fontWeight: "bold", fontSize: 18 }}>{status}</p>
        </div>
      )}

      {ticketInfo && (
        <div style={{ border: "1px solid #16a34a", borderRadius: 12, padding: 16, background: "#f0fdf4" }}>
          <h3 style={{ color: "#16a34a" }}>✅ Verified Ticket Details</h3>
          <p><strong>Ticket ID:</strong> {ticketInfo.ticketId}</p>
          <p><strong>Passenger:</strong> {ticketInfo.passenger.slice(0, 6)}...{ticketInfo.passenger.slice(-4)}</p>
          <p><strong>Train:</strong> {ticketInfo.train}</p>
          <p><strong>Seat:</strong> {ticketInfo.seatType} — {ticketInfo.seatNumber}</p>
          <p><strong>Status:</strong> {ticketInfo.confirmed ? "✅ Confirmed" : "⏳ Waiting"}</p>
        </div>
      )}
    </div>
  );
}
