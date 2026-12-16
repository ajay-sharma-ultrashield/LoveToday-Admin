import type { ReactNode } from "react";
import logo from "../../assets/images/love-today-logo.png";
import illustration from "../../assets/images/dating-illustration.png";

type AuthPageLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthPageLayout({
  title,
  subtitle,
  children,
}: AuthPageLayoutProps) {
  return (
    <main className="box-border grid h-screen h-[100dvh] w-full min-w-0 grid-cols-1 grid-rows-[auto_1fr] items-center gap-2 overflow-hidden bg-white p-3 md:grid-cols-2 md:grid-rows-1 md:gap-[5vw] md:p-[3vh_5vw]">
      <section
        className="grid min-w-0 place-items-center"
        aria-label="Love Today illustration"
      >
        <img
          className="block max-h-[21dvh] w-[80%] object-contain md:max-h-[85vh] md:w-full md:max-w-[760px]"
          src={illustration}
          alt="Two people connecting through a dating app"
        />
      </section>
      <section
        className="box-border w-full min-w-0 justify-self-center rounded-2xl bg-white px-4 py-2 shadow-[0_10px_28px_#17132216] md:max-w-[460px] md:px-[18px] md:py-4"
        aria-label={title}
      >
        <img
          className="mx-auto mb-1 block h-[48px] w-[48px] object-contain md:h-[56px] md:w-[56px]"
          src={logo}
          alt="Love Today"
        />
        <h1 className="m-0 text-center font-serif text-2xl font-bold text-[#252327] md:text-[26px]">
          {title}
        </h1>
        <p className="mb-2 mt-1 break-words text-center text-xs text-[#85828d] md:mb-5 md:mt-2 md:text-sm">
          {subtitle}
        </p>
        {children}
        <p className="mb-0 mt-2 text-center text-[10px] text-[#85828d] md:mt-4 md:text-[11px]">
          Only authorized administrators are allowed to access this portal.
        </p>
      </section>
    </main>
  );
}
