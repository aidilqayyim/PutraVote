import { useState, useEffect } from "react";
import { BarChart3, CheckCircle2, LoaderCircle, ShieldCheck, Vote } from "lucide-react";
import {
  getCandidates,
  voteForCandidate,
  getVoteCounts,
  hasVoted,
} from "../utils/blockchainHelpers";

interface Candidate {
  id: number;
  name: string;
  party: string;
  image: string;
  slogan: string;
  platform: string[];
}

const VotingPanel = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [voteCount, setVoteCount] = useState<number[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [hasUserVoted, setHasUserVoted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load blockchain data on mount
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);

      try {
        // Get connected wallet address
        if (!window.ethereum) throw new Error("MetaMask not detected");
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        const address = accounts[0];

        // Fetch candidates
        const candidatesFromChain = await getCandidates();
        setCandidates(candidatesFromChain);

        // Fetch vote counts
        const counts = await getVoteCounts();
        setVoteCount(counts);

        // Check if user has voted
        const voted = await hasVoted(address);
        setHasUserVoted(voted);
      } catch (err: any) {
        setError(err.message || "Failed to load blockchain data");
      }

      setLoading(false);
    }

    loadData();

    // Optionally: setup interval to refresh vote counts every 10s
    const interval = setInterval(async () => {
      try {
        const counts = await getVoteCounts();
        setVoteCount(counts);
      } catch {
        // silently fail refresh
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleVote = async (candidateId: number) => {
    if (hasUserVoted) return alert("You have already voted!");

    try {
      setSelectedCandidate(candidateId);
      await voteForCandidate(candidateId);

      // Refresh vote counts & mark user voted
      const counts = await getVoteCounts();
      setVoteCount(counts);
      setHasUserVoted(true);

      alert("Vote successfully submitted!");
    } catch (err: any) {
      alert(err.message || "Vote failed");
    } finally {
      setSelectedCandidate(null);
    }
  };

  if (loading) {
    return (
      <div className="glass-panel rounded-[32px] p-10 text-center shadow-[0_24px_90px_rgba(15,23,42,0.08)]">
        <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-slate-500" />
        <p className="mt-4 text-lg font-semibold text-slate-900">Loading votes</p>
        <p className="mt-2 text-sm text-slate-600">Please wait a moment.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel rounded-[32px] p-10 text-center shadow-[0_24px_90px_rgba(15,23,42,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">Network issue</p>
        <h3 className="mt-4 text-2xl font-semibold text-slate-900">Unable to load votes</h3>
        <p className="mt-3 text-sm leading-7 text-slate-600">{error}</p>
      </div>
    );
  }

  const totalVotes = voteCount.reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-[32px] p-6 shadow-[0_24px_90px_rgba(15,23,42,0.08)] sm:p-8">
        <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-red-600">
              Election board
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              2026 Provincial Elections
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              Choose one candidate and vote.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Candidates</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{candidates.length}</p>
            </div>
            <div className="rounded-2xl border border-yellow-200 bg-yellow-50 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Votes cast</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{totalVotes.toLocaleString()}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Ballot</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{hasUserVoted ? 'Done' : 'Open'}</p>
            </div>
          </div>
        </div>

        {hasUserVoted && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-slate-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>You have already voted.</span>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {candidates.map((candidate, index) => {
          const candidateVotes = voteCount[index] || 0;
          const percentage = totalVotes ? (candidateVotes / totalVotes) * 100 : 0;
          const isSubmitting = selectedCandidate === candidate.id;

          return (
            <article
              key={candidate.id}
              className={`candidate-card rounded-[30px] border p-6 shadow-[0_24px_90px_rgba(15,23,42,0.08)] transition-transform duration-300 hover:-translate-y-1 ${
                isSubmitting ? 'border-slate-400' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src={candidate.image}
                      alt={candidate.name}
                      className="h-24 w-24 rounded-3xl object-cover ring-1 ring-white/15"
                    />
                    <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-lg">
                      <Vote className="h-4 w-4" />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">
                      Candidate {index + 1}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-slate-900">{candidate.name}</h3>
                    <p className="mt-1 text-sm font-medium text-slate-600">{candidate.party}</p>
                  </div>
                </div>

                <div className="rounded-full border border-yellow-200 bg-yellow-50 px-3 py-2 text-xs uppercase tracking-[0.3em] text-yellow-700">
                  {candidateVotes.toLocaleString()} votes
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-600 italic">“{candidate.slogan}”</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {candidate.platform.map((item, platformIndex) => (
                  <span
                    key={platformIndex}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Live support</span>
                  <span>{percentage.toFixed(1)}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-200">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-blue-500 via-yellow-400 to-red-500 transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => handleVote(candidate.id)}
                disabled={hasUserVoted || isSubmitting}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-yellow-50 px-5 py-4 text-sm font-semibold text-slate-900 transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="h-5 w-5 animate-spin" />
                    Submitting vote
                  </>
                ) : hasUserVoted ? (
                  <>
                    <ShieldCheck className="h-5 w-5" />
                    Vote locked
                  </>
                ) : (
                  <>
                    <Vote className="h-5 w-5" />
                    Vote for {candidate.name}
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>

      <div className="glass-panel rounded-[32px] p-6 shadow-[0_24px_90px_rgba(46,87,255,0.12)] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3 text-sky-600">
              <BarChart3 className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-[0.35em]">Live results</span>
            </div>
            <h3 className="mt-3 text-2xl font-semibold text-slate-900">Live vote count</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Results update here.
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Total votes</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{totalVotes.toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {candidates.map((candidate, index) => {
            const candidateVotes = voteCount[index] || 0;
            const percentage = totalVotes ? (candidateVotes / totalVotes) * 100 : 0;

            return (
              <div key={candidate.id} className="rounded-[26px] border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-red-600">{candidate.party}</p>
                    <h4 className="mt-2 text-xl font-semibold text-slate-900">{candidate.name}</h4>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-right">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Votes</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">{candidateVotes.toLocaleString()}</p>
                  </div>
                </div>

                <div className="mt-4 h-2 rounded-full bg-slate-200">
                  <div className="h-2 rounded-full bg-gradient-to-r from-blue-500 via-yellow-400 to-red-500 transition-all duration-1000" style={{ width: `${percentage}%` }} />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>Share of total</span>
                  <span>{percentage.toFixed(1)}%</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-slate-700">
            <ShieldCheck className="h-4 w-4" />
            Votes stay secure on the blockchain
          </p>
        </div>
      </div>
    </div>
  );
};

export default VotingPanel;
