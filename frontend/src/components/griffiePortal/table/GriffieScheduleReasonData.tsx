import { Check, Clock } from "lucide-react";

interface GriffieScheduleReasonDataProps {
  isOpen: boolean;
  isSent: boolean;
  onToggle: () => void;
}

const GriffieScheduleReasonData = ({
  isOpen,
  isSent,
  onToggle,
}: GriffieScheduleReasonDataProps) => {
  let colors = "border-[#d7e1ed] bg-white text-[#07376c] hover:bg-[#f0f4f9]";
  if (isOpen) colors = "border-[#005a9c] bg-[#e0edff] text-[#005a9c]";
  if (isSent) colors = "border-[#109648] bg-emerald-50 text-[#109648]";

  return (
    <td className="px-4 py-3.5 text-right">
      <button
        type="button"
        title="Reden te laat doorgeven"
        aria-label="Reden te laat doorgeven"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={`h-9 w-9 inline-flex items-center justify-center rounded-md border transition-colors cursor-pointer ${colors}`}
      >
        {isSent ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
      </button>
    </td>
  );
};

export default GriffieScheduleReasonData;
