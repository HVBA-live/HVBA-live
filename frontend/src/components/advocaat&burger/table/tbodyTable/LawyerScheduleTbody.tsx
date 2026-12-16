import LawyerScheduleTableRow from "./LawyerScheduleTableRow";
import type { CaseItem } from "../../../../api/cases";

interface LawyerScheduleTbodyProps {
  sessions: CaseItem[];
  error: string | null;
  selectedChamber: string;
  selectedRegistry: string;
  onToggleSubscribe: (caseId: number) => void;
}

const LawyerScheduleTbody = ({
  sessions,
  error,
  selectedChamber,
  selectedRegistry,
  onToggleSubscribe,
}: LawyerScheduleTbodyProps) => {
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
          <td colSpan={6} className="px-4 py-3.5 text-sm text-red-600">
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
          <td colSpan={6} className="px-4 py-3.5 text-sm text-gray-500">
            Kies eerst een griffie om de zaken te zien.
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className="text-sm">
      {sorted.map((session) => (
        <LawyerScheduleTableRow
          key={session.id}
          id={session.id}
          hour={session.hour}
          chamber={session.chamber}
          caseNumber={session.caseNumber}
          determinationCode={session.determinationCode}
          status={session.status}
          isSubscribed={session.isSubscribed}
          judgeMessage={session.judgeMessage}
          judgeMessageAt={session.judgeMessageAt}
          judgeMessageBy={session.judgeMessageBy}
          onToggleSubscribe={onToggleSubscribe}
        />
      ))}
    </tbody>
  );
};

export default LawyerScheduleTbody;
