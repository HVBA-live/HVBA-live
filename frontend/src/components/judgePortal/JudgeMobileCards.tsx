import type { CaseItem } from "../../api/cases";
import JudgeStatusBadge from "./JudgeStatusBadge";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Megaphone } from "lucide-react";
import JudgeMessageNote from "../cases/JudgeMessageNote";
import LateReasonForm from "../cases/LateReasonForm";

interface JudgeMobileCardsProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  onStatusChange: (id: number, status: string) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  canMove: boolean;
  onSendMessage: (caseId: number, message: string) => Promise<void>;
}

const getCardBackground = (status: string) => {
  if (status === "Bezig") return "bg-[#edf7f2] border-emerald-200";
  if (status === "Start binnenkort") return "bg-[#fefce8] border-amber-200";
  if (status === "Beëindigd")
    return "bg-gray-200 border-gray-300 text-gray-500";
  return "bg-white border-gray-200";
};

const JudgeMobileCards = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  onStatusChange,
  onMove,
  canMove,
  onSendMessage,
}: JudgeMobileCardsProps) => {
  const [openFor, setOpenFor] = useState<number | null>(null);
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

  const chamberCounters: Record<string, number> = {};

  return (
    <div className="space-y-3.5">
      {sorted.map((session,index) => {
        chamberCounters[session.chamber] =
          (chamberCounters[session.chamber] || 0) + 1;
        const rowNumber = chamberCounters[session.chamber];

        const isStartingSoon = session.status === "Start binnenkort";
        const isOngoing = session.status === "Bezig";
        const isFinished = session.status === "Beëindigd";

        const time = session.lateReasonAt
          ? new Date(session.lateReasonAt).toLocaleTimeString("nl-BE", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : null;
        const details = [time, session.lateReasonBy]
          .filter(Boolean)
          .join(" · ");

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
              <div className="flex items-center gap-2 shrink-0">
                <JudgeStatusBadge status={session.status} />

                {canMove && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onMove(index, index - 1)}
                      disabled={index === 0}
                      title="Zitting omhoog"
                      aria-label="Zitting omhoog"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 bg-white text-[#005a9c] hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMove(index, index + 1)}
                      disabled={index === filtered.length - 1}
                      title="Zitting omlaag"
                      aria-label="Zitting omlaag"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 bg-white text-[#005a9c] hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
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

            <div className="flex items-center justify-between pt-1">
              <div className="inline-flex items-center gap-1.5 text-[#003d66] font-semibold text-xs">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 text-[#005a9c]"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span>{session.subscriberCount ?? 0}</span>
              </div>

              <div
                title={
                  session.isPoliceConfirmed
                    ? "Politie bevestigd (OK)"
                    : "Wacht op politie"
                }
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors ${
                  session.isPoliceConfirmed
                    ? "bg-[#16a34a] text-white"
                    : "border border-gray-300 text-gray-300 bg-white/60"
                }`}
              >
                {session.isPoliceConfirmed ? (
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
                ) : null}
              </div>
            </div>

            <div className="pt-1">
              {isOngoing ? (
                <button
                  type="button"
                  onClick={() => onStatusChange(session.id, "Beëindigd")}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-[#005a9c] text-white hover:bg-[#00487c] transition-colors cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3.5 h-3.5 shrink-0"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                  </svg>
                  <span>Beëindigen</span>
                </button>
              ) : isFinished ? (
                <button
                  type="button"
                  onClick={() => onStatusChange(session.id, "Gepland")}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-gray-600 text-white hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3.5 h-3.5 shrink-0"
                  >
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  <span>Herstarten</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {isStartingSoon ? (
                    <button
                      type="button"
                      onClick={() => onStatusChange(session.id, "Gepland")}
                      className="w-full py-2.5 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-gray-500 text-white hover:bg-gray-600 transition-colors cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-3.5 h-3.5 shrink-0"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="m15 9-6 6" />
                        <path d="m9 9 6 6" />
                      </svg>
                      <span>Start annuleren</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onStatusChange(session.id, "Start binnenkort")
                      }
                      className="w-full py-2.5 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-[#eab308] text-white hover:bg-[#ca8a04] transition-colors cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-3.5 h-3.5 shrink-0"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                      <span>Start binnenkort</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onStatusChange(session.id, "Bezig")}
                    className="w-full py-2.5 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-[#16a34a] text-white hover:bg-[#15803d] transition-colors cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3.5 h-3.5 shrink-0"
                    >
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    <span>Start</span>
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              aria-expanded={openFor === session.id}
              onClick={() =>
                setOpenFor(openFor === session.id ? null : session.id)
              }
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 border border-[#d7e1ed] bg-white text-[#07376c] hover:bg-[#f0f4f9] transition-colors cursor-pointer"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Wijziging melden</span>
            </button>

            {openFor === session.id && (
              <LateReasonForm
                placeholder="Wijziging aan de zitting"
                onSend={async (message) => {
                  await onSendMessage(session.id, message);
                  setOpenFor(null);
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default JudgeMobileCards;
