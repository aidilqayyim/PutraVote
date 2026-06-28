import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import WalletConnector from './components/WalletConnector';
import VotingPanel from './components/VotingPanel';

const App = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');

  return (
    <div className="relative min-h-screen overflow-hidden text-slate-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ambient-orb ambient-orb-left" />
        <div className="ambient-orb ambient-orb-right" />
        <div className="ambient-grid absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <header className="slim-bar flex items-center justify-between gap-4 rounded-[22px] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white text-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.08)]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">PutraVote</h1>
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <span className="h-2 w-2 rounded-full bg-yellow-400" />
                <span className="h-2 w-2 rounded-full bg-red-500" />
              </div>
              <p className="text-xs text-white">Wilayah Persekutuan</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          </div>
        </header>

        <main className="mt-6 space-y-6">
          <WalletConnector
            isConnected={isConnected}
            walletAddress={walletAddress}
            onConnect={(address) => {
              setIsConnected(true);
              setWalletAddress(address);
            }}
            onDisconnect={() => {
              setIsConnected(false);
              setWalletAddress('');
            }}
          />

          {isConnected ? (
            <VotingPanel />
          ) : (
            <div className="glass-panel rounded-[28px] p-6 text-center shadow-[0_24px_90px_rgba(15,23,42,0.08)]">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-blue-600">Connect wallet</p>
              <h3 className="mt-3 text-2xl font-semibold text-slate-900">Start voting.</h3>
            </div>
          )}

          <section className="glass-panel rounded-[28px] p-5 shadow-[0_24px_90px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-red-600">How to vote</p>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl bg-white px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">1. Connect wallet</p>
                <p className="mt-1 text-sm text-slate-600">Open MetaMask.</p>
              </div>
              <div className="rounded-2xl bg-blue-50 px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">2. Choose candidate</p>
                <p className="mt-1 text-sm text-slate-600">Pick one name.</p>
              </div>
              <div className="rounded-2xl bg-yellow-50 px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">3. Submit vote</p>
                <p className="mt-1 text-sm text-slate-600">Confirm once.</p>
              </div>
              <div className="rounded-2xl bg-red-50 px-4 py-4">
                <p className="text-sm font-semibold text-slate-900">4. View results</p>
                <p className="mt-1 text-sm text-slate-600">See live totals.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;
