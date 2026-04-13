const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BookingContract", function () {
  let booking, owner, user1, user2;

  beforeEach(async () => {
    [owner, user1, user2] = await ethers.getSigners();
    const Booking = await ethers.getContractFactory("BookingContract");
    booking = await Booking.deploy();

    await booking.verifyUser(user1.address);
    await booking.verifyUser(user2.address);

    await booking.setBookingWindow(user1.address, 0);
    await booking.setBookingWindow(user2.address, 0);
  });

  it("Should book a ticket successfully", async () => {
    const tx = await booking.connect(user1).bookTicket(
      "12345", "SL", 45, Math.floor(Date.now()/1000) + 86400*7,
      { value: ethers.parseEther("0.01") }
    );
    await tx.wait();
    const tickets = await booking.getUserTickets(user1.address);
    expect(tickets.length).to.equal(1);
  });

  it("Should enforce per-wallet booking limit", async () => {
    await booking.connect(user1).bookTicket("12345", "SL", 45, Math.floor(Date.now()/1000)+86400*7, { value: ethers.parseEther("0.01") });
    await booking.connect(user1).bookTicket("12345", "SL", 46, Math.floor(Date.now()/1000)+86400*7, { value: ethers.parseEther("0.01") });
    await expect(
      booking.connect(user1).bookTicket("12345", "SL", 47, Math.floor(Date.now()/1000)+86400*7, { value: ethers.parseEther("0.01") })
    ).to.be.revertedWith("Booking limit reached");
  });

  it("Should reject unverified users", async () => {
    const [,,, unverified] = await ethers.getSigners();
    await expect(
      booking.connect(unverified).bookTicket("12345", "SL", 45, Math.floor(Date.now()/1000)+86400*7, { value: ethers.parseEther("0.01") })
    ).to.be.revertedWith("User not KYC verified");
  });

  it("Should cancel and refund correctly", async () => {
    await booking.connect(user1).bookTicket("12345", "SL", 45, Math.floor(Date.now()/1000)+86400*7, { value: ethers.parseEther("0.01") });
    const balanceBefore = await ethers.provider.getBalance(user1.address);
    const tx = await booking.connect(user1).cancelTicket(1);
    await tx.wait();
    const balanceAfter = await ethers.provider.getBalance(user1.address);
    expect(balanceAfter).to.be.gt(balanceBefore);
  });
});
