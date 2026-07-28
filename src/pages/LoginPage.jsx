import LoginForm from "../components/login/LoginForm";
import AboutContent from "../components/login/AboutSection";
import gridSvg from "../assets/grid.svg";
import logoWhite from "../assets/Bank Sumsel Babel.svg";

function LoginPage() {
  return (
    <main className="relative h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-size-[200%_200%]"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--color-sky-500) 20%, var(--color-sky-300) 30%, var(--color-sky-100) 35%, var(--color-sky-50) 50%)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${gridSvg})`,
          backgroundSize: "580px 580px",
          backgroundPosition: "left",
          backgroundRepeat: "no-repeat",
          maskImage: "radial-gradient(circle at 30% 50%, black 0%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(circle at 30% 50%, black 0%, transparent 70%)",
          mixBlendMode: "overlay",
          opacity: 0.5,
        }}
      />

      {/* Grid layout: konten teks (kiri) + card form putih (kanan) */}
      <div className="relative z-10 grid h-full grid-cols-1 lg:grid-cols-2">
        {/* Kiri: teks BSB SAPA langsung di atas gradient (tanpa bg sendiri) */}
        <section className="flex min-w-0 flex-col justify-center px-14 py-12 text-white">
           {/* <img src={logoWhite} alt="Bank Sumsel Babel" className="h-9 w-auto" /> */}
          <AboutContent />
        </section>

        <section className="hidden min-w-0 items-center justify-center p-4 lg:flex">
          <div className="h-full w-full overflow-hidden rounded-4xl bg-white shadow-xl">
            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;