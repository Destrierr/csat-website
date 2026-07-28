import wave from "../../assets/wave.svg";

function SurveyBackgroundPage({ children }) {
  return (
     <div className="relative min-h-screen w-full overflow-hidden bg-sky-50 flex items-center justify-center px-4 py-10">
      {/* wave bawah */}
      <img
        src={wave}
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-full pointer-events-none select-none"
      />
 
      {/* konten */}
      <div className="relative z-10 w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

export default SurveyBackgroundPage;