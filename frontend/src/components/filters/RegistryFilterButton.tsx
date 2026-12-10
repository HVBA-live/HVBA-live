import type { FilterButtonprops } from "../../types";
import { useRegistries } from "../../hooks/useRegistries";

const RegistryFilterButton = ({ value, onChange }: FilterButtonprops) => {
  const registries = useRegistries();

  return (
    <div className="w-full max-w-6xl mx-auto mb-3 px-4">
      <div className="flex items-center gap-1.5 text-[#003d66] text-xs font-semibold mb-1.5">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 text-[#005a9c]"
        >
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <span>Rechtbank</span>
      </div>
      <div className="relative">
        <select
          className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 appearance-none focus:outline-none focus:border-sky-400 cursor-pointer pr-8"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="" disabled>
            Kies een rechtbank
          </option>
          {registries.map((registry) => (
            <option key={registry} value={registry}>
              {registry}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
          ⌄
        </span>
      </div>
    </div>
  );
};

export default RegistryFilterButton;