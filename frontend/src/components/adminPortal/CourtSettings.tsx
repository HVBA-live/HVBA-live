import { useEffect, useState } from "react";
import {activateCourt,deactivateCourt,getCourts,importCourtsNow,type Court,} from "../../api/courts";

export default function CourtSettings() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    let ignore = false;

    const fetchFunction = async () => {
      try {
        const result = await getCourts();
        if (!ignore) {
          setCourts(result);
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

  const setActive = (id: string, isActive: boolean) => {
    setCourts((current) =>
      current.map((court) => (court.id === id ? { ...court, isActive } : court))
    );
  };

  const handleActivate = async (id: string) => {
    try {
      await activateCourt(id);
      setActive(id, true);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Activeren mislukt");
    }
  };

  const handleDeactivate = async (id: string) => {
    try {
      await deactivateCourt(id);
      setActive(id, false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Deactiveren mislukt");
    }
  };

  const handleImport = async () => {
    setIsImporting(true);
    setMessage(null);

    try {
      const count = await importCourtsNow();
      setMessage(`${count} zaken opgehaald.`);

      const result = await getCourts();
      setCourts(result);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Ophalen mislukt");
    } finally {
      setIsImporting(false);
    }
  };

  // links: niet actief + zoekterm, rechts: actief
  const available = courts.filter(
    (court) =>
      !court.isActive &&
      court.displayName.toLowerCase().includes(search.toLowerCase())
  );
  const active = courts.filter((court) => court.isActive);

  return (
    <div className="w-full font-[Arial,Helvetica,sans-serif] text-[#07376c]">
      <h2 className="mt-5 mb-4.5 text-base font-semibold sm:text-lg">
        Rechtbanken
      </h2>
      <p className="mb-4 text-sm text-[#5d789c]">
        Een zichtbare rechtbank verschijnt pas in de portalen als ze vandaag zaken heeft.
      </p>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {/* links: beschikbare rechtbanken */}
        <section className="rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Verborgen ({available.length})</h3>
          <ul className="max-h-96 overflow-y-auto">
            {available.map((court) => (
              <li
                key={court.id}
                className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 text-sm"
              >
                <span>
                  {court.displayName}{" "}
                  <span className={court.caseCount === 0 ? "text-gray-400" : "text-[#5d789c]"}>
                    ({court.caseCount} zaken)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => handleActivate(court.id)}
                  className="shrink-0 cursor-pointer rounded-md bg-[#006db3] px-3 py-1 text-white hover:bg-[#005792]"
                  title="Zichtbaar maken"
                >
                  →
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* rechts: actieve rechtbanken */}
        <section className="rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Zichtbaar ({active.length})</h3>
          <ul className="max-h-96 overflow-y-auto">
            {active.map((court) => (
              <li
                key={court.id}
                className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 text-sm"
              >
                <button
                  type="button"
                  onClick={() => handleDeactivate(court.id)}
                  className="shrink-0 cursor-pointer rounded-md border border-gray-300 px-3 py-1 hover:bg-gray-100"
                  title="Verbergen"
                >
                  ←
                </button>
                <span className="text-right">
                  {court.displayName}{" "}
                  <span className={court.caseCount === 0 ? "text-gray-400" : "text-[#5d789c]"}>
                    ({court.caseCount} zaken)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* nu ophalen */}
      <section className="mt-4 rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm text-[#5d789c]">
          Alle rechtbanken worden elke dag automatisch opgehaald. Hierboven kies je welke zichtbaar zijn
          in de portalen. Met deze knop haal je alles meteen opnieuw op. Let op: dit vervangt alle zaken
          van vandaag (statussen gaan verloren) en doet 1 aanvraag per rechtbank bij Justitie.
        </p>
        <button
          type="button"
          disabled={isImporting}
          onClick={handleImport}
          className="cursor-pointer rounded-md bg-[#006db3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005792] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isImporting ? "Bezig met ophalen..." : "Nu ophalen"}
        </button>
        {message && <p className="mt-3 text-sm">{message}</p>}
      </section>
    </div>
  );
}