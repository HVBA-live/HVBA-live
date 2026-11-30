import { useState } from "react";
import JudgeFilterButton from "./JudgeFilterButton";
import RegistryFilterButton from "../filters/RegistryFilterButton";
import JudgeScheduleTbody from "./table/tbodyTable/JudgeScheduleTbody";
import JudgeScheduleThead from "./table/theadTable/JudgeScheduleThead";

const JudgeScheduleTable = () => {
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
        <JudgeFilterButton value={selectedChamber} onChange={setSelectedChamber} registry={selectedRegistry}/>
      )}
      <div className="w-full max-w-6xl mx-auto px-4 mb-10">
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            {/*Thead*/}
            <JudgeScheduleThead/>
            {/*Tbody*/}
            <JudgeScheduleTbody selectedChamber={selectedChamber} selectedRegistry={selectedRegistry}/>
          </table>
        </div>
      </div>
    </>
  );
};

export default JudgeScheduleTable;