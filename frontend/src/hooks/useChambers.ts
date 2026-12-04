import { useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { getCases, type CaseItem } from "../api/cases";

const apiUrl = import.meta.env.VITE_API_URL;

export const useChambers = (registry: string) => {
  const [chambers, setChambers] = useState<string[]>([]);

  useEffect(() => {
    let ignore = false;

    const toChambers = (cases: CaseItem[]) =>
      [
        ...new Set(
          cases
            .filter((caseItem) => caseItem.registry === registry)
            .map((caseItem) => caseItem.chamber)
        ),
      ].sort();

    const fetchFunction = async () => {
      try {
        const cases = await getCases();
        if (!ignore) {
          setChambers(toChambers(cases));
        }
      } catch {
      }
    };

    fetchFunction();

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${apiUrl}/hubs/cases`)
      .withAutomaticReconnect()
      .build();

    connection.on("CasesUpdated", (updatedCases: CaseItem[]) => {
      setChambers(toChambers(updatedCases));
    });

    connection.start().catch((error) => {
      if (!(error instanceof signalR.AbortError)) {
        console.error("SignalR verbinding mislukt:", error);
      }
    });

    return () => {
      ignore = true;
      connection.stop();
    };
  }, [registry]); 

  return chambers;
};