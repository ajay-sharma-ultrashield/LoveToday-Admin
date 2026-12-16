import illustration from "../assets/images/dating-illustration.png";

export function PasswordUpdated() {
  return (
    <main className="box-border grid h-screen h-[100dvh] w-full min-w-0 grid-cols-1 grid-rows-[auto_1fr] items-center gap-2 overflow-hidden bg-white p-3 md:grid-cols-2 md:grid-rows-1 md:gap-[5vw] md:p-[3vh_5vw]">
      <section className="grid min-w-0 place-items-center" aria-label="Love Today illustration">
        <img className="block max-h-[18dvh] w-[72%] object-contain md:max-h-[70vh] md:w-[85%] md:max-w-[560px]" src={illustration} alt="Two people connecting through a dating app" />
      </section>
      <section className="box-border flex w-full min-w-0 flex-col items-center justify-center justify-self-center rounded-2xl bg-white px-5 py-8 text-center shadow-[0_10px_28px_#17132216] md:min-h-[460px] md:max-w-[460px] md:px-9 md:py-10" aria-labelledby="password-updated-title">
        <svg className="mb-7 h-28 w-28 md:h-36 md:w-36" viewBox="0 0 160 180" role="img" aria-label="Success shield with a heart">
          <path d="M80 5 153 39v49c0 41-29 69-73 87C36 157 7 129 7 88V39L80 5Z" fill="#ed3341" stroke="#563332" strokeWidth="7" />
          <path d="M80 44c-8-17-34-16-40 2-9 26 40 57 40 57s49-31 40-57c-6-18-32-19-40-2Z" fill="white" />
        </svg>
        <h1 id="password-updated-title" className="m-0 max-w-[420px] font-serif text-3xl font-bold text-[#252327] md:text-[36px]">Password Updated Successfully!</h1>
        <p className="mb-7 mt-4 max-w-[420px] text-sm leading-relaxed text-[#85828d] md:text-base">Your password has been updated successfully. Please go back and log in again to access your admin panel.</p>
        <button className="min-h-12 w-full rounded-full border-0 bg-[#ff7514] px-4 text-base font-bold text-white transition hover:bg-[#ed6509] focus:outline-none focus:ring-2 focus:ring-[#ff7514]/40 focus:ring-offset-2 md:min-h-[54px] md:text-lg" type="button" onClick={() => { window.location.href = "/login"; }}>Back to Login</button>
        <p className="mb-0 mt-5 text-center text-[10px] text-[#85828d] md:text-[11px]">Only authorized administrators are allowed to access this portal.</p>
      </section>
    </main>
  );
}
