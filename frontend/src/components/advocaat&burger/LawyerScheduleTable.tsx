import { useEffect, useState, useRef } from "react";
import { useAuth } from "react-oidc-context";
import { createPortal } from "react-dom";
import LawyerFilterButton from "./LawyerFilterButton";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import LawyerScheduleTbody from "./table/tbodyTable/LawyerScheduleTbody";
import LawyerScheduleThead from "./table/theadTable/LawyerScheduleThead";
import LawyerMobileCards from "./LawyerMobileCards";
import {
  getCases,
  toggleCaseSubscription,
  type CaseItem,
} from "../../api/cases";
import { useCaseStatusUpdates } from "../../hooks/useCaseStatusUpdates";

const LawyerScheduleTable = () => {
  const auth = useAuth();
  const userId = auth.user?.profile.sub;
  const userEmail = auth.user?.profile.email;
  const accessToken = auth.user?.access_token;

  const [selectedRegistry, setSelectedRegistry] = useState<string>("");
  const [selectedChamber, setSelectedChamber] = useState<string>("all");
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

      if (
        changed &&
        session.isSubscribed &&
        (session.status === "Start binnenkort" || session.status === "Bezig")
      ) {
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
  }, [sessions]);

  const handleRegistryChange = (registry: string) => {
    setSelectedRegistry(registry);
    setSelectedChamber("all");
  };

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

  const popUpElement =
    popUp &&
    createPortal(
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
          <p className="mt-1 text-center text-lg font-semibold text-[#003d66]">
            {popUp}
          </p>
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

  return (
    <>
      {popUpElement}
      <RegistryFilterButton
        value={selectedRegistry}
        onChange={handleRegistryChange}
      />
      {selectedRegistry !== "" && (
        <LawyerFilterButton
          value={selectedChamber}
          onChange={setSelectedChamber}
          registry={selectedRegistry}
        />
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        {/* Mobiele kaartjes (< 500px) */}
        <div className="block min-[500px]:hidden">
          <LawyerMobileCards
            sessions={sessions}
            error={error}
            selectedChamber={selectedChamber}
            selectedRegistry={selectedRegistry}
            onToggleSubscribe={handleToggleSubscription}
          />
        </div>

        {/* Desktop tabel (>= 500px) */}
        <div className="hidden min-[500px]:block border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <LawyerScheduleThead />
            <LawyerScheduleTbody
              sessions={sessions}
              error={error}
              selectedChamber={selectedChamber}
              selectedRegistry={selectedRegistry}
              onToggleSubscribe={handleToggleSubscription}
            />
          </table>
        </div>
      </div>
    </>
  );
};

export default LawyerScheduleTable;