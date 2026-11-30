import { useEffect, useState } from "react";
import { getCases } from "../api/cases";

export const useRegistries = () => {
    const [registries, setRegistries] = useState<string[]>([]);

    useEffect(() => {
        let ignore = false;

        const fetchFunction = async () => {
            try {
                const cases = await getCases();
                if (!ignore){
                    const uniqueRegistries = [... new Set(cases.map((caseItem) => caseItem.registry))]
                                             .filter((registry) => registry).sort();
                    setRegistries(uniqueRegistries);
                }
            } catch {
            }
        };

        fetchFunction();

        return() => {
            ignore = true;
        }
    }, []);

    return registries;
};