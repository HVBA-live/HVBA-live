import { useEffect, useState } from "react";
import { useFetch } from "../../hooks/useFetch";

interface data{
  id:string;
  label:string;
}

export default function CourtSettings() {
  const [q,setQ] = useState("");
  const {data,error,loading} = useFetch<data[]>("http://localhost:5292/api/courts/juridictions?search="+q);

  return (
    <div className="relative max-w-sm">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Zoek..."
        className="w-full rounded border px-3 py-2"
      />

      {q && (
        <ul className="absolute right-0 left-0 z-10 mt-1 rounded border bg-white shadow">
          {loading && <li className="px-3 py-2 text-sm text-gray-500">Laden...</li>}
          {error && <li className="px-3 py-2 text-sm text-red-600">Fout</li>}
          {!loading &&
            !error &&
            data!.map((item, i) => {
              return (
                <li
                  key={item.id ?? i}
                  className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100"
                >
                  {`${item.id} - ${item.label}`}
                </li>
              );
            })}
        </ul>
      )}
    </div>
  )
}