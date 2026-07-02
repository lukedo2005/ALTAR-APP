import altarMarkWhite from "../assets/altar-mark-white.png";
import WordMark from "./WordMark";

export default function Splash({ fading }: { fading: boolean }) {
  return (
    <div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-altar-black transition-opacity duration-500"
      style={{ opacity: fading ? 0 : 1 }}
    >
      <div className="relative flex items-center justify-center">
        <div
          className="absolute h-28 w-28 rounded-full bg-altar-red animate-splash-glow"
          style={{ filter: "blur(20px)" }}
        />
        <img src={altarMarkWhite} alt="" className="relative h-16 w-16 animate-splash-mark" />
      </div>
      <div className="mt-4 animate-splash-word">
        <WordMark size="sm" color="white" />
      </div>
    </div>
  );
}
