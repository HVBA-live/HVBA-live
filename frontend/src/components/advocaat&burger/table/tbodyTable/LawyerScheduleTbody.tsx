import { useEffect, useState, useRef } from "react";
import { useAuth } from "react-oidc-context";
import LawyerScheduleTableRow from "./LawyerScheduleTableRow";
import { getCases, toggleCaseSubscription, type CaseItem } from "../../../../api/cases";
import { useCaseStatusUpdates } from "../../../../hooks/useCaseStatusUpdates";
import { createPortal } from "react-dom";

interface LawyerScheduleTbodyProps {
  selectedChamber: string;
  selectedRegistry: string;
}

const LawyerScheduleTbody = ({ selectedChamber, selectedRegistry }: LawyerScheduleTbodyProps) => {
  const auth = useAuth();
  const userId = auth.user?.profile.sub;
  const userEmail = auth.user?.profile.email;
  const accessToken = auth.user?.access_token;

  const [sessions, setSessions] = useState<CaseItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [popUp, setPopUp] = useState<string | null>(null);
  const [popUpStatus, setPopUpStatus] = useState<string>("");

  const previousStatuses = useRef<Record<number, string>>({});
  const popUpTimer = useRef<number | null>(null);

  useCaseStatusUpdates(setSessions);

  useEffect(() => {
    if (auth.isLoading) return;
    let ignore = false;

    const fetchFunction = async () => {
      try {
        const cases = await getCases(userId, accessToken);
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
  }, [auth.isLoading, userId, accessToken]);

  useEffect(() => {
    sessions.forEach((session) => {
      const before = previousStatuses.current[session.id];
      const changed = before !== undefined && before !== session.status;

      if (changed && session.isSubscribed && (session.status === "Start binnenkort" || session.status === "Bezig")){
        setPopUpStatus(session.status);
        setPopUp(
          session.status === "Bezig"
            ? `Zaak ${session.caseNumber} is gestart (kamer: ${session.chamber}).`
            : `Zaak ${session.caseNumber} start binnenkort (kamer: ${session.chamber}).`
        );
        if (popUpTimer.current !== null) {
          clearTimeout(popUpTimer.current);
        }
        popUpTimer.current = window.setTimeout(() => setPopUp(null), 10000);
      }

      previousStatuses.current[session.id] = session.status;
    });
  },[sessions])

  const handleToggleSubscription = async (caseId: number) => {
    if (!auth.isAuthenticated || !userId || !accessToken) {
      auth.signinRedirect();
      return;
    }

    if (!userEmail) {
      alert("Er is geen e-mailadres gekoppeld aan je account.");
      return;
    }

    try {
      const result = await toggleCaseSubscription(
        caseId,
        userId,
        accessToken,
        userEmail
      );

      setSessions((current) =>
        current.map((session) =>
          session.id === caseId
            ? {
                ...session,
                isSubscribed: result.isSubscribed,
                subscriberCount: result.subscriberCount,
              }
            : session
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Abonneren mislukt");
    }
  };

  const filtered = sessions
    .filter((session) => session.registry === selectedRegistry)
    .filter((session) => selectedChamber === "all" || session.chamber === selectedChamber);

    const popUpElement = popUp && createPortal(
      <div className="pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-4">
        <div
          className={`pointer-events-auto w-fit max-w-full rounded-xl border border-gray-200 border-x-8 bg-white px-12 py-5 shadow-2xl ${
            popUpStatus === "Bezig" ? "border-x-[#16a34a]" : "border-x-[#eab308]"
          }`}
          role="status"
        >
          <p
            className={`text-center text-sm font-bold uppercase tracking-wide ${
              popUpStatus === "Bezig" ? "text-[#16a34a]" : "text-[#ca8a04]"
            }`}
          >
            {popUpStatus === "Bezig" ? "Zaak gestart" : "Start binnenkort"}
          </p>
          <p className="mt-1 text-center text-lg font-semibold text-[#003d66]">{popUp}</p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setPopUp(null)}
              className="cursor-pointer rounded-lg bg-[#003d66] px-8 py-2 text-base font-semibold text-white hover:bg-[#002a47]"
            >
              OK
            </button>
          </div>
        </div>
      </div>,
      document.body
    );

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
        {popUpElement}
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
      {popUpElement}
      {filtered.map((session) => (
        <LawyerScheduleTableRow
          key={session.id}
          id={session.id}
          hour={session.hour}
          chamber={session.chamber}
          caseNumber={session.caseNumber}
          determinationCode={session.determinationCode}
          status={session.status}
          isSubscribed={session.isSubscribed}
          onToggleSubscribe={handleToggleSubscription}
        />
      ))}
    </tbody>
  );
};

export default LawyerScheduleTbody;