import { useState } from "react";
import LawyerFilterButton from "./LawyerFilterButton";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import LawyerScheduleTbody from "./table/tbodyTable/LawyerScheduleTbody";
import LawyerScheduleThead from "./table/theadTable/LawyerScheduleThead";

const LawyerScheduleTable = () => {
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
        <LawyerFilterButton value={selectedChamber} onChange={setSelectedChamber} registry={selectedRegistry}/>
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            {/*Thead*/}
            <LawyerScheduleThead/>
            {/*Tbody*/}
            <LawyerScheduleTbody selectedChamber={selectedChamber} selectedRegistry={selectedRegistry}/>
          </table>
        </div>
      </div>
    </>
  );
};

export default LawyerScheduleTable;