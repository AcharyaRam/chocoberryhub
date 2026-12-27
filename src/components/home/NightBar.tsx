import { NIGHT } from "@/lib/night";

const HOURS = ["10 PM", "11", "12", "1", "2", "3 AM"];
const PIECE = 200;
const HIGH = 214;

/**
 * Five hours a night, one chocolate bar with five pieces. It is eaten from the
 * left as the night goes on, and whole again when the stall is closed.
 */
export function NightBar({ elapsed }: { elapsed: number }) {
  const bitten = (elapsed / NIGHT) * PIECE * 5;
  const bites = [22, 66, 112, 158, 200];
  return (
    <div aria-hidden="true">
      <svg viewBox={`-4 -4 ${PIECE * 5 + 8} ${HIGH + 8}`} className="block w-full overflow-visible">
        <defs>
          <mask id="bitten" maskUnits="userSpaceOnUse" x="-10" y="-10" width={PIECE * 5 + 20} height={HIGH + 20}>
            <rect x="-10" y="-10" width={PIECE * 5 + 20} height={HIGH + 20} fill="#fff" />
            {elapsed > 0 && (
              <>
                <rect x="-10" y="-10" width={Math.max(0, bitten - 14) + 10} height={HIGH + 20} fill="#000" />
                {bites.map((y, i) => (
                  <circle key={y} cx={bitten - 24} cy={y} r={i % 2 ? 24 : 30} fill="#000" />
                ))}
              </>
            )}
          </mask>
        </defs>
        {HOURS.slice(1).map((hour, i) => (
          <rect key={hour} x={i * PIECE + 8} y="8" width={PIECE - 16} height={HIGH - 16} fill="none" stroke="var(--color-coat-milk)" strokeWidth="3" strokeDasharray="9 9" />
        ))}
        <g mask="url(#bitten)">
          <rect width={PIECE * 5} height={HIGH} fill="var(--color-chocolate)" />
          {HOURS.slice(1).map((hour, i) => (
            <g key={hour} transform={`translate(${i * PIECE} 0)`}>
              <path d={`M0 0H${PIECE}L${PIECE - 26} 26H26V${HIGH - 26}L0 ${HIGH}Z`} fill="var(--color-shine-milk)" />
              <path d={`M${PIECE} 0V${HIGH}H0L26 ${HIGH - 26}H${PIECE - 26}V26Z`} fill="var(--color-shine-dark)" />
              <rect x="26" y="26" width={PIECE - 52} height={HIGH - 52} fill="var(--color-coat-milk)" />
              <path
                transform={`translate(${PIECE / 2} ${HIGH / 2 + 2}) scale(1.25)`}
                d="M0 -22C15 -34 33 -26 31 -6C29 14 12 28 0 34C-12 28 -29 14 -31 -6C-33 -26 -15 -34 0 -22Z"
                fill="var(--color-shine-dark)"
              />
            </g>
          ))}
        </g>
      </svg>
      <div className="mt-3 flex justify-between text-base leading-none font-bold tabular-nums sm:text-2xl">
        {HOURS.map((hour) => (
          <span key={hour} className="flex w-0 justify-center whitespace-nowrap first:justify-start last:justify-end">
            {hour}
          </span>
        ))}
      </div>
    </div>
  );
}
