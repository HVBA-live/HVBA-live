interface JudgeMessageNoteProps {
  message: string;
  messageAt?: string | null;
  messageBy?: string | null;
}

const JudgeMessageNote = ({
  message,
  messageAt,
  messageBy,
}: JudgeMessageNoteProps) => {
  const time = messageAt
    ? new Date(messageAt).toLocaleTimeString("nl-BE", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const details = [time, messageBy].filter(Boolean).join(" · ");

  return (
    <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800">
      {message}
      {details && <span className="text-sky-600"> · {details}</span>}
    </div>
  );
};

export default JudgeMessageNote;
