import { useState } from "react";
import PoliceFilterButton from "./PoliceFilterButton";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import PoliceScheduleTbody from "./table/tbodyTable/PoliceScheduleTbody";
import PoliceScheduleThead from "./table/theadTable/PoliceScheduleThead";

const PoliceScheduleTable = () => {
  const [selectedRegistry, setSelectedRegistry] = useState<string>("");
  const [selectedChamber, setSelectedChamber] = useState<string>("all");

  const handleRegistryChange = (registry: string) => {
    setSelectedRegistry(registry);
    setSelectedChamber("all");
  };

  return (
    <>
      <RegistryFilterButton value={selectedRegistry} onChange={handleRegistryChange}/>
      {selectedRegistry !== "" && (
        <PoliceFilterButton value={selectedChamber} onChange={setSelectedChamber} registry={selectedRegistry}/>
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            {/*Thead*/}
            <PoliceScheduleThead/>
            {/*Tbody*/}
            <PoliceScheduleTbody selectedChamber={selectedChamber} selectedRegistry={selectedRegistry}/>
          </table>
        </div>
      </div>
    </>
  );
};

export default PoliceScheduleTable;