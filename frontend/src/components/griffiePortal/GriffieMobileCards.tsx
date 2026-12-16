import { Check, Clock } from "lucide-react";
import type { CaseItem } from "../../api/cases";
import PoliceStatusBadge from "../policePortal/PoliceStatusBadge";
import LateReasonForm from "../cases/LateReasonForm";
import JudgeMessageNote from "../cases/JudgeMessageNote";

interface GriffieMobileCardsProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  openFor: number | null;
  onToggleOpen: (caseId: number) => void;
  onSendReason: (caseId: number, reason: string) => Promise<void>;
}

const getCardBackground = (status: string) => {
  if (status === "Bezig") return "bg-[#edf7f2] border-emerald-200";
  if (status === "Start binnenkort") return "bg-[#fefce8] border-amber-200";
  if (status === "Afgehandeld" || status === "Beëindigd")
    return "bg-gray-200 border-gray-300 text-gray-500";
  return "bg-white border-gray-200";
};

const GriffieMobileCards = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  openFor,
  onToggleOpen,
  onSendReason,
}: GriffieMobileCardsProps) => {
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
        Kies eerst een rechtbank om de zaken te zien.
      </div>
    );
  }

  const chamberCounters: Record<string, number> = {};

  return (
    <div className="space-y-3.5">
      {sorted.map((session) => {
        chamberCounters[session.chamber] =
          (chamberCounters[session.chamber] || 0) + 1;
        const rowNumber = chamberCounters[session.chamber];

        const isOpen = openFor === session.id;
        const isSent = Boolean(session.lateReason);

        const time = session.lateReasonAt
          ? new Date(session.lateReasonAt).toLocaleTimeString("nl-BE", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : null;
        const details = [time, session.lateReasonBy]
          .filter(Boolean)
          .join(" · ");

        let buttonColors =
          "border-[#d7e1ed] bg-white text-[#07376c] hover:bg-[#f0f4f9]";
        if (isOpen)
          buttonColors = "border-[#005a9c] bg-[#e0edff] text-[#005a9c]";
        if (isSent)
          buttonColors = "border-[#109648] bg-emerald-50 text-[#109648]";

        return (
          <div
            key={session.id}
            className={`rounded-xl border p-4 shadow-sm space-y-3 ${getCardBackground(
              session.status,
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-gray-600">
                <span className="text-gray-400">Nr. {rowNumber}</span>
                <span className="mx-1.5 text-gray-300">•</span>
                <span className="font-bold text-gray-900">{session.hour}</span>
                <span className="mx-1.5 text-gray-300">•</span>
                <span className="font-medium text-gray-700">
                  Kamer {session.chamber}
                </span>
              </div>
              <PoliceStatusBadge status={session.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-0.5">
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

              <div>
                <p className="text-[11px] text-gray-500 mb-0.5">
                  Vaststellingscode
                </p>
                <p className="text-sm font-medium text-gray-800">
                  {session.determinationCode}
                </p>
              </div>
            </div>

            {session.lateReason && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {session.lateReason}
                {details && (
                  <span className="text-amber-600"> · {details}</span>
                )}
              </div>
            )}

            {session.judgeMessage && (
              <JudgeMessageNote
                message={session.judgeMessage}
                messageAt={session.judgeMessageAt}
                messageBy={session.judgeMessageBy}
              />
            )}

            <div className="pt-1">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggleOpen(session.id)}
                className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${buttonColors}`}
              >
                {isSent ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSent ? "Melding verstuurd (wijzigen)" : "Melding"}
                </span>
              </button>
            </div>

            {isOpen && (
              <div className="pt-1 border-t border-gray-200/80">
                <LateReasonForm
                  onSend={(reason) => onSendReason(session.id, reason)}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default GriffieMobileCards;
