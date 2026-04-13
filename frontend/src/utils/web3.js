import { ethers } from "ethers";

export async function connectWallet() {
  if (!window.ethereum) {
    alert("Install MetaMask first!");
    return null;
  }

  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  console.log("Connected account:", accounts[0]);

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner(accounts[0]);
  const address = await signer.getAddress();
  return { provider, signer, address };
}

export async function switchToMumbai() {
  await window.ethereum.request({
    method: "wallet_addEthereumChain",
    params: [{
      chainId: "0x13881",
      chainName: "Polygon Mumbai",
      rpcUrls: ["https://rpc-mumbai.maticvigil.com"],
      nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
      blockExplorerUrls: ["https://mumbai.polygonscan.com/"],
    }],
  });
}
