interface JudgeMessageRowProps {
  colSpan: number;
  message: string;
  messageAt?: string | null;
  messageBy?: string | null;
}

const JudgeMessageRow = ({
  colSpan,
  message,
  messageAt,
  messageBy,
}: JudgeMessageRowProps) => {
  const time = messageAt
    ? new Date(messageAt).toLocaleTimeString("nl-BE", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const details = [time, messageBy].filter(Boolean).join(" · ");

  return (
    <tr className="border-b border-gray-100 bg-sky-50">
      <td colSpan={colSpan} className="px-4 py-2 text-xs text-sky-800">
        {message}
        {details && <span className="text-sky-600"> · {details}</span>}
      </td>
    </tr>
  );
};

export default JudgeMessageRow;
