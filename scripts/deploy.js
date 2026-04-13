const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying contracts...");

  // Deploy BookingContract
  const Booking = await ethers.getContractFactory("BookingContract");
  const booking = await Booking.deploy();
  await booking.waitForDeployment();
  console.log("BookingContract deployed to:", await booking.getAddress());

  // Deploy WLQueueContract
  const WLQueue = await ethers.getContractFactory("WLQueueContract");
  const wlqueue = await WLQueue.deploy();
  await wlqueue.waitForDeployment();
  console.log("WLQueueContract deployed to:", await wlqueue.getAddress());

  // Deploy SwapContract
  const Swap = await ethers.getContractFactory("SwapContract");
  const swap = await Swap.deploy();
  await swap.waitForDeployment();
  console.log("SwapContract deployed to:", await swap.getAddress());

  // Save addresses to file for frontend
  const fs = require("fs");
  const addresses = {
    BookingContract: await booking.getAddress(),
    WLQueueContract: await wlqueue.getAddress(),
    SwapContract: await swap.getAddress(),
  };
  fs.writeFileSync("./frontend/src/abi/addresses.json", JSON.stringify(addresses, null, 2));
  console.log("Addresses saved to frontend/src/abi/addresses.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
