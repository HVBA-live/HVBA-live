import { useEffect, useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import {activateCourt,deactivateCourt,getCourts,importCourtsNow,type Court,} from "../../api/courts";
import type { Type } from "lucide-react";

export default function CourtSettings() {
  const [q,setQ] = useState("");
  const {data,error,loading} = useFetch<Court[]>("http://localhost:5292/api/courts/juridictions?search="+q);

  const [courts, setCourts] = useState<Court[]>([]);
  const [search] = useState("");
  const [errorCase, setErrorCase] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [submit,setSubmit] = useState("");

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

  const setActive = (id: string, isActive: boolean) => {
    setCourts((current) =>
      current.map((court) => (court.id === id ? {...court,isActive:isActive} : court))
    );
    console.log(`id:${id}`)
    console.log(`set:${isActive}`)
  };

  const handleActivate = async (id: string) => {
    try {
      setActive(id, true);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Activeren mislukt");
    }
  };

  const handleDeactivate = async (id: string) => {
    try {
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

  const addCourt = (item:Court):void =>{
    if(courts.some((e)=>e.id == item.id)) return;
    setCourts(e=>[...e,item])
    setQ("");
  }

  async function handleSubmit() {
    setSubmit('Bezig met versturen...');

    try {
      const response = await fetch('http://localhost:5292/api/courts/juridictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          courts.map((e) => ({
            Id: e.id,
            DisplayName: e.displayName,
            Canton: e.canton,
            IsActive: e.isActive,
            JurAnnexe: e.jurAnnexe,
            JurNum: e.jurNum,
            Type: Number(e.type), // Zorg dat dit een getal is (zie punt 2)
          }))
  ), // <-- sluit JSON.stringify
});

      if (!response.ok) {
        throw new Error(`Foutmelding: ${response.status}`);
      }

      await response.json();
      setSubmit('Succesvol opgeslagen!');
      const result = await getCourts();
      setCourts(result);

    } catch (error) {
      setSubmit('Er ging iets mis bij het versturen.');
      console.error(error);
    }
  }

  const deleteCourt = (i:number)=>{
    setCourts(courts.toSpliced(i,1));
  }

  return (
    <div className="w-full font-[Arial,Helvetica,sans-serif] text-[#07376c]">
      <label htmlFor="q">Max 20 rechbanken</label>
      <input
        name="q"
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Gelieve 3 of meer karakters in te voegen"
        className="w-full rounded border px-3 py-2"
      />

      {q && (
        <ul className="absolute right-0 left-10 z-10 mt-1 w-[80vw] rounded border bg-white shadow">
          {loading && <li className="px-3 py-2 text-sm text-gray-500">Laden...</li>}
          {error && <li className="px-3 py-2 text-sm text-red-600">Fout</li>}
          {!loading &&
            !error &&
            data!.map((item, i) => {
              return (
                <li
                  key={item.id ?? i}
                  className={`cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 ${courts.some(i=>i.id==item.id)?"line-through":""}`}
                  onClick={()=>addCourt(item)}
                >
                  {`${item.id} - ${item.displayName}`}
                </li>
              );
            })}
        </ul>
      )}
       <div className="w-full font-[Arial,Helvetica,sans-serif] text-[#07376c]">
      <h2 className="mt-5 mb-4.5 text-base font-semibold sm:text-lg">
        Rechtbanken
      </h2>
      <p className="mb-4 text-sm text-[#5d789c]">
        Een zichtbare rechtbank verschijnt pas in de portalen als ze vandaag zaken heeft.
      </p>

      {errorCase && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorCase}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {/* links: beschikbare rechtbanken */}
        <section className="rounded-lg border border-[#d8e2ef] bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Mail ({available.length})</h3>
          <ul className="max-h-96 overflow-y-auto">
            {available.map((court,i) => (
              <li
                key={court.id}
                className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 text-sm"
              >
                <button onClick={()=>deleteCourt(i)} className="text-red-600 p-2.5 cursor-pointer rounded-md hover:bg-red-700 hover:text-white">
                X
                </button>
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
          <h3 className="mb-3 font-semibold">Crawlen ({active.length})</h3>
          <ul className="max-h-96 overflow-y-auto">
            {active.map((court,i) => (
              <li
                key={court.id}
                className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 text-sm"
              >
                <button
                  type="button"
                  onClick={() => handleDeactivate(court.id)}
                  className="shrink-0 cursor-pointer rounded-md bg-[#006db3] px-3 py-1 text-white hover:bg-[#005792]"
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
                <button onClick={()=>deleteCourt(i)} className="text-red-600 p-2.5 cursor-pointer rounded-md hover:bg-red-700 hover:text-white">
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
          disabled={submit==="Bezig met versturen..."}
          onClick={handleSubmit}
          className=" cursor-pointer rounded-md bg-[#006db3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005792] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submit===""?"Save":submit}
          </button> 
      </section>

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

    </div>
  )
}