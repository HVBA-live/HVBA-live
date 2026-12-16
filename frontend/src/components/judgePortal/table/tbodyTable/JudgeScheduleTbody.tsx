import JudgeScheduleTableRow from "./JudgeScheduleTableRow";
import type { CaseItem } from "../../../../api/cases";
import { useState } from "react";

interface JudgeScheduleTbodyProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  onStatusChange: (id: number, status: string) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  canMove: boolean;
  onSendMessage: (caseId: number, message: string) => Promise<void>;
}

const JudgeScheduleTbody = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  onStatusChange,
  onMove,
  canMove,
  onSendMessage,
}: JudgeScheduleTbodyProps) => {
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
      <tbody>
        <tr>
          <td colSpan={canMove ? 11 : 10} className="px-4 py-3.5 text-sm text-red-600">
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
          <td colSpan={canMove ? 11 : 10} className="px-4 py-3.5 text-sm text-gray-500">
            Kies eerst een griffie om de zaken te zien.
          </td>
        </tr>
      </tbody>
    );
  }

  const chamberCounters: Record<string, number> = {};

  return (
    <tbody className="text-sm">
      {sorted.map((session, index) => {
        chamberCounters[session.chamber] =
          (chamberCounters[session.chamber] || 0) + 1;
        const rowNumber = chamberCounters[session.chamber];

        return (
          <JudgeScheduleTableRow
            key={session.id}
            id={session.id}
            rowNumber={rowNumber}
            hour={session.hour}
            chamber={session.chamber}
            caseNumber={session.caseNumber}
            determinationCode={session.determinationCode}
            status={session.status}
            subscriberCount={session.subscriberCount}
            isPoliceConfirmed={session.isPoliceConfirmed}
            lateReason={session.lateReason}
            lateReasonAt={session.lateReasonAt}
            lateReasonBy={session.lateReasonBy}
            judgeMessage={session.judgeMessage}
            judgeMessageAt={session.judgeMessageAt}
            judgeMessageBy={session.judgeMessageBy}
            isMessageOpen={openFor === session.id}
            onToggleMessage={() =>
              setOpenFor(openFor === session.id ? null : session.id)
            }
            onSendMessage={async (message) => {
              await onSendMessage(session.id, message);
              setOpenFor(null);
            }}
            onStatusChange={onStatusChange}
            index={index}
            isFirst={index === 0}
            isLast={index === sorted.length - 1}
            canMove={canMove}
            onMove={onMove}
          />
        );
      })}
    </tbody>
  );
};

export default JudgeScheduleTbody;
