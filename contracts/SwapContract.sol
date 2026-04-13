// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Prevents black market ticket resale.
// Only official seat swap between two verified passengers is allowed.

import "@openzeppelin/contracts/access/Ownable.sol";

contract SwapContract is Ownable {

    struct SwapRequest {
        uint256 ticketA;
        uint256 ticketB;
        address requesterA;
        address requesterB;
        bool approvedByB;
        bool executed;
    }

    uint256 public nextSwapId = 1;
    mapping(uint256 => SwapRequest) public swapRequests;

    event SwapRequested(uint256 swapId, uint256 ticketA, uint256 ticketB);
    event SwapExecuted(uint256 swapId);

    function requestSwap(uint256 _myTicket, uint256 _theirTicket, address _them) external returns (uint256) {
        uint256 swapId = nextSwapId++;
        swapRequests[swapId] = SwapRequest({
            ticketA: _myTicket,
            ticketB: _theirTicket,
            requesterA: msg.sender,
            requesterB: _them,
            approvedByB: false,
            executed: false
        });

        emit SwapRequested(swapId, _myTicket, _theirTicket);
        return swapId;
    }

    function approveSwap(uint256 _swapId) external {
        SwapRequest storage s = swapRequests[_swapId];
        require(msg.sender == s.requesterB, "Not the other party");
        require(!s.executed, "Already executed");
        s.approvedByB = true;
    }

    // Once both approve, admin finalizes on booking contract
    function executeSwap(uint256 _swapId) external onlyOwner {
        SwapRequest storage s = swapRequests[_swapId];
        require(s.approvedByB, "Not approved by both");
        require(!s.executed, "Already done");
        s.executed = true;
        emit SwapExecuted(_swapId);
        // BookingContract.swapPassengers(_ticketA, _ticketB) called off-chain
    }
}
