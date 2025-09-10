// app/components/Header.tsx
import { Montserrat } from 'next/font/google';
const mont = Montserrat({ subsets:['latin'], weight: ['600','700','800'] });

export default function Header() {
  return (
    <header
      className="
        relative h-[clamp(96px,12vw,200px)]
        bg-no-repeat
        [background-image:
          /* banner optional: remove this url() if you only want pure CSS */
          url('/meditech-header.png'),
          /* full-width grid */
          repeating-linear-gradient(0deg,rgba(255,255,255,.08)_0_1px,transparent_1px_40px),
          repeating-linear-gradient(90deg,rgba(255,255,255,.08)_0_1px,transparent_1px_40px),
          /* base gradient (matches page) */
          linear-gradient(135deg,var(--m-green-900)_0%,var(--m-green-700)_55%,var(--m-green-500)_100%)
        ]
        [background-size:auto_100%,40px_40px,40px_40px,100%_100%]
        [background-position:center,center,center,center]
        [background-repeat:no-repeat,repeat,repeat,no-repeat]
      "
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--m-cream)]">
        <h1
          className={`${mont.className} leading-none font-extrabold uppercase tracking-wide
                      text-[clamp(28px,8vw,72px)]`}
        >
          MEDITECH
        </h1>

        <span className="block h-[2px] w-[min(60vw,720px)] my-[clamp(6px,1.2vw,12px)]
                         bg-[var(--m-cream)]/95" />

        <p className={`${mont.className} leading-none text-[clamp(18px,4.6vw,36px)]`}>
          <span className="font-medium">Online </span>
          <span className="font-semibold">HELPER</span>
        </p>
      </div>
    </header>
  );
}
