import { ChevronDown, ChevronUp } from "lucide-react";

interface JudgeScheduleMoveDataProps {
  index: number;
  isFirst: boolean;
  isLast: boolean;
  canMove: boolean;
  onMove: (fromIndex: number, toIndex: number) => void;
}

const JudgeScheduleMoveData = ({index,isFirst,isLast,canMove,onMove,}: JudgeScheduleMoveDataProps) => {
  if (!canMove) {
    return <td className="px-2 py-3.5"></td>;
  }

  return (
    <td className="px-2 py-3.5">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onMove(index, index - 1)}
          disabled={isFirst}
          title="Zitting omhoog"
          aria-label="Zitting omhoog"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 bg-white text-[#005a9c] hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onMove(index, index + 1)}
          disabled={isLast}
          title="Zitting omlaag"
          aria-label="Zitting omlaag"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 bg-white text-[#005a9c] hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
    </td>
  );
};

export default JudgeScheduleMoveData;