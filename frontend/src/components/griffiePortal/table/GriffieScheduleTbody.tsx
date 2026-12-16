import GriffieScheduleTableRow from "./GriffieScheduleTableRow";
import type { CaseItem } from "../../../api/cases";

interface GriffieScheduleTbodyProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  openFor: number | null;
  onToggleOpen: (caseId: number) => void;
  onSendReason: (caseId: number, reason: string) => Promise<void>;
}

const GriffieScheduleTbody = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  openFor,
  onToggleOpen,
  onSendReason,
}: GriffieScheduleTbodyProps) => {
  const filtered = sessions
    .filter((session) => session.registry === selectedRegistry)
    .filter(
      (session) =>
        selectedChamber === "all" || session.chamber === selectedChamber,
    );

    const sorted = selectedChamber === "all" ? [...filtered].sort((a,b) => a.hour.localeCompare(b.hour)) : filtered;

  if (error) {
    return (
      <tbody>
        <tr>
          <td colSpan={7} className="px-4 py-3.5 text-sm text-red-600">
            {error}
          </td>
        </tr>
      </tbody>
    );
  }

  if (selectedRegistry === "") {
    return (
      <tbody>
        <tr>
          <td colSpan={7} className="px-4 py-3.5 text-sm text-gray-500">
            Kies eerst een rechtbank om de zaken te zien.
          </td>
        </tr>
      </tbody>
    );
  }

  const chamberCounters: Record<string, number> = {};

  return (
    <tbody className="text-sm">
      {sorted.map((session) => {
        chamberCounters[session.chamber] =
          (chamberCounters[session.chamber] || 0) + 1;

        return (
          <GriffieScheduleTableRow
            key={session.id}
            rowNumber={chamberCounters[session.chamber]}
            hour={session.hour}
            chamber={session.chamber}
            caseNumber={session.caseNumber}
            determinationCode={session.determinationCode}
            status={session.status}
            lateReason={session.lateReason}
            lateReasonAt={session.lateReasonAt}
            lateReasonBy={session.lateReasonBy}
            judgeMessage={session.judgeMessage}
            judgeMessageAt={session.judgeMessageAt}
            judgeMessageBy={session.judgeMessageBy}
            isOpen={openFor === session.id}
            isSent={Boolean(session.lateReason)}
            onToggle={() => onToggleOpen(session.id)}
            onSendReason={(reason) => onSendReason(session.id, reason)}
          />
        );
      })}
    </tbody>
  );
};

export default GriffieScheduleTbody;
