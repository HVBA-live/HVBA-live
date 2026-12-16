import JudgeScheduleNumberData from "./JudgeScheduleNumberData";
import JudgeScheduleHourData from "./JudgeScheduleHourData";
import JudgeScheduleChamberData from "./JudgeScheduleChamberData";
import JudgeScheduleDeterminationCodeData from "./JudgeScheduleDeterminationCodeData";
import JudgeScheduleStatusData from "./JudgeScheduleStatusData";
import JudgeScheduleActionsData from "./JudgeScheduleActionsData";
import JudgeScheduleNotificationData from "./JudgeScheduleNotificationData";
import JudgeSchedulePoliceCheckData from "./JudgeSchedulePoliceCheckData";
import JudgeScheduleCaseNumberData from "./JudgeScheduleCaseNumberData";
import JudgeScheduleMessageData from "./JudgeScheduleMessageData";
import type { ScheduleTableRowProps } from "../../../../types";
import LateReasonRow from "../../../cases/LateReasonRow";
import JudgeScheduleMoveData from "./JudgeScheduleMoveData";
import JudgeMessageRow from "../../../cases/JudgeMessageRow";
import LateReasonForm from "../../../cases/LateReasonForm";

interface JudgeScheduleTableRowProps extends ScheduleTableRowProps {
  id: number;
  rowNumber: number;
  subscriberCount?: number;
  isPoliceConfirmed?: boolean;
  lateReason?: string | null;
  lateReasonAt?: string | null;
  lateReasonBy?: string | null;
  judgeMessage?: string | null;
  judgeMessageAt?: string | null;
  judgeMessageBy?: string | null;
  isMessageOpen: boolean;
  onToggleMessage: () => void;
  onSendMessage: (message: string) => Promise<void>;
  onStatusChange: (id: number, status: string) => void;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  canMove: boolean;
  onMove: (fromIndex: number, toIndex: number) => void;
}

const getBackGroundColor = (status: string) => {
  if (status === "Bezig") return "bg-[#edf7f2]";
  if (status === "Start binnenkort") return "bg-[#fefce8]";
  if (status === "Beëindigd") return "bg-gray-200 text-gray-500";
  return "";
};

const JudgeScheduleTableRow = ({
  id,
  rowNumber,
  hour,
  chamber,
  caseNumber,
  determinationCode,
  status,
  subscriberCount,
  isPoliceConfirmed,
  lateReason,
  lateReasonAt,
  lateReasonBy,
  judgeMessage,
  judgeMessageAt,
  judgeMessageBy,
  isMessageOpen,
  onToggleMessage,
  onSendMessage,
  onStatusChange,
  index,
  isFirst,
  isLast,
  canMove,
  onMove,
}: JudgeScheduleTableRowProps) => {
  const columnCount = canMove ? 11 : 10
  return (
    <>
      <tr className={`border-b border-gray-100 ${getBackGroundColor(status)}`}>
        <JudgeScheduleNumberData rowNumber={rowNumber} />
        <JudgeScheduleHourData hour={hour} />
        <JudgeScheduleChamberData chamber={chamber} />
        <JudgeScheduleCaseNumberData caseNumber={caseNumber} />
        <JudgeScheduleDeterminationCodeData
          determinationCode={determinationCode}
        />
        <JudgeScheduleStatusData status={status} />
        <JudgeScheduleActionsData
          id={id}
          status={status}
          onStatusChange={onStatusChange}
        />
        <JudgeScheduleNotificationData subscriberCount={subscriberCount} />
        <JudgeSchedulePoliceCheckData isPoliceConfirmed={isPoliceConfirmed} />
        <JudgeScheduleMessageData
          isOpen={isMessageOpen}
          hasMessage={Boolean(judgeMessage)}
          onToggle={onToggleMessage}
        />
        {canMove && <JudgeScheduleMoveData index={index} isFirst={isFirst} isLast={isLast} canMove={canMove} onMove={onMove}/>}
      </tr>
      {lateReason && (
        <LateReasonRow
          colSpan={columnCount}
          reason={lateReason}
          reasonAt={lateReasonAt}
          reasonBy={lateReasonBy}
        />
      )}
      {judgeMessage && (
        <JudgeMessageRow
          colSpan={columnCount}
          message={judgeMessage}
          messageAt={judgeMessageAt}
          messageBy={judgeMessageBy}
        />
      )}
      {isMessageOpen && (
        <tr className="border-b border-gray-100 bg-gray-50">
          <td colSpan={columnCount} className="px-4 py-3">
            <LateReasonForm
              placeholder="Wijziging aan de zitting, bv. verplaatst naar zaal 3"
              onSend={onSendMessage}
            />
          </td>
        </tr>
      )}
    </>
  );
};

export default JudgeScheduleTableRow;
