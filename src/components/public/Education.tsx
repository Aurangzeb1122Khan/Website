import Image from "next/image";
import { education } from "@/data/academic";
import Reveal from "@/components/motion/Reveal";

type Place = {
  name: string;
  city: string;
  logo: string;
  board?: { name: string; logo: string };
  photo?: string;
  hec?: boolean;
};

// Keyed by the qualification title in src/data/academic.ts.
const PLACES: Record<string, Place> = {
  "BS Artificial Intelligence": {
    name: "Sir Syed CASE Institute of Technology",
    city: "Islamabad",
    logo: "/images/logos/case.png",
    photo: "/images/case-campus.png",
    hec: true,
  },
  "Intermediate in Computer Science (ICS)": {
    name: "Punjab College of Commerce",
    city: "Peshawar Road, near Golra Mor, Rawalpindi",
    logo: "/images/logos/punjab-college.png",
    photo: "/images/punjab-college-campus.png",
    board: { name: "FBISE Islamabad", logo: "/images/logos/fbise.png" },
  },
  "Secondary School Certificate — Science": {
    name: "Cambridge Public School & College",
    city: "Gul Mahmood Market, Sadda, District Kurram",
    logo: "/images/logos/cambridge-school.png",
    photo: "/images/cambridge-school-campus.png",
    board: { name: "BISE Kohat", logo: "/images/logos/bise-kohat.png" },
  },
};

// A white box with a fixed size. The picture fills it without stretching.
function Logo({ src, alt, box }: { src: string; alt: string; box: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white ${box}`}>
      <Image src={src} alt={alt} fill sizes="160px" className="object-contain p-1.5" />
    </span>
  );
}

// A small logo with a short label beside it.
function Badge({ logo, alt, label }: { logo: string; alt: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <Logo src={logo} alt={alt} box="h-14 w-20" />
      <p className="site-muted text-sm">{label}</p>
    </div>
  );
}

export default function Education() {
  return (
    <section id="education" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">EDUCATION</p>
          <h2 className="text-3xl font-bold">Academic Background</h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 space-y-5">
            {education.map((item) => {
              const place = PLACES[item.qualification];
              const name = place?.name ?? item.institution;

              return (
                <article
                  key={`${item.qualification}-${name}`}
                  className="site-card rounded-xl p-6 transition-colors hover:border-blue-500"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                    {place && <Logo src={place.logo} alt={`${name} logo`} box="h-24 w-32" />}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="text-lg font-bold">{item.qualification}</h3>
                        <span className="site-tag rounded-lg px-3 py-2 text-sm font-semibold">
                          {item.result}
                        </span>
                      </div>

                      <p className="site-muted mt-1">{name}</p>
                      <p className="site-muted mt-1 text-sm">{item.period}</p>

                      {place && (
                        <p className="site-muted mt-3 flex items-start gap-2 text-sm">
                          <svg
                            viewBox="0 0 24 24"
                            className="mt-0.5 h-4 w-4 shrink-0"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z" />
                            <circle cx="12" cy="10" r="2.5" />
                          </svg>
                          <span>
                            {place.city}{" "}
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${place.city}`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${name} on map (opens in new tab)`}
                              className="site-accent underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
                            >
                              View on map
                            </a>
                          </span>
                        </p>
                      )}

                      {(place?.hec || place?.board) && (
                        <div className="mt-4 flex flex-wrap gap-5">
                          {place.hec && (
                            <Badge
                              logo="/images/logos/hec.png"
                              alt="Higher Education Commission logo"
                              label="HEC-recognised institute"
                            />
                          )}
                          {place.board && (
                            <Badge
                              logo={place.board.logo}
                              alt={`${place.board.name} logo`}
                              label={`Board: ${place.board.name}`}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {place?.photo && (
                      <span className="relative block h-48 w-full shrink-0 overflow-hidden rounded-xl lg:h-36 lg:w-56">
                        <Image
                          src={place.photo}
                          alt={`${name} campus`}
                          fill
                          priority={place.photo === "/images/punjab-college-campus.png"}
                          sizes="(min-width: 1024px) 224px, 100vw"
                          className="object-cover"
                        />
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}