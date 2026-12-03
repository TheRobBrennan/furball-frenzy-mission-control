import LunarRover from "@/components/fleet/LunarRover";

/** The Polish elephants take the lunar rover for a careful drive across the south-pole plain. */
export default function ElephantRoverFeature() {
  return (
    <section
      id="elephant-rover-feature"
      aria-label="Meet the lunar rover crew"
      className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:py-20 md:grid-cols-[0.9fr_1.1fr] md:items-center"
    >
      <div className="text-center md:text-left">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice">Mission 1 · Lunar south pole</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">The elephants are ready to roll</h2>
        <p className="mt-4 text-balance text-lg leading-relaxed text-white/80">
          The Polish elephants have claimed the rover&apos;s pilot seats and are exploring the lunar south pole.
        </p>
      </div>

      <div
        className="relative isolate mx-auto h-[400px] w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[radial-gradient(ellipse_at_78%_22%,rgba(57,126,205,0.32),transparent_27%),linear-gradient(180deg,#080d25_0%,#182956_72%,#55586b_100%)] shadow-2xl shadow-black/40 sm:h-[440px]"
      >
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice">
          <g fill="#fff" opacity=".82">
            <circle cx="64" cy="40" r="1.5" /><circle cx="158" cy="77" r="1" />
            <circle cx="247" cy="31" r="1.2" /><circle cx="355" cy="64" r="1" />
            <circle cx="468" cy="39" r="1.5" /><circle cx="568" cy="82" r="1" />
          </g>
          <g data-testid="lively-earth">
            <circle cx="522" cy="65" r="34" fill="#168cf0" stroke="#b7e7ff" strokeWidth="3" />
            <path d="M496 48 503 39 515 37 520 43 515 50 507 52 504 61 497 59Z" fill="#59c878" />
            <path d="m522 58 8-8 11 2 5 8-5 7 3 9-9 7-9-4-3-9-8-4Z" fill="#72d27e" />
            <path d="M493 70Q502 64 510 69q8-5 15 1 9-3 17 5-9 5-18 2-8 5-16 0-9 3-15-7Z" fill="#f5fcff" opacity=".82" />
            <path d="M512 43q8-6 15 0 7-2 11 4-8 5-15 1-7 3-11-5Z" fill="#fff" opacity=".8" />
          </g>
          <path d="M0 248 Q125 218 251 247 T492 244 T640 238 V320 H0Z" fill="#777d91" />
          <path d="M0 276 Q132 252 276 279 T527 268 T640 276 V320 H0Z" fill="#555c70" />
          <ellipse cx="128" cy="273" rx="32" ry="6" fill="#444b5e" />
          <ellipse cx="482" cy="292" rx="23" ry="4" fill="#444b5e" />
          <path d="M148 226 Q320 162 497 231" fill="none" stroke="#a8c5ee" strokeWidth="2" strokeDasharray="4 8" opacity=".55" />
        </svg>
        <div className="elephant-rover-drive absolute bottom-[4%] left-1/2 h-[90%] -translate-x-1/2">
          <LunarRover className="elephant-rover-bounce h-full w-auto drop-shadow-[0_12px_8px_rgba(0,0,0,0.4)]" />
        </div>
        <span aria-hidden="true" className="elephant-rover-dust absolute bottom-[13%] left-[19%] h-2 w-2 rounded-full bg-slate-200/60" />
        <span aria-hidden="true" className="elephant-rover-dust elephant-rover-dust-late absolute bottom-[17%] left-[27%] h-1.5 w-1.5 rounded-full bg-slate-200/50" />
      </div>
    </section>
  );
}
