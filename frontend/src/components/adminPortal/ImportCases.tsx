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
      <h2 className="mt-5 mb-4.5 flex items-center gap-2.5 text-base font-semibold sm:text-lg">
        <span className="text-2xl text-[#0072b7]">⇧</span>
        Importeer zaken
      </h2>

      <section className="rounded-lg border border-[#d8e2ef] bg-white p-4.5 shadow-sm sm:p-6">
        <h2 className="mb-5.5 flex items-center gap-2.5 text-xl font-semibold sm:text-[23px]">
          <span className="text-[25px]">⇧</span>
          CSV Import
        </h2>

        <div className="mb-5">
          <label
            htmlFor="import-court-select"
            className="mb-2 block text-sm font-semibold text-[#07376c]"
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
            className="h-11 w-full rounded-md border border-[#d7e1ed] bg-white px-3 text-sm font-normal text-[#174575] focus:border-[#006db3] focus:outline-none disabled:opacity-60"
          >
            <option value="">
              {loadingCourts ? "Rechtbanken laden..." : "-- Kies een rechtbank --"}
            </option>
            {courts.map((court) => (
              <option key={court.value} value={court.value}>
                {court.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-5">
          <span className="mb-2 block text-sm font-semibold text-[#07376c]">
            Importmethode
          </span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-3 text-sm transition-colors ${
                importMode === "append"
                  ? "border-[#006db3] bg-[#f0f7ff]"
                  : "border-[#d7e1ed] bg-white hover:bg-[#f8fbff]"
              }`}
            >
              <input
                type="radio"
                name="importMode"
                value="append"
                checked={importMode === "append"}
                onChange={() => setImportMode("append")}
                className="mt-0.5 accent-[#006db3]"
              />
              <div>
                <div className="font-semibold text-[#07376c]">
                  Toevoegen / samenvoegen
                </div>
                <div className="text-xs text-[#5d789c]">
                  Voegt nieuwe zaken toe en werkt bestaande bij. Behoudt gecrawlde zaken en abonnees.
                </div>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-3 text-sm transition-colors ${
                importMode === "replace"
                  ? "border-[#d97706] bg-[#fffbeb]"
                  : "border-[#d7e1ed] bg-white hover:bg-[#f8fbff]"
              }`}
            >
              <input
                type="radio"
                name="importMode"
                value="replace"
                checked={importMode === "replace"}
                onChange={() => setImportMode("replace")}
                className="mt-0.5 accent-[#d97706]"
              />
              <div>
                <div className="font-semibold text-[#07376c]">
                  Bestaande data vervangen
                </div>
                <div className="text-xs text-[#5d789c]">
                  Wist eerst de huidige zaken van deze rechtbank en vervangt ze door dit bestand.
                </div>
              </div>
            </label>
          </div>
        </div>

        <p className="mb-3 text-sm text-[#5d789c]">
          Upload een CSV bestand met puntkomma (;) gescheiden velden:
        </p>

        <ul className="mb-4.5 list-disc pl-5 text-sm leading-[1.75] text-[#5d789c]">
          <li className="pl-px">Kamer (bijv. B4E3)</li>
          <li className="pl-px">Datum (DD-MM-YYYY formaat)</li>
          <li className="pl-px">Uur (HH:MM formaat)</li>
          <li className="pl-px">Code van vaststelling</li>
          <li className="pl-px">Rolnummer</li>
        </ul>

        <input
          ref={fileInput}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="flex min-h-25 w-full cursor-pointer flex-col items-center justify-center gap-2.25 rounded-lg border-2 border-dashed border-[#e6edf6] bg-white p-4 text-sm font-semibold transition-colors hover:border-[#006db3] hover:bg-[#f8fbff] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#006db3] sm:min-h-28"
          onClick={() => fileInput.current?.click()}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="text-[#657f9e]"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
            <path d="M14 2v6h6M8 13h8M8 17h8" />
          </svg>

          <span>{selectedFile?.name || "Klik om CSV bestand te selecteren"}</span>
          {selectedFile && (
            <small className="text-xs font-normal text-[#607d9d]">
              Bestand geselecteerd
            </small>
          )}
        </button>

        {selectedFile && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              disabled={isUploading || !selectedRegistry}
              onClick={handleUpload}
              className="cursor-pointer rounded-md bg-[#006db3] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#005792] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? "Bezig met importeren..." : "Bestand importeren"}
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {result && (
          <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            <p className="font-semibold">
              Import voltooid voor {selectedRegistry}: {result.totalProcessed} zaken verwerkt ({result.created} nieuw, {result.updated} bijgewerkt).
            </p>
            {result.errors.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-xs text-amber-800">
                {result.errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-4 rounded-[7px] bg-[#f8fafc] px-3.25 py-3.75">
          <div className="mb-1.25 flex items-center gap-2 text-[13px] text-[#b94d00]">
            ⓘ &nbsp; Voorbeeld CSV formaat:
          </div>

          <pre className="m-0 ml-0 whitespace-pre-wrap break-words font-mono text-[11px] leading-normal text-[#07376c] sm:ml-5 sm:text-xs">
            {`B4E3;26-09-2025;09:00;747§2 al.3 Ger.W.;2024/AR/1835\nB4E3;26-09-2025;11:30;612§1 Ger.W.;2024/AR/1836`}
          </pre>
        </div>
      </section>
    </div>
  );
}