const StarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
);

const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const features = [
  { Icon: StarIcon, text: "Penilaian kepuasan melalui QR Code" },
  { Icon: GridIcon, text: "Dashboard monitoring per cabang" },
  { Icon: HomeIcon, text: "Pemantauan performa layanan multi-cabang" },
];

/**
 * AboutContent — hanya konten teks/badge/feature list.
 * Background gradient + grid pattern sekarang dikelola satu kali
 * di level LoginPage (parent), bukan di sini, supaya tidak ada
 * dua layer background yang saling tumpang tindih/tidak sinkron
 * saat ada rounded corner di sebelahnya.
 */
function AboutContent() {
  return (
    <div className="w-full">
      {/* Live badge */}
      <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-300" />
        <span className="text-xs font-medium tracking-wide">BSB SAPA</span>
      </div>

      {/* <h2 className="mb-3 text-[2rem] font-bold tracking-[0.2em] text-white!">
        BSB SAPA
      </h2> */}

      <h2 className="mb-3 text-[2rem] font-bold tracking-[0.2em] text-white!">
        Sistem Aspirasi dan Penilaian Nasabah
      </h2>

      <p className="mb-4 text-sm font-medium tracking-wide text-white/70">
        Masuk untuk mengelola data kepuasan nasabah Bank Sumsel Babel
      </p>

      <div className="mt-3 mb-10 flex flex-col gap-3">
        {features.map(({ Icon, text }, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <Icon />
            </div>
            <span className="text-sm text-white/85">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AboutContent;