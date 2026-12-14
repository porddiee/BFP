import { getCustomSealUrl, DEFAULT_SEAL_URL } from "@/services/branding";

export async function RotatingSeal() {
  const sealUrl = await getCustomSealUrl();
  const isCustom = sealUrl !== DEFAULT_SEAL_URL;

  return (
    <div className="relative shrink-0 flex items-center justify-center">
      <div
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/10 border border-white/25 flex items-center justify-center overflow-hidden ${
          isCustom ? "" : "p-1"
        }`}
      >
        <img
          src={sealUrl}
          alt="Surigao del Norte Fire Protection Seal"
          className={`w-full h-full animate-spin-slow select-none pointer-events-none ${
            isCustom ? "object-cover scale-110" : "object-contain"
          }`}
        />
      </div>
    </div>
  );
}
