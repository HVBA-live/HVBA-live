import { useState, type FormEvent } from "react";

interface LateReasonFormProps {
  onSend: (reason: string) => Promise<void>;
  placeholder?: string;
}

const LateReasonForm = ({
  onSend,
  placeholder = "Reden waarom de advocaat te laat is",
}: LateReasonFormProps) => {
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (reason.trim() === "") return;

    setSending(true);
    setError(null);
    try {
      await onSend(reason.trim());
    } catch {
      setError("Versturen mislukt, probeer opnieuw.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-1.5">
      <div className="flex w-full gap-2">
        <input
          type="text"
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={placeholder}
          maxLength={500}
          className="flex-1 bg-white border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-sky-400"
        />
        <button
          type="submit"
          disabled={sending || reason.trim() === ""}
          className="py-2 px-4 rounded-md text-xs font-semibold text-white bg-[#005a9c] hover:bg-[#00487c] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {sending ? "Versturen..." : "Verstuur"}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
};

export default LateReasonForm;
