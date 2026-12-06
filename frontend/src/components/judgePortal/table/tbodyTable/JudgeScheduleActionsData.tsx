interface JudgeScheduleActionsDataProps {
  id: number;
  status: string;
  onStatusChange: (id: number, status: string) => void;
}

const JudgeScheduleActionsData = ({
  id,
  status,
  onStatusChange,
}: JudgeScheduleActionsDataProps) => {
  const isStartingSoon = status === "Start binnenkort";
  const isOngoing = status === "Bezig";
  const isFinished = status === "Afgehandeld";

  // 1. Status "Bezig": 1 blauwe knop "Zaak beëindigen"
  if (isOngoing) {
    return (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onStatusChange(id, "Afgehandeld")}
            className="w-62 py-2 px-4 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-[#005a9c] text-white border border-transparent hover:bg-[#00487c] transition-colors cursor-pointer"
          >
            {/* Vierkant stop-icoon */}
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
            <span>Zaak beëindigen</span>
          </button>
        </div>
      </td>
    );
  }

  // 2. Status "Afgehandeld": 1 knop "Zaak herstarten" -> zet status terug op "Gepland"
  if (isFinished) {
    return (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onStatusChange(id, "Gepland")}
            className="w-62 py-2 px-4 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-gray-600 text-white border border-transparent hover:bg-gray-700 transition-colors cursor-pointer"
          >
            {/* Herstart-icoon */}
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
            <span>Zaak herstarten</span>
          </button>
        </div>
      </td>
    );
  }

  // 3. Status "Gepland" of "Start binnenkort": 2 knoppen naast elkaar
  return (
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-2">
        {isStartingSoon ? (
          /* Grijze knop: Zaak annuleren -> zet status terug op "Gepland" */
          <button
            type="button"
            onClick={() => onStatusChange(id, "Gepland")}
            className="w-36 py-2 px-3 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-gray-500 text-white border border-transparent hover:bg-gray-600 transition-colors cursor-pointer"
          >
            {/* Kruisje in cirkel */}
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
            <span>Zaak annuleren</span>
          </button>
        ) : (
          /* Gele knop: Start binnenkort -> zet status op "Start binnenkort" */
          <button
            type="button"
            onClick={() => onStatusChange(id, "Start binnenkort")}
            className="w-36 py-2 px-3 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-[#eab308] text-white border border-transparent hover:bg-[#ca8a04] transition-colors cursor-pointer"
          >
            {/* Vinkje in cirkel */}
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

        {/* Knop 2: Start */}
        <button
          type="button"
          onClick={() => onStatusChange(id, "Bezig")}
          className="w-24 py-2 px-3 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-[#16a34a] text-white border border-transparent hover:bg-[#15803d] transition-colors cursor-pointer"
        >
          {/* Play-icoon */}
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
    </td>
  );
};

export default JudgeScheduleActionsData;