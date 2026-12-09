import { useEffect, useState } from "react";
import JudgeFilterButton from "./JudgeFilterButton";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import JudgeScheduleTbody from "./table/tbodyTable/JudgeScheduleTbody";
import JudgeScheduleThead from "./table/theadTable/JudgeScheduleThead";
import JudgeMobileCards from "./JudgeMobileCards";
import { getCases, updateCaseStatus, type CaseItem } from "../../api/cases";
import { useCaseStatusUpdates } from "../../hooks/useCaseStatusUpdates";

const JudgeScheduleTable = () => {
  const [selectedRegistry, setSelectedRegistry] = useState<string>("");
  const [selectedChamber, setSelectedChamber] = useState<string>("all");
  const [sessions, setSessions] = useState<CaseItem[]>([]);
  const [error, setError] = useState<string | null>(null);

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

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateCaseStatus(id, status);

      setSessions((current) =>
        current.map((session) =>
          session.id === id ? { ...session, status } : session
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Onbekende fout");
    }
  };

  return (
    <>
      <RegistryFilterButton
        value={selectedRegistry}
        onChange={handleRegistryChange}
      />
      {selectedRegistry !== "" && (
        <JudgeFilterButton
          value={selectedChamber}
          onChange={setSelectedChamber}
          registry={selectedRegistry}
        />
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        {/* Mobiele kaartjes (< 500px) */}
        <div className="block min-[500px]:hidden">
          <JudgeMobileCards
            sessions={sessions}
            error={error}
            selectedChamber={selectedChamber}
            selectedRegistry={selectedRegistry}
            onStatusChange={handleStatusChange}
          />
        </div>

        {/* Desktop tabel (>= 500px) */}
        <div className="hidden min-[500px]:block border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <JudgeScheduleThead />
            <JudgeScheduleTbody
              sessions={sessions}
              error={error}
              selectedChamber={selectedChamber}
              selectedRegistry={selectedRegistry}
              onStatusChange={handleStatusChange}
            />
          </table>
        </div>
      </div>
    </>
  );
};

export default JudgeScheduleTable;