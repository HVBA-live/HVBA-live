import { useState } from "react";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import PoliceFilterButton from "../policePortal/PoliceFilterButton";
import PoliceScheduleThead from "../policePortal/table/theadTable/PoliceScheduleThead";
import GriffieScheduleTbody from "./table/GriffieScheduleTbody";

const GriffieScheduleTable = () => {
  const [selectedRegistry, setSelectedRegistry] = useState<string>("");
  const [selectedChamber, setSelectedChamber] = useState<string>("all");

  const handleRegistryChange = (registry: string) => {
    setSelectedRegistry(registry);
    setSelectedChamber("all");
  };

  return (
    <>
      <RegistryFilterButton
        value={selectedRegistry}
        onChange={handleRegistryChange}
      />
      {selectedRegistry !== "" && (
        <PoliceFilterButton
          value={selectedChamber}
          onChange={setSelectedChamber}
          registry={selectedRegistry}
        />
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <PoliceScheduleThead />
            <GriffieScheduleTbody
              selectedChamber={selectedChamber}
              selectedRegistry={selectedRegistry}
            />
          </table>
        </div>
      </div>
    </>
  );
};

export default GriffieScheduleTable;
