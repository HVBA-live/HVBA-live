import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { getTermsText, resetTermsText, saveTermsText } from "../../api/keycloakAdmin";

const toMessage = (err: unknown) => {
  const text = err instanceof Error ? err.message : "Onbekende fout";
  if (text.includes("403")) {
    return "Geen toestemming.";
  }
  return text;
};

export default function TermsSettings() {
  const auth = useAuth();
  const [text, setText] = useState("");
  const [isCustom, setIsCustom] = useState(false); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    const fetchTerms = async () => {
      const token = auth.user?.access_token;
      if (!token) return;

      try {
        const current = await getTermsText(token);
        if (!ignore) {
          setText(current ?? "");
          setIsCustom(current !== null);
        }
      } catch (err) {
        if (!ignore) setError(toMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchTerms();

    return () => {
      ignore = true;
    };
  }, [auth.user?.access_token]);

  const handleSave = async () => {
    setError(null);
    setSuccess(null);

    if (text.trim() === "") {
      setError("Vul eerst een tekst in.");
      return;
    }

    const token = auth.user?.access_token;
    if (!token) return;

    try {
      await saveTermsText(token, text);
      setIsCustom(true);
      setSuccess("✓ Privacyvoorwaarden opgeslagen. Nieuwe gebruikers zien deze tekst bij het registreren.");
    } catch (err) {
      setError(toMessage(err));
    }
  };

  const handleReset = async () => {
    setError(null);
    setSuccess(null);

    if (!window.confirm("Weet je zeker dat je de eigen tekst wilt verwijderen? Daarna zien gebruikers weer de standaardtekst.")) {
      return;
    }

    const token = auth.user?.access_token;
    if (!token) return;

    try {
      await resetTermsText(token);
      setText("");
      setIsCustom(false);
      setSuccess("✓ Standaardtekst hersteld.");
    } catch (err) {
      setError(toMessage(err));
    }
  };

  return (
    <section className="mt-4 rounded-lg border border-[#d8e2ef] bg-white px-3.5 pt-6.25 pb-4.5 shadow-sm sm:px-6 sm:pt-12 sm:pb-6">
      <h2 className="mb-3 text-xl font-semibold sm:text-[23px]">Privacyvoorwaarden</h2>

      <p className="mb-5 text-sm text-[#617c9e]">
        {isCustom
          ? "Er staat een eigen tekst. Die zien gebruikers bij het registreren."
          : "Er is nog geen eigen tekst: gebruikers zien de standaardtekst."}
        {" "}Gebruik <code>&lt;p&gt;...&lt;/p&gt;</code> voor een nieuwe alinea.
      </p>

      {loading ? (
        <p className="text-sm text-[#617c9e]">Laden...</p>
      ) : (
        <>
          <label htmlFor="terms-text" className="mb-2.25 block text-sm font-semibold">
            Tekst
          </label>
          <textarea
            id="terms-text"
            className="block min-h-65 w-full resize-y rounded-md border border-[#d8e2ef] bg-white p-3.25 text-sm leading-[1.6] text-[#07376c] focus:border-[#006bac] focus:outline-2 focus:outline-[#b7d9f3]"
            value={text}
            placeholder="<p>Uw Dossier Live is een applicatie die ...</p>"
            onChange={(e) => {
              setText(e.target.value);
              setSuccess(null);
              setError(null);
            }}
          />

          <div className="mt-4.5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="h-11 w-full cursor-pointer rounded-md bg-[#006bac] text-sm font-semibold text-white transition-colors hover:bg-[#00558c] sm:flex-1"
              onClick={handleSave}
            >
              Opslaan
            </button>
            <button
              type="button"
              className="h-11 w-full cursor-pointer rounded-md border border-[#b9cde1] bg-white text-sm font-semibold text-[#07376c] transition-colors hover:bg-[#f3f7fb] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
              onClick={handleReset}
              disabled={!isCustom}
            >
              Standaardtekst herstellen
            </button>
          </div>
        </>
      )}

      {error && (
        <p className="mt-3.5 rounded-md bg-red-50 px-3.5 py-3 text-[13px] text-red-700" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-3.5 rounded-md bg-[#e7f8ed] px-3.5 py-3 text-[13px] text-[#167443]" role="status">
          {success}
        </p>
      )}
    </section>
  );
}