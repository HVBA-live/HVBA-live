import { Phone } from "lucide-react";

const GriffieHeader = () => {
  const currentDate = new Date().toLocaleDateString("nl-BE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full mb-6 p-3">
      <h2 className="flex justify-center items-center gap-2.5 text-xl font-bold text-[#005a9c]">
        <Phone className="w-6 h-6" />
        <span>{currentDate}</span>
      </h2>
    </div>
  );
};

export default GriffieHeader;
