import React, { useState } from "react";
import BookTicket from "./components/BookTicket";
import MyTickets from "./components/MyTickets";
import WaitingList from "./components/WaitingList";
import SwapTicket from "./components/SwapTicket";
import TTEScanner from "./components/TTEScanner";
import { connectWallet } from "./utils/web3";

export default function App() {
  const [address, setAddress] = useState("");
  const [tab, setTab] = useState("book");

  const connect = async () => {
    const { address } = await connectWallet();
    setAddress(address);
  };

  return (
    <div style={{ fontFamily: "sans-serif", minHeight: "100vh", background: "#f8fafc" }}>
      <header style={{ background: "#1e3a5f", color: "#fff", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>🚂 IRCTC Blockchain</h1>
        {!address
          ? <button onClick={connect} style={{ padding: "8px 16px", background: "#f97316", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer" }}>Connect Wallet</button>
          : <span style={{ fontSize: 13 }}>✅ {address.slice(0, 6)}...{address.slice(-4)}</span>
        }
      </header>

      <nav style={{ display: "flex", gap: 12, padding: "1rem 2rem", background: "#fff", borderBottom: "1px solid #e2e8f0", flexWrap: "wrap" }}>
        {["book", "tickets", "waitlist", "swap", "tte"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: "8px 20px", border: "none", borderRadius: 8, cursor: "pointer",
              background: tab === t ? "#2563eb" : "#e5e7eb", color: tab === t ? "#fff" : "#374151" }}>
            {t === "book" ? "Book Ticket" : t === "tickets" ? "My Tickets" : t === "waitlist" ? "Waiting List" : t === "swap" ? "Swap Ticket" : "TTE Scanner"}
          </button>
        ))}
      </nav>

      <main style={{ padding: "2rem" }}>
        {tab === "book" && <BookTicket />}
        {tab === "tickets" && <MyTickets />}
        {tab === "waitlist" && <WaitingList />}
        {tab === "swap" && <SwapTicket />}
        {tab === "tte" && <TTEScanner />}
      </main>
    </div>
  );
}
