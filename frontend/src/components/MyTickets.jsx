import React, { useState, useEffect } from "react";
import { connectWallet } from "../utils/web3";
import { getBookingContract } from "../utils/contract";
import QRCode from "qrcode";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    const { signer, address } = await connectWallet();
    const contract = getBookingContract(signer);
    const ticketIds = await contract.getUserTickets(address);
    const loaded = [];
    for (let id of ticketIds) {
      const t = await contract.getTicket(id);
      const qrDataUrl = await QRCode.toDataURL(
        JSON.stringify({ ticketId: id.toString(), passenger: t.passenger })
      );
      loaded.push({ ...t, id: id.toString(), qrDataUrl });
    }
    setTickets(loaded);
    setLoading(false);
  };

  const cancelTicket = async (ticketId) => {
    const { signer } = await connectWallet();
    const contract = getBookingContract(signer);
    const tx = await contract.cancelTicket(ticketId);
    await tx.wait();
    alert("Ticket cancelled, refund sent!");
    loadTickets();
  };

  useEffect(() => { loadTickets(); }, []);

  if (loading) return <p>Loading your tickets...</p>;

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <h2>My Tickets</h2>
      {tickets.length === 0 && <p>No tickets found.</p>}
      {tickets.map(ticket => (
        <div key={ticket.id} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <p><strong>Ticket ID:</strong> {ticket.id}</p>
          <p><strong>Train:</strong> {ticket[2]}</p>
          <p><strong>Seat:</strong> {ticket[3]} – {ticket[4].toString()}</p>
          <p><strong>Status:</strong> {ticket[8] ? "❌ Cancelled" : ticket[6] ? "✅ Confirmed" : "⏳ Waiting"}</p>
          <img src={ticket.qrDataUrl} alt="QR" width={120} />
          {!ticket.isCancelled && (
            <button onClick={() => cancelTicket(ticket.id)}
              style={{ marginTop: 8, padding: "6px 16px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>
              Cancel Ticket
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
