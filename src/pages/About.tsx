import SectionLabel from "../components/SectionLabel";
import altarMark from "../assets/altar-mark.png";
import WordMark from "../components/WordMark";
import InstagramIcon from "../components/icons/InstagramIcon";
import SpotifyIcon from "../components/icons/SpotifyIcon";
import YoutubeIcon from "../components/icons/YoutubeIcon";
import AppleIcon from "../components/icons/AppleIcon";
import GoogleIcon from "../components/icons/GoogleIcon";
import {
  CHAPEL_SESSION_ADDRESS,
  CHAPEL_SESSION_LOCATION,
  CHAPEL_SESSION_TIME,
} from "../data/sessions";

const SPOTIFY_URL = "https://open.spotify.com/show/3UGEPuXrYYLkOP0vHLACzf";
const YOUTUBE_URL = "https://www.youtube.com/@At.thealtar";
const APPLE_MAPS_URL =
  "https://maps.apple.com/place?place-id=I6E00E84771E19224&address=3615+Chelmsford+Rd+NE%2C+Minneapolis%2C+MN++55418%2C+United+States&coordinate=45.034488%2C-93.210638&name=Elmwood+Church&_provider=9902";
const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/place/Elmwood+Church/@45.0344833,-93.2130752,17z/data=!3m1!4b1!4m6!3m5!1s0x52b32f5025609fd1:0x56a52ca9d543946a!8m2!3d45.0344833!4d-93.2105003!16s%2Fg%2F11rd9lb82c?entry=ttu&g_ep=EgoyMDI2MDYyOS4wIKXMDSoASAFQAw%3D%3D";

export default function About() {
  return (
    <div className="px-5 pb-8 pt-6">
      <header className="flex flex-col items-center gap-3 text-center">
        <img src={altarMark} alt="The Altar" className="h-14 w-14" />
        <WordMark size="sm" />
        <p className="mx-auto mt-2 max-w-xs font-body text-sm text-altar-grey">
          A worship and prayer ministry where together we unite in pursuit of the presence of
          God. We believe that when we come as we are, He is faithful to transform us.
        </p>
      </header>

      {/* Mission / Vision / Core Belief */}
      <section className="mt-8 space-y-5 rounded-2xl border border-altar-line bg-white p-5">
        <div>
          <SectionLabel>Mission</SectionLabel>
          <p className="mt-2 font-body text-altar-ink">
            To know God personally, dwell in His presence daily, and build community.
          </p>
        </div>
        <div>
          <SectionLabel>Vision</SectionLabel>
          <p className="mt-2 font-body text-altar-ink">
            To create space for the presence of God to be encountered and the character of God
            made known — expanding the territory of God's dwelling place in the hearts and
            souls of Gen Z.
          </p>
        </div>
        <div>
          <SectionLabel>Core Belief</SectionLabel>
          <p className="mt-2 font-body text-altar-ink">
            God is on the move in our generation, and we believe that He wants you to be a part
            of it.
          </p>
        </div>
      </section>

      {/* Chapel Sessions */}
      <section
        className="mt-6 rounded-2xl bg-altar-red p-6"
        style={{ boxShadow: "0 12px 22px -14px rgba(204,0,0,0.7)" }}
      >
        <SectionLabel color="cream">Thursday Night Worship</SectionLabel>
        <p className="mt-2 font-display text-3xl text-white">Chapel Sessions</p>
        <p className="mt-3 font-body text-white/90">
          Every Thursday night we gather at {CHAPEL_SESSION_LOCATION} for worship, prayer, and a
          short teaching from the Word — space to encounter and connect with God as we worship,
          surrender, and seek His presence.
        </p>
        <div className="mt-4 space-y-1 border-t border-white/20 pt-4 font-body text-sm text-white/80">
          <p>{CHAPEL_SESSION_TIME}, Thursdays</p>
          <p>{CHAPEL_SESSION_LOCATION}</p>
          <p>{CHAPEL_SESSION_ADDRESS}</p>
        </div>
      </section>

      {/* Location */}
      <section className="mt-6 rounded-2xl border border-altar-line bg-white p-5">
        <SectionLabel>Location</SectionLabel>
        <p className="mt-2 font-body text-altar-ink">{CHAPEL_SESSION_LOCATION}</p>
        <p className="font-body text-sm text-altar-grey">{CHAPEL_SESSION_ADDRESS}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <a
            href={APPLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-altar-line py-3 active:scale-[0.99]"
          >
            <AppleIcon size={16} className="text-altar-red" />
            <span className="font-display text-xs uppercase tracking-[0.1em] text-altar-ink">
              Apple Maps
            </span>
          </a>
          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-altar-line py-3 active:scale-[0.99]"
          >
            <GoogleIcon size={16} className="text-altar-red" />
            <span className="font-display text-xs uppercase tracking-[0.1em] text-altar-ink">
              Google Maps
            </span>
          </a>
        </div>
      </section>

      {/* Outreach */}
      <section className="mt-6 rounded-2xl border border-altar-line bg-white p-5">
        <SectionLabel>Outreach</SectionLabel>
        <p className="mt-2 font-body text-altar-ink">
          The Altar was launched on October 7th, 2024 by a team of eight teenagers hungry for
          the presence of God. What began with a little over 60 high school students has since
          grown to reach high school and college students across the metro area, gathering
          monthly and now weekly at Chapel Sessions to worship together.
        </p>
        <p className="mt-3 font-body text-altar-ink">
          Discipleship starts through relationship and connection. Beyond Thursday nights, our
          Bible Studies and Small Groups create ongoing space to build community, share stories,
          and dive deep into the Word together — and RUN CLUB welcomes anyone, any grade, into
          that same community outside a formal study setting.
        </p>
        <p className="mt-3 font-body italic text-altar-grey">
          Jehovah Shammah — "The Lord is There." Our anthem cry as we step aside and unite with a
          generation seeking the Lord.
        </p>
      </section>

      {/* Podcast */}
      <section className="mt-6">
        <SectionLabel>The Altar Podcast</SectionLabel>
        <p className="mt-2 font-body text-sm text-altar-grey">
          Listen wherever you get your podcasts.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <a
            href={SPOTIFY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 rounded-2xl border border-altar-line bg-white py-5 active:scale-[0.99]"
          >
            <SpotifyIcon size={26} className="text-altar-red" />
            <span className="font-display text-xs uppercase tracking-[0.15em] text-altar-ink">
              Spotify
            </span>
          </a>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 rounded-2xl border border-altar-line bg-white py-5 active:scale-[0.99]"
          >
            <YoutubeIcon size={26} className="text-altar-red" />
            <span className="font-display text-xs uppercase tracking-[0.15em] text-altar-ink">
              YouTube
            </span>
          </a>
        </div>
      </section>

      {/* Connect */}
      <section className="mt-6">
        <SectionLabel>Follow Along</SectionLabel>
        <a
          href="https://instagram.com/at.thealtar"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex flex-col gap-0.5 rounded-2xl border border-altar-line bg-white px-5 py-4 active:scale-[0.99]"
        >
          <span className="font-display text-[11px] uppercase tracking-[0.15em] text-altar-grey">
            Instagram
          </span>
          <span className="flex items-center gap-1.5 font-body font-semibold text-altar-red">
            <InstagramIcon size={14} /> @at.thealtar
          </span>
        </a>
        <a
          href="mailto:thealtar24@gmail.com"
          className="mt-3 flex flex-col gap-0.5 rounded-2xl border border-altar-line bg-white px-5 py-4 active:scale-[0.99]"
        >
          <span className="font-display text-[11px] uppercase tracking-[0.15em] text-altar-grey">
            Email
          </span>
          <span className="font-body font-semibold text-altar-red">thealtar24@gmail.com</span>
        </a>
      </section>
    </div>
  );
}
