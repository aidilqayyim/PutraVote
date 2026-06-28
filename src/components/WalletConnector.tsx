import React from 'react';
import { ArrowRight, Fingerprint, LogOut, ShieldCheck, Wallet } from 'lucide-react';
import { BrowserProvider } from 'ethers';
import { truncateAddress } from '../utils/blockchainHelpers';

interface Props {
  isConnected: boolean;
  walletAddress: string;
  onConnect: (address: string) => void;
  onDisconnect: () => void;
}

const WalletConnector: React.FC<Props> = ({ isConnected, walletAddress, onConnect, onDisconnect }) => {
  const handleConnect = async () => {
    if (!window.ethereum) {
      alert('MetaMask is not installed. Please install it to use this feature.');
      return;
    }

    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      onConnect(address);
    } catch (err) {
      console.error('MetaMask connection error:', err);
      alert('Failed to connect wallet. See console for details.');
    }
  };

  return (
    <div className="glass-panel rounded-[28px] p-5 shadow-[0_24px_90px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-blue-600">
            Wallet
          </p>
          <h2 className="mt-3 text-xl font-semibold text-slate-900">Connect to vote</h2>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-3 text-blue-600">
          <ShieldCheck className="h-5 w-5" />
        </div>
      </div>

      {!isConnected ? (
        <button
          onClick={handleConnect}
          className="mt-6 flex w-full items-center justify-between rounded-2xl border border-blue-200 bg-white px-5 py-4 text-left transition-transform duration-300 hover:-translate-y-0.5 hover:border-blue-300"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Wallet className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">Connect MetaMask</span>
              <span className="block text-xs text-slate-600">Tap to begin</span>
            </span>
          </span>
          <ArrowRight className="h-5 w-5 text-blue-500" />
        </button>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 px-4 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-100 text-yellow-700">
                <Fingerprint className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-yellow-700">Connected</p>
                <p className="mt-1 font-mono text-sm text-slate-900">{truncateAddress(walletAddress)}</p>
              </div>
            </div>
          </div>

          <button
            onClick={onDisconnect}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-red-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" />
            Disconnect wallet
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletConnector;
