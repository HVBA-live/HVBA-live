import { useAuth } from "react-oidc-context";
import { useEffect, useState } from "react";
import GriffieScheduleTableRow from "./GriffieScheduleTableRow";
import { getCases, sendLateReason, type CaseItem } from "../../../api/cases";
import { useCaseStatusUpdates } from "../../../hooks/useCaseStatusUpdates";

interface GriffieScheduleTbodyProps {
  selectedChamber: string;
  selectedRegistry: string;
}

const GriffieScheduleTbody = ({
  selectedChamber,
  selectedRegistry,
}: GriffieScheduleTbodyProps) => {
  const [sessions, setSessions] = useState<CaseItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [openFor, setOpenFor] = useState<number | null>(null);
  const auth = useAuth();

  useCaseStatusUpdates(setSessions);

  useEffect(() => {
    let ignore = false;

    const fetchFunction = async () => {
      try {
        const cases = await getCases();
        if (!ignore) {
          setSessions(cases);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Onbekende fout");
        }
      }
    };

    fetchFunction();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSendReason = async (caseId: number, reason: string) => {
    const profile = auth.user?.profile;
    const name =
      [profile?.given_name, profile?.family_name].filter(Boolean).join(" ") ||
      profile?.email;

    const result = await sendLateReason(
      caseId,
      reason,
      name,
      auth.user?.access_token,
    );
    setSessions((current) =>
      current.map((session) =>
        session.id === caseId ? { ...session, ...result } : session,
      ),
    );
    setOpenFor(null);
  };

  const filtered = sessions
    .filter((session) => session.registry === selectedRegistry)
    .filter(
      (session) =>
        selectedChamber === "all" || session.chamber === selectedChamber,
    );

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
      {filtered.map((session) => {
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
            isOpen={openFor === session.id}
            isSent={Boolean(session.lateReason)}
            onToggle={() =>
              setOpenFor(openFor === session.id ? null : session.id)
            }
            onSendReason={(reason) => handleSendReason(session.id, reason)}
          />
        );
      })}
    </tbody>
  );
};

export default GriffieScheduleTbody;
