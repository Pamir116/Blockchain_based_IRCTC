// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract BookingContract is Ownable, ReentrancyGuard {

    // ─── STRUCTS ───────────────────────────────────────────────
    struct Ticket {
        uint256 ticketId;
        address passenger;
        string trainNumber;
        string seatType;       // "LB", "UB", "RAC", "SL"
        uint256 seatNumber;
        uint256 journeyDate;
        bool isConfirmed;
        bool isWaiting;
        bool isCancelled;
        bool qrScanned;        // for no-show penalty
    }

    struct SeatHistory {
        address[] previousOwners;
        string[] actions;
        uint256[] timestamps;
    }

    // ─── STATE VARIABLES ───────────────────────────────────────
    uint256 public nextTicketId = 1;
    uint256 public constant MAX_BOOKINGS_PER_WALLET = 2;   // anti-bulk booking
    uint256 public constant TICKET_PRICE = 0.01 ether;     // ~₹1000 equivalent
    uint256 public constant PENALTY_PERCENT = 20;          // 20% no-show penalty

    mapping(uint256 => Ticket) public tickets;
    mapping(address => uint256[]) public userTickets;
    mapping(address => uint256) public activeBookingCount;
    mapping(address => bool) public verifiedUsers;          // KYC verified
    mapping(uint256 => SeatHistory) private seatHistories;

    // Randomized booking window: each user gets a unique open time
    mapping(address => uint256) public bookingWindowOpen;

    // ─── EVENTS ────────────────────────────────────────────────
    event TicketBooked(uint256 indexed ticketId, address indexed passenger, string trainNumber, uint256 seatNumber);
    event TicketCancelled(uint256 indexed ticketId, address indexed passenger, uint256 refundAmount);
    event QRScanned(uint256 indexed ticketId, address indexed passenger);
    event PenaltyApplied(uint256 indexed ticketId, address indexed passenger, uint256 penaltyAmount);

    // ─── KYC VERIFICATION (called by backend after Aadhaar verify) ──
    function verifyUser(address _user) external onlyOwner {
        verifiedUsers[_user] = true;
    }

    // ─── SET BOOKING WINDOW (randomized, called by admin/contract) ──
    function setBookingWindow(address _user, uint256 _openTime) external onlyOwner {
        bookingWindowOpen[_user] = _openTime;
    }

    // ─── BOOK TICKET ───────────────────────────────────────────
    function bookTicket(
        string memory _trainNumber,
        string memory _seatType,
        uint256 _seatNumber,
        uint256 _journeyDate
    ) external payable nonReentrant returns (uint256) {

        // 1. KYC check
        require(verifiedUsers[msg.sender], "User not KYC verified");

        // 2. Per-wallet booking limit (anti-agent fraud)
        require(activeBookingCount[msg.sender] < MAX_BOOKINGS_PER_WALLET, "Booking limit reached");

        // 3. Randomized window check
        require(
            block.timestamp >= bookingWindowOpen[msg.sender],
            "Booking window not open yet"
        );

        // 4. Payment check
        require(msg.value == TICKET_PRICE, "Incorrect payment amount");

        // 5. Create ticket
        uint256 ticketId = nextTicketId++;
        tickets[ticketId] = Ticket({
            ticketId: ticketId,
            passenger: msg.sender,
            trainNumber: _trainNumber,
            seatType: _seatType,
            seatNumber: _seatNumber,
            journeyDate: _journeyDate,
            isConfirmed: true,
            isWaiting: false,
            isCancelled: false,
            qrScanned: false
        });

        userTickets[msg.sender].push(ticketId);
        activeBookingCount[msg.sender]++;

        // 6. Record seat history (full audit trail)
        seatHistories[ticketId].previousOwners.push(msg.sender);
        seatHistories[ticketId].actions.push("BOOKED");
        seatHistories[ticketId].timestamps.push(block.timestamp);

        emit TicketBooked(ticketId, msg.sender, _trainNumber, _seatNumber);
        return ticketId;
    }

    // ─── CANCEL TICKET (tamper-proof cancellation rules) ───────
    function cancelTicket(uint256 _ticketId) external nonReentrant {
        Ticket storage ticket = tickets[_ticketId];

        require(ticket.passenger == msg.sender, "Not ticket owner");
        require(!ticket.isCancelled, "Already cancelled");
        require(!ticket.qrScanned, "Journey started, cannot cancel");

        ticket.isCancelled = true;
        activeBookingCount[msg.sender]--;

        // Calculate refund (penalty applied if last-minute)
        uint256 refundAmount;
        uint256 hoursLeft = (ticket.journeyDate - block.timestamp) / 3600;

        if (hoursLeft > 48) {
            refundAmount = TICKET_PRICE;             // full refund
        } else if (hoursLeft > 12) {
            refundAmount = (TICKET_PRICE * 75) / 100;  // 75% refund
        } else {
            refundAmount = (TICKET_PRICE * 50) / 100;  // 50% refund
        }

        // Audit trail
        seatHistories[_ticketId].previousOwners.push(msg.sender);
        seatHistories[_ticketId].actions.push("CANCELLED");
        seatHistories[_ticketId].timestamps.push(block.timestamp);

        // Transfer refund
        (bool sent, ) = payable(msg.sender).call{value: refundAmount}("");
        require(sent, "Refund failed");

        emit TicketCancelled(_ticketId, msg.sender, refundAmount);
    }

    // ─── QR SCAN (called by TTE's app at boarding) ─────────────
    function scanQR(uint256 _ticketId) external onlyOwner {
        Ticket storage ticket = tickets[_ticketId];
        require(ticket.isConfirmed && !ticket.isCancelled, "Invalid ticket");
        require(!ticket.qrScanned, "Already scanned");

        ticket.qrScanned = true;
        emit QRScanned(_ticketId, ticket.passenger);
    }

    // ─── NO-SHOW PENALTY (called after train departs) ──────────
    function applyNoShowPenalty(uint256 _ticketId) external onlyOwner {
        Ticket storage ticket = tickets[_ticketId];
        require(ticket.isConfirmed && !ticket.isCancelled, "Invalid ticket");
        require(!ticket.qrScanned, "Passenger boarded");
        require(block.timestamp > ticket.journeyDate, "Journey not departed yet");

        uint256 penalty = (TICKET_PRICE * PENALTY_PERCENT) / 100;
        // Penalty stays in contract (can go to railway fund)
        emit PenaltyApplied(_ticketId, ticket.passenger, penalty);
    }

    // ─── VIEW FUNCTIONS ─────────────────────────────────────────
    function getTicket(uint256 _ticketId) external view returns (Ticket memory) {
        return tickets[_ticketId];
    }

    function getUserTickets(address _user) external view returns (uint256[] memory) {
        return userTickets[_user];
    }

    function getSeatHistory(uint256 _ticketId) external view returns (
        address[] memory owners,
        string[] memory actions,
        uint256[] memory timestamps
    ) {
        SeatHistory memory h = seatHistories[_ticketId];
        return (h.previousOwners, h.actions, h.timestamps);
    }

    // ─── WITHDRAW (Railway authority with multi-sig) ───────────
    function withdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}
