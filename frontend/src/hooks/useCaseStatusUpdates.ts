import { useEffect, type Dispatch, type SetStateAction } from "react";
import * as signalR from "@microsoft/signalr";
import type { CaseItem } from "../api/cases";

const apiUrl = import.meta.env.VITE_API_URL;

export const useCaseStatusUpdates = (
  setSessions: Dispatch<SetStateAction<CaseItem[]>>,
) => {
  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${apiUrl}/hubs/cases`)
      .withAutomaticReconnect()
      .build();

    // Statuswijziging van een zaak
    connection.on("CaseStatusChanged", (id: number, status: string) => {
      setSessions((current) =>
        current.map((session) =>
          session.id === id ? { ...session, status } : session,
        ),
      );
    });

    // Live update van het aantal abonnees (voor Judge Portal)
    connection.on(
      "CaseSubscriptionChanged",
      (id: number, subscriberCount: number) => {
        setSessions((current) =>
          current.map((session) =>
            session.id === id ? { ...session, subscriberCount } : session,
          ),
        );
      },
    );

    // Live update van de politiebevestiging (OK-knop)
    connection.on(
      "CasePoliceConfirmed",
      (id: number, isPoliceConfirmed: boolean) => {
        setSessions((current) =>
          current.map((session) =>
            session.id === id ? { ...session, isPoliceConfirmed } : session,
          ),
        );
      },
    );

    connection.on(
      "CaseLateReasonAdded",
      (
        id: number,
        lateReason: string,
        lateReasonAt: string,
        lateReasonBy: string | null,
      ) => {
        setSessions((current) =>
          current.map((session) =>
            session.id === id
              ? { ...session, lateReason, lateReasonAt, lateReasonBy }
              : session,
          ),
        );
      },
    );

    connection.on(
      "CaseJudgeMessageAdded",
      (
        id: number,
        judgeMessage: string,
        judgeMessageAt: string,
        judgeMessageBy: string | null,
      ) => {
        setSessions((current) =>
          current.map((session) =>
            session.id === id
              ? { ...session, judgeMessage, judgeMessageAt, judgeMessageBy }
              : session,
          ),
        );
      },
    );

    connection.on("CasesUpdated", (updatedCases: CaseItem[]) => {
      setSessions((current) =>
        updatedCases.map((updated) => {
          const existing = current.find((session) => session.id === updated.id);
          return existing
            ? { ...updated, isSubscribed: existing.isSubscribed }
            : updated;
        }),
      );
    });

    connection.start().catch((error) => {
      if (!(error instanceof signalR.AbortError)) {
        console.error("SignalR verbinding mislukt:", error);
      }
    });

    return () => {
      connection.stop();
    };
  }, [setSessions]);
};
