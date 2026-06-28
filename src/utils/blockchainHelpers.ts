// src/utils/blockchainHelpers.ts
import { BrowserProvider, ethers } from "ethers";
import VotingContractABI from "../../artifacts/contracts/Voting.sol/Voting.json";

// const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS!;
// const CONTRACT_ADDRESS = import.meta.env.CONTRACT_ADDRESS!;
const CONTRACT_ADDRESS = "0x8FF2dd57627b655520b2C28AdEeA272b240821F3";
const SEPOLIA_CHAIN_ID = 11155111n;
const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";

async function ensureSepolia(provider: BrowserProvider) {
    let network = await provider.getNetwork();

    if (network.chainId === SEPOLIA_CHAIN_ID) {
        return;
    }

    try {
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
        });
    } catch (switchError: any) {
        throw new Error(
            switchError?.message ||
                `Wrong network selected in MetaMask. Please switch to Sepolia (chainId ${SEPOLIA_CHAIN_ID.toString()}). Current chainId: ${network.chainId.toString()}`
        );
    }

    network = await provider.getNetwork();
    if (network.chainId !== SEPOLIA_CHAIN_ID) {
        throw new Error(
            `Wrong network selected in MetaMask. Please switch to Sepolia (chainId ${SEPOLIA_CHAIN_ID.toString()}). Current chainId: ${network.chainId.toString()}`
        );
    }
}

async function ensureContractExists(provider: BrowserProvider) {
    const code = await provider.getCode(CONTRACT_ADDRESS);
    if (!code || code === "0x") {
        const network = await provider.getNetwork();
        throw new Error(
            `No contract code found at ${CONTRACT_ADDRESS} on chainId ${network.chainId.toString()}. Update CONTRACT_ADDRESS with your deployed Voting contract address on Sepolia.`
        );
    }
}


export async function getProviderAndContract() {
    if (!window.ethereum) throw new Error("MetaMask not installed");
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    await ensureSepolia(provider);
    await ensureContractExists(provider);

    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, VotingContractABI.abi, signer);
    return { contract, signer };
}

export async function getCandidates() {
    const { contract } = await getProviderAndContract();
    const count = await contract.getCandidateCount();
    const promises = [];
    for (let i = 0; i < count; i++) {
        promises.push(contract.getCandidate(i));
    }
    const rawCandidates = await Promise.all(promises);
    return rawCandidates.map((c, index) => ({
        id: index,
        name: c.name,
        party: c.party,
        image: c.imageURL,
        slogan: c.slogan,
        platform: c.platform,
    }));
}

export async function voteForCandidate(candidateId: number) {
    const { contract } = await getProviderAndContract();
    const tx = await contract.vote(candidateId);
    await tx.wait();
}

export async function hasVoted(address: string) {
    const { contract } = await getProviderAndContract();
    return await contract.hasVoted(address);
}

export async function getVoteCounts() {
    const { contract } = await getProviderAndContract();
    const count = await contract.getCandidateCount();
    const promises = [];
    for (let i = 0; i < count; i++) {
        promises.push(contract.getVoteCount(i));
    }
    const counts = await Promise.all(promises);
    return counts.map((c) => parseInt(c.toString()));
}

export const truncateAddress = (address: string) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};