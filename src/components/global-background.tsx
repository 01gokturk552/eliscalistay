"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type EuropeSlide = {
  id: string;
  city: string;
  country: string;
  landmark: string;
  url: string;
};

const FALLBACK_COLOSSEUM_URL = "/europe/01-rome.jpg";

const EUROPE_SLIDES: EuropeSlide[] = [
  {
    id: "rome",
    city: "ROME",
    country: "ITALY",
    landmark: "Kolezyum",
    url: "/europe/01-rome.jpg",
  },
  {
    id: "paris",
    city: "PARIS",
    country: "FRANCE",
    landmark: "Eyfel Kulesi",
    url: "/europe/02-paris.jpg",
  },
  {
    id: "athens",
    city: "ATHENS",
    country: "GREECE",
    landmark: "Akropolis",
    url: "/europe/03-athens.jpg",
  },
  {
    id: "london",
    city: "LONDON",
    country: "UNITED KINGDOM",
    landmark: "Big Ben",
    url: "/europe/04-london.jpg",
  },
  {
    id: "pisa",
    city: "PISA",
    country: "ITALY",
    landmark: "Eğik Kule",
    url: "/europe/05-pisa.jpg",
  },
  {
    id: "venice",
    city: "VENICE",
    country: "ITALY",
    landmark: "Büyük Kanal",
    url: "/europe/06-venice.jpg",
  },
  {
    id: "prague",
    city: "PRAGUE",
    country: "CZECHIA",
    landmark: "Charles Köprüsü",
    url: "/europe/07-prague.jpg",
  },
  {
    id: "barcelona",
    city: "BARCELONA",
    country: "SPAIN",
    landmark: "Sagrada Familia",
    url: "/europe/08-barcelona.jpg",
  },
  {
    id: "vienna",
    city: "VIENNA",
    country: "AUSTRIA",
    landmark: "Schönbrunn Sarayı",
    url: "/europe/09-vienna.jpg",
  },
  {
    id: "budapest",
    city: "BUDAPEST",
    country: "HUNGARY",
    landmark: "Parlamento Binası",
    url: "/europe/10-budapest.jpg",
  },
  {
    id: "amsterdam",
    city: "AMSTERDAM",
    country: "NETHERLANDS",
    landmark: "Tarihi Kanal Evleri",
    url: "/europe/11-amsterdam.jpg",
  },
  {
    id: "berlin",
    city: "BERLIN",
    country: "GERMANY",
    landmark: "Brandenburg Kapısı",
    url: "/europe/12-berlin.jpg",
  },
];

const SLIDE_INTERVAL_MS = 7000;

export default function GlobalBackground() {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  const [activeIndex, setActiveIndex] = useState(0);
  const [renderedIndices, setRenderedIndices] = useState<number[]>([0]);
  const [captionVisible, setCaptionVisible] = useState(true);

  const loadedRef = useRef<Set<number>>(new Set());
  const failedRef = useRef<Set<number>>(new Set());
  const loadingRef = useRef<Set<number>>(new Set());
  const activeIndexRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const preloadSlide = useCallback((index: number): Promise<boolean> => {
    if (loadedRef.current.has(index)) {
      return Promise.resolve(true);
    }
    if (failedRef.current.has(index)) {
      return Promise.resolve(false);
    }
    if (loadingRef.current.has(index)) {
      return new Promise((resolve) => {
        const check = window.setInterval(() => {
          if (loadedRef.current.has(index)) {
            window.clearInterval(check);
            resolve(true);
          } else if (failedRef.current.has(index)) {
            window.clearInterval(check);
            resolve(false);
          }
        }, 120);
      });
    }

    loadingRef.current.add(index);
    return new Promise((resolve) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        loadingRef.current.delete(index);
        loadedRef.current.add(index);
        resolve(true);
      };
      img.onerror = () => {
        loadingRef.current.delete(index);
        failedRef.current.add(index);
        resolve(false);
      };
      img.src = EUROPE_SLIDES[index].url;
    });
  }, []);

  const transitionToIndex = useCallback((nextIndex: number) => {
    if (!mountedRef.current || nextIndex === activeIndexRef.current) return;

    setRenderedIndices((prev) =>
      prev.includes(nextIndex) ? prev : [...prev.slice(-2), nextIndex],
    );
    setCaptionVisible(false);

    window.setTimeout(() => {
      if (!mountedRef.current) return;
      setActiveIndex(nextIndex);
      setCaptionVisible(true);
    }, 260);
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    void preloadSlide(0);
    void preloadSlide(1);
    void preloadSlide(2);

    const timer = window.setInterval(() => {
      void (async () => {
        const total = EUROPE_SLIDES.length;
        const current = activeIndexRef.current;

        for (let offset = 1; offset < total; offset++) {
          const candidate = (current + offset) % total;
          if (failedRef.current.has(candidate)) continue;

          const ok = await preloadSlide(candidate);
          if (!mountedRef.current) return;

          if (ok) {
            transitionToIndex(candidate);
            void preloadSlide((candidate + 1) % total);
            void preloadSlide((candidate + 2) % total);
            break;
          }
        }
      })();
    }, SLIDE_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      window.clearInterval(timer);
    };
  }, [preloadSlide, transitionToIndex]);

  const currentSlide = EUROPE_SLIDES[activeIndex];

  return (
    <div
      className={`site-bg-layer${isAdmin ? " is-admin" : ""}`}
      aria-hidden="true"
    >
      {renderedIndices.map((idx) => {
        const slide = EUROPE_SLIDES[idx];
        const isActive = idx === activeIndex;
        return (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={slide.id}
            src={slide.url || FALLBACK_COLOSSEUM_URL}
            alt=""
            decoding="async"
            loading={idx === 0 ? "eager" : "lazy"}
            className={`site-bg-img is-${slide.id}${isActive ? " is-active" : ""}`}
            onLoad={() => {
              loadedRef.current.add(idx);
            }}
            onError={(e) => {
              failedRef.current.add(idx);
              e.currentTarget.style.opacity = "0";
            }}
          />
        );
      })}
      <div className="site-bg-overlay" />
      {!isAdmin && (
        <div className={`site-bg-caption${captionVisible ? " is-visible" : ""}`}>
          <span className="site-bg-caption-kicker">EUROPE · 2027</span>
          <span className="site-bg-caption-city">
            {currentSlide.city}, {currentSlide.country}
          </span>
        </div>
      )}
    </div>
  );
}
