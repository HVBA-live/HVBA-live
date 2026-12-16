import PoliceScheduleNumberData from "./PoliceScheduleNumberData";
import PoliceScheduleHourData from "./PoliceScheduleHourData";
import PoliceScheduleChamberData from "./PoliceScheduleChamberData";
import PoliceScheduleDeterminationCodeData from "./PoliceScheduleDeterminationCodeData";
import PoliceScheduleStatusData from "./PoliceScheduleStatusData";
import PoliceScheduleNotificationData from "./PoliceScheduleNotificationData";
import PoliceScheduleCaseNumberData from "./PoliceScheduleCaseNumberData";
import type { ScheduleTableRowProps } from "../../../../types";
import JudgeMessageRow from "../../../cases/JudgeMessageRow";

interface PoliceScheduleTableRowProps extends ScheduleTableRowProps {
  id: number;
  rowNumber: number;
  isConfirmed: boolean;
  judgeMessage?: string | null;
  judgeMessageAt?: string | null;
  judgeMessageBy?: string | null;
  onToggleConfirm: (id: number) => void;
}

const getBackGroundColor = (status: string) => {
  if (status === "Bezig") return "bg-[#edf7f2]";
  if (status === "Start binnenkort") return "bg-[#fefce8]";
  if (status === "Beëindigd") return "bg-gray-200 text-gray-500";
  return "";
};

const PoliceScheduleTableRow = ({
  id,
  rowNumber,
  hour,
  chamber,
  caseNumber,
  determinationCode,
  status,
  isConfirmed,
  judgeMessage,
  judgeMessageAt,
  judgeMessageBy,
  onToggleConfirm,
}: PoliceScheduleTableRowProps) => {
  return (
    <>
      <tr className={`border-b border-gray-100 ${getBackGroundColor(status)}`}>
        <PoliceScheduleNumberData rowNumber={rowNumber} />
        <PoliceScheduleHourData hour={hour} />
        <PoliceScheduleChamberData chamber={chamber} />
        <PoliceScheduleCaseNumberData caseNumber={caseNumber} />
        <PoliceScheduleDeterminationCodeData
          determinationCode={determinationCode}
        />
        <PoliceScheduleStatusData status={status} />
        <PoliceScheduleNotificationData
          isConfirmed={isConfirmed}
          onToggleConfirm={() => onToggleConfirm(id)}
        />
      </tr>
      {judgeMessage && (
        <JudgeMessageRow
          colSpan={7}
          message={judgeMessage}
          messageAt={judgeMessageAt}
          messageBy={judgeMessageBy}
        />
      )}
    </>
  );
};

export default PoliceScheduleTableRow;
