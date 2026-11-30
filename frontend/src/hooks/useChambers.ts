import { useEffect, useState } from "react";
import { getCases } from "../api/cases";

export const useChambers = (registry: string) => {
  const [chambers, setChambers] = useState<string[]>([]);

  useEffect(() => {
    let ignore = false;

    const fetchFunction = async () => {
      try {
        const cases = await getCases();
        if (!ignore) {
          const uniqueChambers = [
            ...new Set(
              cases
                .filter((caseItem) => caseItem.registry === registry)
                .map((caseItem) => caseItem.chamber)
            ),
          ].sort();
          setChambers(uniqueChambers);
        }
      } catch {
      }
    };

    fetchFunction();

    return () => {
      ignore = true;
    };
  }, [registry]); 
  
  return chambers;
  
};