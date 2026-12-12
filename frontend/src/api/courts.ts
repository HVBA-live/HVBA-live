export interface Court {
  id: string;
  jurNum: string;
  jurAnnexe: string;
  type: number;
  canton: string;
  displayName: string;
  isActive: boolean;
  caseCount?: number;
  dataSource?: "crawl" | "csv";
}

const apiUrl = import.meta.env.VITE_API_URL;

export const getCourts = async (): Promise<Court[]> => {
  try {
    const response = await fetch(`${apiUrl}/api/courts`);

    if (!response.ok) {
      throw new Error(`Fout bij ophalen rechtbanken: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("getCourts mislukt:", error);
    throw new Error("Kan de rechtbanken niet ophalen. Draait de backend?");
  }
};

export const activateCourt = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${apiUrl}/api/courts/active/${encodeURIComponent(id)}`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error(`Fout bij activeren: ${response.status}`);
    }
  } catch (error) {
    console.error("activateCourt mislukt:", error);
    throw new Error("Kan de rechtbank niet activeren.");
  }
};

export const deactivateCourt = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${apiUrl}/api/courts/active/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Fout bij deactiveren: ${response.status}`);
    }
  } catch (error) {
    console.error("deactivateCourt mislukt:", error);
    throw new Error("Kan de rechtbank niet deactiveren.");
  }
};

export const importCourtsNow = async (): Promise<number> => {
  try {
    const response = await fetch(`${apiUrl}/api/courts/import`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error(`Fout bij ophalen zaken: ${response.status}`);
    }

    const result = await response.json();
    return result.count;
  } catch (error) {
    console.error("importCourtsNow mislukt:", error);
    throw new Error("Kan de zaken niet ophalen.");
  }
};