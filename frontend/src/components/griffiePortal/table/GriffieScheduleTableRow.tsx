import PoliceScheduleNumberData from "../../policePortal/table/tbodyTable/PoliceScheduleNumberData";
import PoliceScheduleHourData from "../../policePortal/table/tbodyTable/PoliceScheduleHourData";
import PoliceScheduleChamberData from "../../policePortal/table/tbodyTable/PoliceScheduleChamberData";
import PoliceScheduleCaseNumberData from "../../policePortal/table/tbodyTable/PoliceScheduleCaseNumberData";
import PoliceScheduleDeterminationCodeData from "../../policePortal/table/tbodyTable/PoliceScheduleDeterminationCodeData";
import PoliceScheduleStatusData from "../../policePortal/table/tbodyTable/PoliceScheduleStatusData";
import GriffieScheduleReasonData from "./GriffieScheduleReasonData";
import LateReasonForm from "../../cases/LateReasonForm";
import LateReasonRow from "../../cases/LateReasonRow";
import type { ScheduleTableRowProps } from "../../../types";
import JudgeMessageRow from "../../cases/JudgeMessageRow";

interface GriffieScheduleTableRowProps extends ScheduleTableRowProps {
  rowNumber: number;
  lateReason?: string | null;
  lateReasonAt?: string | null;
  lateReasonBy?: string | null;
  judgeMessage?: string | null;
  judgeMessageAt?: string | null;
  judgeMessageBy?: string | null;
  isOpen: boolean;
  isSent: boolean;
  onToggle: () => void;
  onSendReason: (reason: string) => Promise<void>;
}

const getBackGroundColor = (status: string) => {
  if (status === "Bezig") return "bg-[#edf7f2]";
  if (status === "Start binnenkort") return "bg-[#fefce8]";
  if (status === "Afgehandeld") return "bg-gray-200 text-gray-500";
  return "";
};

const GriffieScheduleTableRow = ({
  rowNumber,
  hour,
  chamber,
  caseNumber,
  determinationCode,
  status,
  lateReason,
  lateReasonAt,
  lateReasonBy,
  judgeMessage,
  judgeMessageAt,
  judgeMessageBy,
  isOpen,
  isSent,
  onToggle,
  onSendReason,
}: GriffieScheduleTableRowProps) => {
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
        <GriffieScheduleReasonData
          isOpen={isOpen}
          isSent={isSent}
          onToggle={onToggle}
        />
      </tr>
      {lateReason && (
        <LateReasonRow
          colSpan={7}
          reason={lateReason}
          reasonAt={lateReasonAt}
          reasonBy={lateReasonBy}
        />
      )}
      {judgeMessage && (
        <JudgeMessageRow
          colSpan={7}
          message={judgeMessage}
          messageAt={judgeMessageAt}
          messageBy={judgeMessageBy}
        />
      )}
      {isOpen && (
        <tr className="border-b border-gray-100 bg-gray-50">
          <td colSpan={7} className="px-4 py-3">
            <LateReasonForm onSend={onSendReason} />
          </td>
        </tr>
      )}
    </>
  );
};

export default GriffieScheduleTableRow;
