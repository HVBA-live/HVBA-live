import { useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { getCases, type CaseItem } from "../api/cases";

const apiUrl = import.meta.env.VITE_API_URL;

const toRegistries = (cases: CaseItem[]) =>
  [...new Set(cases.map((caseItem) => caseItem.registry))]
    .filter((registry) => registry)
    .sort();

export const useRegistries = () => {
  const [registries, setRegistries] = useState<string[]>([]);

  useEffect(() => {
    let ignore = false;

    const fetchFunction = async () => {
      try {
        const cases = await getCases();
        if (!ignore) {
          setRegistries(toRegistries(cases));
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
      setRegistries(toRegistries(updatedCases));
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
  }, []);

  return registries;
};