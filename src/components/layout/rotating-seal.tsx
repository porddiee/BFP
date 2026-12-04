import Image from "next/image";

export function RotatingSeal() {
  return (
    <div className="relative shrink-0 flex items-center justify-center">
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1 bg-white/10 border border-white/25 flex items-center justify-center overflow-hidden">
        <Image
          src="/images/Surigao del Norte Fire Protection Seal.png"
          alt="Surigao del Norte Fire Protection Seal"
          width={64}
          height={64}
          className="w-full h-full object-contain animate-spin-slow select-none pointer-events-none"
          priority
        />
      </div>
    </div>
  );
}
