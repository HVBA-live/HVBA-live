import type { CaseItem } from "../../api/cases";
import LawyerStatusBadge from "./LawyerStatusBadge";
import JudgeMessageNote from "../cases/JudgeMessageNote";

interface LawyerMobileCardsProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  onToggleSubscribe: (caseId: number) => void;
}

const getCardBackground = (status: string) => {
  if (status === "Bezig") return "bg-[#edf7f2] border-emerald-200";
  if (status === "Start binnenkort") return "bg-[#fefce8] border-amber-200";
  if (status === "Beëindigd")
    return "bg-gray-200 border-gray-300 text-gray-500";
  return "bg-white border-gray-200";
};

const LawyerMobileCards = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  onToggleSubscribe,
}: LawyerMobileCardsProps) => {
  const filtered = sessions
    .filter((session) => session.registry === selectedRegistry)
    .filter(
      (session) =>
        selectedChamber === "all" || session.chamber === selectedChamber,
    );

    const sorted = selectedChamber === "all" ? [...filtered].sort((a,b) => a.hour.localeCompare(b.hour)) : filtered;

  if (error) {
    return (
      <div className="p-4 rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
        {error}
      </div>
    );
  }

  if (selectedRegistry === "") {
    return (
      <div className="p-4 rounded-lg border border-gray-200 bg-white text-sm text-gray-500">
        Kies eerst een griffie om de zaken te zien.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {sorted.map((session) => (
        <div
          key={session.id}
          className={`rounded-xl border p-4 shadow-sm space-y-3 ${getCardBackground(
            session.status,
          )}`}
        >
          {/* Bovenste rij: Uur • Kamer + Statusbadge */}
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-gray-600">
              <span className="font-bold text-gray-900">{session.hour}</span>
              <span className="mx-1.5 text-gray-300">•</span>
              <span className="font-medium text-gray-700">
                Kamer {session.chamber}
              </span>
            </div>
            <LawyerStatusBadge status={session.status} />
          </div>

          {/* Rolnummer & Vaststellingscode */}
          <div className="space-y-1.5 pt-0.5">
            <div>
              <p className="text-[11px] text-gray-500 mb-0.5">Rolnummer</p>
              <div className="flex items-center gap-1.5 text-[#003d66] font-semibold text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 text-[#005a9c] shrink-0"
                >
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <line x1="10" y1="9" x2="8" y2="9" />
                </svg>
                <span>{session.caseNumber}</span>
              </div>
            </div>

            <p className="text-xs text-gray-600">
              Vaststellingscode:{" "}
              <span className="font-medium text-gray-800">
                {session.determinationCode}
              </span>
            </p>
          </div>

          {session.judgeMessage && (
            <JudgeMessageNote
              message={session.judgeMessage}
              messageAt={session.judgeMessageAt}
              messageBy={session.judgeMessageBy}
            />
          )}

          {/* Abonneer-knop */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onToggleSubscribe(session.id)}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                session.isSubscribed
                  ? "bg-white border border-gray-200 text-gray-800 hover:bg-gray-50"
                  : "bg-[#005a9c] text-white border border-transparent hover:bg-[#00487c]"
              }`}
            >
              {session.isSubscribed && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5"
                >
                  <path d="m20 6-11 11-5-5" />
                </svg>
              )}
              <span>{session.isSubscribed ? "Geabonneerd" : "Abonneren"}</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LawyerMobileCards;
