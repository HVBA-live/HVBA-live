import type { ScheduleTableRowProps } from "../types";

export interface CaseItem extends ScheduleTableRowProps {
  id: number;
  date: string;
  registry: string;
  subscriberCount: number;
  isSubscribed: boolean;
  isPoliceConfirmed: boolean;
  lateReason?: string | null;
  lateReasonAt?: string | null;
  lateReasonBy?: string | null;
  sortOrder: number;
  judgeMessage?: string | null;
  judgeMessageAt?: string | null;
  judgeMessageBy?: string | null;
}

export interface SubscriptionToggleResult {
  isSubscribed: boolean;
  subscriberCount: number;
}

export interface CsvImportResult {
  totalProcessed: number;
  created: number;
  updated: number;
  errors: string[];
}

const apiUrl = import.meta.env.VITE_API_URL;

export const getCases = async (
  userId?: string,
  accessToken?: string,
): Promise<CaseItem[]> => {
  try {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
    const headers: HeadersInit = {};
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${apiUrl}/api/cases${query}`, { headers });

    if (!response.ok) {
      throw new Error(`Fout bij ophalen zaken: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("getCases mislukt:", error);
    throw new Error("Kan de zaken niet ophalen. Draait de backend?");
  }
};

export const toggleCaseSubscription = async (
  caseId: number,
  userId?: string,
  accessToken?: string,
  email?: string,
): Promise<SubscriptionToggleResult> => {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${apiUrl}/api/cases/${caseId}/subscribe`, {
      method: "POST",
      headers,
      body: JSON.stringify({ userId, email }),
    });

    if (!response.ok) {
      throw new Error(`Fout bij abonneren: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("toggleCaseSubscription mislukt:", error);
    throw new Error("Kan abonnement niet wijzigen. Draait de backend?");
  }
};

export const togglePoliceConfirmation = async (
  caseId: number,
): Promise<{ isPoliceConfirmed: boolean }> => {
  try {
    const response = await fetch(
      `${apiUrl}/api/cases/${caseId}/police-confirm`,
      {
        method: "POST",
      },
    );

    if (!response.ok) {
      throw new Error(`Fout bij politiebevestiging: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("togglePoliceConfirmation mislukt:", error);
    throw new Error("Kan bevestiging niet opslaan. Draait de backend?");
  }
};

export const sendLateReason = async (
  caseId: number,
  reason: string,
  name?: string,
  accessToken?: string,
): Promise<{
  lateReason: string;
  lateReasonAt: string;
  lateReasonBy: string | null;
}> => {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${apiUrl}/api/cases/${caseId}/late-reason`, {
      method: "POST",
      headers,
      body: JSON.stringify({ reason, name }),
    });

    if (!response.ok) {
      throw new Error(`Fout bij doorgeven reden: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("sendLateReason mislukt:", error);
    throw new Error("Kan de reden niet doorgeven. Draait de backend?");
  }
};

export const sendJudgeMessage = async (
  caseId: number,
  message: string,
  name?: string,
  accessToken?: string,
): Promise<{
  judgeMessage: string;
  judgeMessageAt: string;
  judgeMessageBy: string | null;
}> => {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const response = await fetch(
      `${apiUrl}/api/cases/${caseId}/judge-message`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ message, name }),
      },
    );

    if (!response.ok) {
      throw new Error(`Fout bij versturen bericht: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("sendJudgeMessage mislukt:", error);
    throw new Error("Kan het bericht niet versturen. Draait de backend?");
  }
};

export const updateCaseStatus = async (
  id: number,
  status: string,
): Promise<void> => {
  try {
    const response = await fetch(`${apiUrl}/api/cases/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`Fout bij aanpassen status: ${response.status}`);
    }
  } catch (error) {
    console.error("updateCaseStatus mislukt", error);
    throw new Error("Kan de status niet aanpassen. Draait de backend?");
  }
};

export const importCasesCsv = async (
  file: File,
  registry: string,
  replaceExisting: boolean = false,
): Promise<CsvImportResult> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("registry", registry);
  formData.append("replaceExisting", String(replaceExisting));

  const response = await fetch(`${apiUrl}/api/cases/import`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.message || `Fout bij importeren CSV: ${response.status}`,
    );
  }

  return await response.json();
};

export const updateCaseOrder = async (registry: string,chamber: string,caseIds: number[],): Promise<void> => {
  try {
    const response = await fetch(`${apiUrl}/api/cases/order`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ registry, chamber, caseIds }),
    });

    if (!response.ok) {
      throw new Error(`Fout bij opslaan volgorde: ${response.status}`);
    }
  } catch (error) {
    console.error("updateCaseOrder mislukt:", error);
    throw new Error("Kan de volgorde niet opslaan. Draait de backend?");
  }
};
