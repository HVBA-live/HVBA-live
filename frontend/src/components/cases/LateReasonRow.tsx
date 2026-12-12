interface LateReasonRowProps {
  colSpan: number;
  reason: string;
  reasonAt?: string | null;
  reasonBy?: string | null;
}

const LateReasonRow = ({
  colSpan,
  reason,
  reasonAt,
  reasonBy,
}: LateReasonRowProps) => {
  const time = reasonAt
    ? new Date(reasonAt).toLocaleTimeString("nl-BE", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const details = [time, reasonBy].filter(Boolean).join(" · ");

  return (
    <tr className="border-b border-gray-100 bg-amber-50">
      <td colSpan={colSpan} className="px-4 py-2 text-xs text-amber-800">
        {reason}
        {details && <span className="text-amber-600"> · {details}</span>}
      </td>
    </tr>
  );
};

export default LateReasonRow;
