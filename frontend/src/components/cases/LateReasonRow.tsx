interface LateReasonRowProps {
  colSpan: number;
  reason: string;
  reasonAt?: string | null;
}

const LateReasonRow = ({ colSpan, reason, reasonAt }: LateReasonRowProps) => {
  const time = reasonAt
    ? new Date(reasonAt).toLocaleTimeString("nl-BE", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <tr className="border-b border-gray-100 bg-amber-50">
      <td colSpan={colSpan} className="px-4 py-2 text-xs text-amber-800">
        <span className="font-semibold">Advocaat te laat:</span> {reason}
        {time && (
          <span className="text-amber-700"> (doorgegeven om {time})</span>
        )}
      </td>
    </tr>
  );
};

export default LateReasonRow;
