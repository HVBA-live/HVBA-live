import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import PoliceFilterButton from "../policePortal/PoliceFilterButton";
import PoliceScheduleThead from "../policePortal/table/theadTable/PoliceScheduleThead";
import GriffieScheduleTbody from "./table/GriffieScheduleTbody";
import GriffieMobileCards from "./GriffieMobileCards";
import { getCases, sendLateReason, type CaseItem } from "../../api/cases";
import { useCaseStatusUpdates } from "../../hooks/useCaseStatusUpdates";

const GriffieScheduleTable = () => {
  const [selectedRegistry, setSelectedRegistry] = useState<string>("");
  const [selectedChamber, setSelectedChamber] = useState<string>("all");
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

  const handleRegistryChange = (registry: string) => {
    setSelectedRegistry(registry);
    setSelectedChamber("all");
  };

  const handleToggleOpen = (caseId: number) => {
    setOpenFor((current) => (current === caseId ? null : caseId));
  };

  const handleSendReason = async (caseId: number, reason: string) => {
    const profile = auth.user?.profile;
    const name =
      [profile?.given_name, profile?.family_name].filter(Boolean).join(" ") ||
      profile?.email;

    const result = await sendLateReason(
      caseId,
      reason,
      name,
      auth.user?.access_token
    );
    setSessions((current) =>
      current.map((session) =>
        session.id === caseId ? { ...session, ...result } : session
      )
    );
    setOpenFor(null);
  };

  return (
    <>
      <RegistryFilterButton
        value={selectedRegistry}
        onChange={handleRegistryChange}
      />
      {selectedRegistry !== "" && (
        <PoliceFilterButton
          value={selectedChamber}
          onChange={setSelectedChamber}
          registry={selectedRegistry}
        />
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        <div className="block min-[1100px]:hidden">
          <GriffieMobileCards
            sessions={sessions}
            error={error}
            selectedChamber={selectedChamber}
            selectedRegistry={selectedRegistry}
            openFor={openFor}
            onToggleOpen={handleToggleOpen}
            onSendReason={handleSendReason}
          />
        </div>

        <div className="hidden min-[1100px]:block border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <PoliceScheduleThead />
            <GriffieScheduleTbody
              sessions={sessions}
              error={error}
              selectedChamber={selectedChamber}
              selectedRegistry={selectedRegistry}
              openFor={openFor}
              onToggleOpen={handleToggleOpen}
              onSendReason={handleSendReason}
            />
          </table>
        </div>
      </div>
    </>
  );
};

export default GriffieScheduleTable;