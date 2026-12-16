import { Megaphone } from "lucide-react";

interface JudgeScheduleMessageDataProps {
  isOpen: boolean;
  hasMessage: boolean;
  onToggle: () => void;
}

const JudgeScheduleMessageData = ({
  isOpen,
  hasMessage,
  onToggle,
}: JudgeScheduleMessageDataProps) => {
  let colors = "border-[#d7e1ed] bg-white text-[#07376c] hover:bg-[#f0f4f9]";
  if (hasMessage) colors = "border-sky-300 bg-sky-50 text-sky-700";
  if (isOpen) colors = "border-[#005a9c] bg-[#e0edff] text-[#005a9c]";

  return (
    <td className="px-4 py-3.5 text-right">
      <button
        type="button"
        title="Wijziging aan de zitting melden"
        aria-label="Wijziging aan de zitting melden"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={`h-9 w-9 inline-flex items-center justify-center rounded-md border transition-colors cursor-pointer ${colors}`}
      >
        <Megaphone className="w-4 h-4" />
      </button>
    </td>
  );
};

export default JudgeScheduleMessageData;
