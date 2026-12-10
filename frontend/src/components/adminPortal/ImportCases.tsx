import { useEffect, useRef, useState } from "react";
import { importCasesCsv, type CsvImportResult } from "../../api/cases";

interface CourtOption {
  value: string;
  label: string;
}

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:5292";

export default function ImportCases() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [courts, setCourts] = useState<CourtOption[]>([]);
  const [loadingCourts, setLoadingCourts] = useState(true);
  const [selectedRegistry, setSelectedRegistry] = useState<string>("");
  const [importMode, setImportMode] = useState<"append" | "replace">("append");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    const loadActiveCourts = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/courts`);
        if (!res.ok) {
          throw new Error("Kon rechtbanken niet ophalen");
        }
        const data: Array<{ id: string; displayName: string; isActive: boolean }> =
          await res.json();

        const options: CourtOption[] = data
          .filter((c) => c.isActive)
          .map((c) => {
            const formatted = `${c.id} - ${c.displayName.toUpperCase()}`;
            return {
              value: formatted,
              label: formatted,
            };
          });

        if (!ignore) {
          setCourts(options);
        }
      } catch {
        if (!ignore) {
          setErrorMessage("Kon de actieve rechtbanken niet ophalen.");
        }
      } finally {
        if (!ignore) {
          setLoadingCourts(false);
        }
      }
    };

    loadActiveCourts();
    return () => {
      ignore = true;
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setResult(null);
    setErrorMessage(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    if (!selectedRegistry) {
      setErrorMessage("Selecteer eerst een rechtbank voordat je importeert.");
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);
    setResult(null);

    try {
      const importResult = await importCasesCsv(
        selectedFile,
        selectedRegistry,
        importMode === "replace"
      );
      setResult(importResult);
      setSelectedFile(null);
      if (fileInput.current) {
        fileInput.current.value = "";
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Onbekende fout bij het importeren."
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full font-[Arial,Helvetica,sans-serif] text-[#07376c]">
      <h2 className="mt-5 mb-4 flex items-center gap-2 text-base font-bold text-[#07376c] sm:text-[17px]">
        <svg
          className="h-5 w-5 text-[#006db3]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 16V4m0 0-4 4m4-4 4 4" />
          <path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" />
        </svg>
        Importeer zaken
      </h2>

      <div className="flex flex-col gap-4">
        {/* Kaart 1: Importmethode in exact dezelfde stijl als "Wanneer notificaties versturen?" */}
        <section className="rounded-lg border border-[#d8e2ef] bg-white p-5 sm:p-6">
          <h3 className="mb-4.5 text-lg font-bold text-[#07376c] sm:text-[19px]">
            Hoe wil je de CSV verwerken?
          </h3>

          <div className="flex flex-col gap-3.5">
            <button
              type="button"
              onClick={() => setImportMode("append")}
              className="flex cursor-pointer items-center gap-3 text-left"
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors ${
                  importMode === "append"
                    ? "border-[#006db3] bg-[#006db3] text-white"
                    : "border-[#c7d5e6] bg-white text-transparent"
                }`}
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  aria-hidden="true"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span className="text-[13px] font-bold text-[#07376c]">
                Toevoegen en samenvoegen met bestaande zaken
              </span>
            </button>

            <button
              type="button"
              onClick={() => setImportMode("replace")}
              className="flex cursor-pointer items-center gap-3 text-left"
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors ${
                  importMode === "replace"
                    ? "border-[#006db3] bg-[#006db3] text-white"
                    : "border-[#c7d5e6] bg-white text-transparent"
                }`}
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  aria-hidden="true"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span className="text-[13px] font-bold text-[#07376c]">
                Bestaande zaken van deze rechtbank vervangen
              </span>
            </button>
          </div>
        </section>

        {/* Info-balk in exact dezelfde stijl als de "Let op:"-balk onder Notificatie instellingen */}
        <div className="rounded-lg border border-[#d8e2ef] bg-[#f8fafc] px-4 py-3.5 text-xs text-[#5d789c]">
          <strong className="font-bold text-[#07376c]">Let op:</strong>{" "}
          {importMode === "append"
            ? "Nieuwe zaken uit het CSV-bestand worden toegevoegd en bestaande zaken bijgewerkt. Gecrawlde zaken en abonnees blijven behouden."
            : "Alle huidige zaken van de geselecteerde rechtbank worden eerst gewist en vervangen door dit CSV-bestand."}
        </div>

        {/* Kaart 2: Rechtbank & CSV-bestand uploaden in exact dezelfde stijl als "E-mail bericht veranderen" */}
        <section className="rounded-lg border border-[#d8e2ef] bg-white p-5 sm:p-6">
          <h3 className="mb-4.5 text-lg font-bold text-[#07376c] sm:text-[19px]">
            CSV bestand importeren
          </h3>

          <div className="mb-4">
            <label
              htmlFor="import-court-select"
              className="mb-2 block text-[13px] font-bold text-[#07376c]"
            >
              Rechtbank / Griffie
            </label>
            <select
              id="import-court-select"
              disabled={loadingCourts}
              value={selectedRegistry}
              onChange={(e) => {
                setSelectedRegistry(e.target.value);
                setErrorMessage(null);
                setResult(null);
              }}
              className="h-10.5 w-full rounded-md border border-[#d7e1ed] bg-white px-3 text-[13px] font-normal text-[#07376c] focus:border-[#006db3] focus:outline-none disabled:opacity-60"
            >
              <option value="">
                {loadingCourts
                  ? "Rechtbanken laden..."
                  : "Kies een rechtbank"}
              </option>
              {courts.map((court) => (
                <option key={court.value} value={court.value}>
                  {court.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-2">
            <span className="mb-2 block text-[13px] font-bold text-[#07376c]">
              CSV bestand (puntkomma gescheiden)
            </span>

            <input
              ref={fileInput}
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={handleFileChange}
            />

            <button
              type="button"
              className="flex min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#c7d5e6] bg-[#fafcff] p-4 text-[13px] font-semibold text-[#07376c] transition-colors hover:border-[#006db3] hover:bg-[#f0f7ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006db3]"
              onClick={() => fileInput.current?.click()}
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
                className="text-[#006db3]"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <path d="M14 2v6h6M8 13h8M8 17h8" />
              </svg>

              <span>
                {selectedFile?.name || "Klik om een CSV-bestand te selecteren"}
              </span>
              {selectedFile && (
                <span className="text-xs font-normal text-[#5d789c]">
                  Klaar om te importeren
                </span>
              )}
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#5d789c]">
            Verwachte kolommen: Kamer (bijv. B4E3) ; Datum (DD-MM-YYYY) ; Uur (HH:MM) ; Vaststellingscode ; Rolnummer
          </p>

          <div className="mt-3 rounded-md border border-[#e3ebf5] bg-[#f8fafc] px-3.5 py-2.5">
            <div className="mb-1 text-xs font-bold text-[#07376c]">
              Voorbeeld CSV formaat:
            </div>
            <pre className="m-0 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#49678b]">
              {`B4E3;26-09-2025;09:00;747§2 al.3 Ger.W.;2024/AR/1835\nB4E3;26-09-2025;11:30;612§1 Ger.W.;2024/AR/1836`}
            </pre>
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-md border border-[#f3c6c7] bg-[#fff5f5] px-3.5 py-2.5 text-[13px] font-semibold text-[#c92a2a]">
              {errorMessage}
            </div>
          )}

          {result && (
            <div className="mt-4 rounded-md border border-[#b7e4c7] bg-[#f2fbf5] px-3.5 py-2.5 text-[13px] text-[#006633]">
              <p className="font-bold">
                Import voltooid voor {selectedRegistry}: {result.totalProcessed}{" "}
                zaken verwerkt ({result.created} nieuw, {result.updated}{" "}
                bijgewerkt).
              </p>
              {result.errors.length > 0 && (
                <ul className="mt-1.5 list-disc pl-5 text-xs text-[#8a5300]">
                  {result.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={isUploading || !selectedFile || !selectedRegistry}
              onClick={handleUpload}
              className="h-10.5 cursor-pointer rounded-md bg-[#006db3] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#00558c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? "Bezig met importeren..." : "Bestand importeren"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}