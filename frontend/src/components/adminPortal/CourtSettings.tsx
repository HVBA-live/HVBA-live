import { useEffect, useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import { getCourts, importCourtsNow, type Court } from "../../api/courts";

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:5292";

export default function CourtSettings() {
  const [q, setQ] = useState("");
  const { data, error, loading } = useFetch<Court[]>(
    `${apiUrl}/api/courts/juridictions?search=${encodeURIComponent(q)}`
  );

  const [courts, setCourts] = useState<Court[]>([]);
  const [errorCase, setErrorCase] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [submit, setSubmit] = useState("");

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
          setErrorCase(err instanceof Error ? err.message : "Onbekende fout");
        }
      }
    };

    fetchFunction();
    return () => {
      ignore = true;
    };
  }, []);

  const setSourceMode = (id: string, mode: "csv" | "crawl") => {
    setCourts((current) =>
      current.map((court) =>
        court.id === id
          ? { ...court, isActive: true, dataSource: mode }
          : court
      )
    );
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

  // Links: CSV/Mail modus | Rechts: Crawlen modus
  const csvCourts = courts.filter((court) => court.dataSource === "csv");
  const crawlCourts = courts.filter((court) => court.dataSource !== "csv");

  const addCourt = (item: Court): void => {
    if (courts.some((e) => e.id === item.id)) return;
    setCourts((prev) => [
      ...prev,
      {
        ...item,
        isActive: true,
        dataSource: "crawl",
        caseCount: item.caseCount ?? 0,
      },
    ]);
    setQ("");
  };

  const deleteCourt = (id: string) => {
    setCourts((prev) => prev.filter((c) => c.id !== id));
  };

  async function handleSubmit() {
    setSubmit("Bezig met versturen...");

    try {
      const response = await fetch(`${apiUrl}/api/courts/juridictions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          courts.map((e) => ({
            Id: e.id,
            DisplayName: e.displayName,
            Canton: e.canton,
            IsActive: true,
            DataSource: e.dataSource ?? "crawl",
            JurAnnexe: e.jurAnnexe,
            JurNum: e.jurNum,
            Type: Number(e.type),
          }))
        ),
      });

      if (!response.ok) {
        throw new Error(`Foutmelding: ${response.status}`);
      }

      await response.json();
      setSubmit("Succesvol opgeslagen!");
      const result = await getCourts();
      setCourts(result);
    } catch (err) {
      setSubmit("Er ging iets mis bij het versturen.");
      console.error(err);
    }
  }

  return (
    <div className="relative w-full font-[Arial,Helvetica,sans-serif] text-[#07376c]">
      <label htmlFor="q" className="mb-1 block text-sm font-semibold">
        Zoek rechtbank (max 20)
      </label>
      <input
        id="q"
        name="q"
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Gelieve 3 of meer karakters in te voegen"
        className="w-full rounded-md border border-[#d7e1ed] bg-white px-3 py-2 text-sm focus:border-[#006db3] focus:outline-none"
      />

      {q && (
        <ul className="absolute right-0 left-0 z-10 mt-1 max-h-64 overflow-y-auto rounded-md border border-[#d7e1ed] bg-white shadow-lg">
          {loading && (
            <li className="px-3 py-2 text-sm text-gray-500">Laden...</li>
          )}
          {error && (
            <li className="px-3 py-2 text-sm text-red-600">
              Fout bij ophalen van rechtbanken
            </li>
          )}
          {!loading &&
            !error &&
            (data ?? []).map((item, i) => {
              const alreadyAdded = courts.some((c) => c.id === item.id);
              return (
                <li
                  key={item.id ?? i}
                  className={`cursor-pointer px-3 py-2 text-sm hover:bg-[#f0f7ff] ${
                    alreadyAdded ? "text-gray-400 line-through" : ""
                  }`}
                  onClick={() => addCourt(item)}
                >
                  {`${item.id} - ${item.displayName}`}
                </li>
              );
            })}
        </ul>
      )}

      <div className="w-full">
        <h2 className="mt-5 mb-2 text-base font-semibold sm:text-lg">
          Rechtbanken
        </h2>
        <p className="mb-4 text-sm text-[#5d789c]">
          Kies per rechtbank of de gegevens via CSV/Mail worden aangeleverd of automatisch gecrawld worden. Klik daarna op Save.
        </p>

        {errorCase && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorCase}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {/* Links: CSV / Mail */}
          <section className="rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
            <h3 className="mb-3 font-semibold">CSV / Mail ({csvCourts.length})</h3>
            <ul className="max-h-96 overflow-y-auto">
              {csvCourts.map((court) => (
                <li
                  key={court.id}
                  className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 text-sm"
                >
                  <button
                    type="button"
                    onClick={() => deleteCourt(court.id)}
                    className="cursor-pointer rounded-md p-2 text-red-600 hover:bg-red-700 hover:text-white"
                    title="Verwijderen"
                  >
                    X
                  </button>
                  <span className="flex-1">
                    {court.displayName}{" "}
                    <span
                      className={
                        court.caseCount === 0 ? "text-gray-400" : "text-[#5d789c]"
                      }
                    >
                      ({court.caseCount} zaken)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSourceMode(court.id, "crawl")}
                    className="shrink-0 cursor-pointer rounded-md bg-[#006db3] px-3 py-1 text-white hover:bg-[#005792]"
                    title="Verplaats naar Crawlen"
                  >
                    →
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Rechts: Crawlen */}
          <section className="rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
            <h3 className="mb-3 font-semibold">Crawlen ({crawlCourts.length})</h3>
            <ul className="max-h-96 overflow-y-auto">
              {crawlCourts.map((court) => (
                <li
                  key={court.id}
                  className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 text-sm"
                >
                  <button
                    type="button"
                    onClick={() => setSourceMode(court.id, "csv")}
                    className="shrink-0 cursor-pointer rounded-md bg-[#006db3] px-3 py-1 text-white hover:bg-[#005792]"
                    title="Verplaats naar CSV / Mail"
                  >
                    ←
                  </button>
                  <span className="flex-1 text-right">
                    {court.displayName}{" "}
                    <span
                      className={
                        court.caseCount === 0 ? "text-gray-400" : "text-[#5d789c]"
                      }
                    >
                      ({court.caseCount} zaken)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteCourt(court.id)}
                    className="cursor-pointer rounded-md p-2 text-red-600 hover:bg-red-700 hover:text-white"
                    title="Verwijderen"
                  >
                    X
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-4">
          <button
            type="button"
            disabled={submit === "Bezig met versturen..."}
            onClick={handleSubmit}
            className="cursor-pointer rounded-md bg-[#006db3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005792] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submit === "" ? "Save" : submit}
          </button>
        </section>

        {/* Nu ophalen */}
        <section className="mt-4 rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm text-[#5d789c]">
            Alle rechtbanken onder Crawlen worden elke dag automatisch opgehaald.
            Met deze knop haal je ze meteen opnieuw op.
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
    </div>
  );
}