import Image from "next/image";
import { FaDownload } from "react-icons/fa";
import { Bebas_Neue, Montserrat } from "next/font/google";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400" });
const montserrat = Montserrat({ subsets: ["latin"] });

const PDF_URL = "/downloads/ceylon-wild-escapes-2027-wildlife-calendar.pdf";

// Page images exported from the PDF: public/calendar/page-01.jpg … page-14.jpg
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const PAGES = ["Cover", ...MONTHS, "Closing page"].map((label, i) => ({
  label,
  src: `/calendar/page-${String(i + 1).padStart(2, "0")}.jpg`,
}));

export const metadata = {
  title: "2027 Wildlife Calendar",
  description:
    "View and download the free 2027 Sri Lanka wildlife calendar from Ceylon Wild Escapes: leopards, elephants, birds and more for every month.",
  alternates: { canonical: "https://ceylonwildescapes.com/calendar" },
};

function DownloadButton() {
  return (
    <a
      href={PDF_URL}
      download
      className={`${montserrat.className} inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap rounded-full bg-[#4a7c59] px-5 sm:px-7 py-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.2em] text-white shadow-[0_0_20px_rgba(74,124,89,0.4)] transition-colors hover:bg-[#5d8c6d]`}
    >
      <FaDownload />
      Download Calendar
      <span className="font-medium text-white/70">PDF · 32 MB</span>
    </a>
  );
}

export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#4a7c59] selection:text-white">
      {/* Hero */}
      <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <Image
          src="/images/destination-banner.jpeg"
          alt="Forest road through a Sri Lankan national park"
          fill
          sizes="100vw"
          priority
          className="object-cover opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/30 to-black" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#4a7c59] rounded-full mix-blend-screen filter blur-[200px] opacity-20 pointer-events-none translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 pt-16 text-center">
          <h1 className={`${bebas.className} text-5xl md:text-7xl text-white mb-4 drop-shadow-2xl`}>
            2027 WILDLIFE{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4a7c59] to-[#8fbc9d]">
              CALENDAR
            </span>
          </h1>
          <p className={`${montserrat.className} mx-auto mb-8 max-w-2xl text-sm md:text-lg leading-relaxed text-gray-300`}>
            Wild Lands. Wild Hearts. A year of Sri Lanka&apos;s wildlife, month by month.
          </p>
          <DownloadButton />
        </div>
      </div>

      {/* Calendar pages */}
      <div className="relative px-4 sm:px-6 lg:px-8 pt-10 pb-24">
        <div className="mx-auto max-w-5xl space-y-6 md:space-y-10">
          {PAGES.map((page, i) => (
            <div
              key={page.src}
              className="overflow-hidden border border-white/10 bg-[#111] shadow-2xl transition-colors hover:border-[#4a7c59]/50"
            >
              <Image
                src={page.src}
                alt={`Ceylon Wild Escapes 2027 calendar – ${page.label}`}
                width={2000}
                height={1124}
                sizes="(max-width: 1024px) 100vw, 1024px"
                quality={85}
                priority={i === 0}
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <DownloadButton />
        </div>
      </div>
    </div>
  );
}
