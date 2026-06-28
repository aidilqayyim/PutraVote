import artifact from "../../artifacts/contracts/Voting.sol/Voting.json";
import { BrowserProvider, Contract } from "ethers";

const CONTRACT_ADDRESS = "0x8FF2dd57627b655520b2C28AdEeA272b240821F3"; 

export async function getCandidates() {
  const provider = new BrowserProvider(window.ethereum);
  const abi = artifact.abi;
  const contract = new Contract(CONTRACT_ADDRESS, abi, provider);

  const count = await contract.getCandidateCount();
  const candidates = [];

  for (let i = 0; i < count; i++) {
    const candidate = await contract.getCandidate(i);
    candidates.push(candidate);
  }

  return candidates;
}
