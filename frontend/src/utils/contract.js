import { ethers } from "ethers";
import BookingABI from "../abi/BookingContract.json";
import addresses from "../abi/addresses.json";

export function getBookingContract(signer) {
  return new ethers.Contract(
    addresses.BookingContract,
    BookingABI.abi,
    signer
  );
}
