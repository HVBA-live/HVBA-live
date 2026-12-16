import PoliceScheduleTableRow from "./PoliceScheduleTableRow";
import type { CaseItem } from "../../../../api/cases";

interface PoliceScheduleTbodyProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  onToggleConfirm: (caseId: number) => void;
}

const PoliceScheduleTbody = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  onToggleConfirm,
}: PoliceScheduleTbodyProps) => {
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
            Kies eerst een griffie om de zaken te zien.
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
        const rowNumber = chamberCounters[session.chamber];

        return (
          <PoliceScheduleTableRow
            key={session.id}
            id={session.id}
            rowNumber={rowNumber}
            hour={session.hour}
            chamber={session.chamber}
            caseNumber={session.caseNumber}
            determinationCode={session.determinationCode}
            status={session.status}
            isConfirmed={session.isPoliceConfirmed}
            judgeMessage={session.judgeMessage}
            judgeMessageAt={session.judgeMessageAt}
            judgeMessageBy={session.judgeMessageBy}
            onToggleConfirm={onToggleConfirm}
          />
        );
      })}
    </tbody>
  );
};

export default PoliceScheduleTbody;
