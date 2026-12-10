"use client";

import { useState, useEffect, useRef } from "react";
import { SelectedService, ServiceItem } from "@/models/types";
import { BookSelectedDialog } from "@/components/book-selected-dialog";
import { CustomerQrOverlay } from "@/components/customer-qr-overlay";
import { servicesService } from "@/lib/services-loader";
import { Maximize2, Minimize2, Check, ArrowRight } from "lucide-react";

const CATEGORY_INTROS: Record<string, string> = {
  "Body Massage":
    "A Deep relaxing, rhythmic full body massage releases knots and tensions within deep muscular layers using a sequence of slow movements and pressure point techniques",
  "Herbal Therapy":
    "To provide deep relaxation while relieving stress and fatigue, and improving health by using the medieval 'poultices' and 'hot stones with herbal oil",
  "Thai Therapy":
    "An ancient healing system that combines broad and targeted acupressure, stimulation and manipulation of energy lines and assisted yoga postures",
  "Body Polishing":
    "A popular body treatment that exfoliates and hydrates your skin, leaving it smooth, soft and glowing with a uniform tone across the body",
  "Clean-Ups And Facial-Essential":
    "Let our well trained aestheticians take over and grant you a nourished, smooth, and radiant skin",
  "Facial-Premium And Signature":
    "Let our well trained aestheticians take over and grant you a nourished, smooth, and radiant skin",
  "Quick Massage":
    "A soothing massage using different kind of essential oils for relaxing and de-stressing",
  "Foot Spa":
    "A soothing massage using different kind of essential oils for relaxing and de-stressing",
};

function formatINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}

export default function ServiceMenuPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen toggle failed:", err);
    }
  };

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await servicesService.getAll();
        setServices(data);
        if (data.length > 0) {
          setActiveCategory(data[0].category);
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const groupedByCategory = services.reduce((acc, svc) => {
    const rawCat = (svc.category || "Body Massage").trim();
    const existingKey = Object.keys(acc).find(
      (k) => k.toLowerCase() === rawCat.toLowerCase()
    );
    const cat = existingKey || rawCat;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(svc);
    return acc;
  }, {} as Record<string, ServiceItem[]>);

  const defaultCategoryOrder = [
    "Body Massage",
    "Herbal Therapy",
    "Thai Therapy",
    "Body Polishing",
    "Clean-Ups And Facial-Essential",
    "Facial-Premium And Signature",
    "Quick Massage",
    "Foot Spa",
  ];

  const categories = Object.keys(groupedByCategory).sort((a, b) => {
    const idxA = defaultCategoryOrder.findIndex(
      (c) => c.toLowerCase() === a.toLowerCase()
    );
    const idxB = defaultCategoryOrder.findIndex(
      (c) => c.toLowerCase() === b.toLowerCase()
    );
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const handleToggleOption = (
    serviceId: string,
    serviceName: string,
    duration: number,
    price: number
  ) => {
    setSelectedServices((prev) => {
      const exists = prev.find(
        (s) => s.serviceId === serviceId && s.duration === duration
      );
      if (exists) {
        return prev.filter(
          (s) => !(s.serviceId === serviceId && s.duration === duration)
        );
      }
      return [...prev, { serviceId, name: serviceName, duration, price }];
    });
  };

  const isOptionSelected = (
    serviceId: string,
    duration: number,
    price: number
  ) => {
    return selectedServices.some(
      (s) =>
        s.serviceId === serviceId &&
        s.duration === duration &&
        s.price === price
    );
  };

  const totalAmount = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);

  const scrollToCategory = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-40 overflow-y-auto bg-[#1c150c] text-[#f2ecd6] font-sans antialiased selection:bg-[#e8d27c] selection:text-[#1a2010]"
          : "min-h-screen bg-[#1c150c] text-[#f2ecd6] font-sans antialiased selection:bg-[#e8d27c] selection:text-[#1a2010]"
      }
    >
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600&family=Source+Sans+3:wght@400;600;700&display=swap");

        .font-garamond {
          font-family: "EB Garamond", Georgia, serif;
        }
        .ira-leaf-canvas {
          background-color: #262c19;
          background-image:
            radial-gradient(ellipse 80% 55% at 50% 0%, rgba(56, 66, 36, 0.45), transparent 70%),
            radial-gradient(ellipse 70% 60% at 50% 100%, rgba(20, 24, 12, 0.65), transparent 75%),
            url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='640' viewBox='0 0 640 640'><g fill='%23191e10' fill-opacity='0.48' stroke='%2315190d' stroke-opacity='0.55' stroke-width='1.5'><path d='M-40 160 C40 30 190 10 270 110 C295 142 300 185 270 225 C195 275 55 255 -40 160 Z'/><path d='M420 -30 C540 20 620 140 580 265 C555 295 510 305 470 285 C395 215 375 80 420 -30 Z'/><path d='M120 430 C235 340 375 365 430 480 C445 520 435 565 395 595 C295 620 175 555 120 430 Z'/><path d='M470 470 C560 400 660 430 680 540 C650 630 535 650 470 570 C455 535 455 495 470 470 Z'/></g><g fill='none' stroke='%2314180c' stroke-opacity='0.4' stroke-width='1.2'><path d='M-30 160 C80 145 185 155 268 180'/><path d='M425 -20 C460 95 490 190 520 280'/><path d='M130 435 C235 455 330 490 405 550'/></g></svg>");
          background-position: center top;
          background-size: 100% 100%, 100% 100%, 640px 640px;
          background-repeat: no-repeat, no-repeat, repeat;
          box-shadow: inset 0 0 150px rgba(10, 12, 6, 0.55);
        }
      `}</style>

      <header className="relative overflow-hidden bg-[#1a2010] px-6 py-12 sm:py-16 text-center border-b border-[#d4af37]/20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]"
        />

        <div className="relative max-w-3xl mx-auto">
          {/* Ira Spa Lotus Emblem & Wordmark */}
          <div className="flex flex-col items-center justify-center mb-5">
            <svg
              viewBox="0 0 80 52"
              className="w-16 h-11 text-[#d4af37] mb-1.5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M40 6 C35 16 34 25 40 34 C46 25 45 16 40 6 Z" />
              <path d="M40 34 C31 27 24 20 20 11 C19 22 25 32 37 37 Z" />
              <path d="M40 34 C49 27 56 20 60 11 C61 22 55 32 43 37 Z" />
              <path d="M35 38 C24 35 14 30 8 22 C11 33 21 41 35 42 Z" />
              <path d="M45 38 C56 35 66 30 72 22 C69 33 59 41 45 42 Z" />
              <path d="M20 45 Q40 50 60 45 Q40 47 20 45 Z" />
            </svg>
            <div className="font-garamond text-2xl sm:text-3xl tracking-[0.08em] text-[#d4af37] lowercase font-medium">
              ira spa<sup className="text-[11px] ml-0.5">®</sup>
            </div>
          </div>

          <p className="font-garamond text-sm sm:text-base tracking-wide text-[#e5cf7b]/90 mb-1">
            De-stress and Impress. It&apos;s Time to
          </p>
          <h1 className="font-garamond text-5xl sm:text-6xl text-[#e5cf7b] font-normal tracking-tight mb-3">
            Refresh.
          </h1>
          <p className="text-[#dcd7c0]/85 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Choose the treatments that will make your day perfect
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#d4af37]/45 bg-[#262c19]/75 text-[#f2ecd6] hover:bg-[#d4af37] hover:text-[#1a2010] hover:border-[#d4af37] text-xs sm:text-sm font-semibold tracking-wide transition-all cursor-pointer shadow-sm"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-4 h-4" /> Exit Full Screen
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" /> Full Screen
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <nav
        ref={navRef}
        className="sticky top-0 z-30 bg-[#1a2010]/95 backdrop-blur-xl border-b border-[#d4af37]/20 px-4 py-3.5 flex items-center justify-start sm:justify-center overflow-x-auto sm:flex-wrap gap-2 shadow-xl"
      >
        {categories.map((cat) => {
          const catId = cat.toLowerCase().replace(/[^a-z0-9]/g, "-");
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                scrollToCategory(catId);
              }}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer border ${
                isActive
                  ? "bg-[#d4af37] text-[#1a2010] border-[#d4af37] font-semibold shadow-[0_0_18px_rgba(212,175,55,0.28)]"
                  : "border-[#d4af37]/30 bg-[#262c19]/70 text-[#f2ecd6]/90 hover:border-[#d4af37]/70 hover:bg-[#d4af37]/15 hover:text-white"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </nav>

      <main className="ira-leaf-canvas min-h-[60vh] pb-32">
        <div className="max-w-[980px] mx-auto px-5 sm:px-10 pt-10 sm:pt-14">
          {isLoading ? (
            <div className="space-y-6 py-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="border-b border-[#d4af37]/15 pb-6 animate-pulse space-y-3"
                >
                  <div className="h-5 w-56 rounded bg-[#d4af37]/20" />
                  <div className="h-4 w-full max-w-xl rounded bg-[#e5cf7b]/10" />
                  <div className="flex gap-2 pt-1">
                    <div className="h-8 w-28 rounded-full bg-[#d4af37]/15" />
                    <div className="h-8 w-28 rounded-full bg-[#d4af37]/15" />
                  </div>
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="py-20 text-center text-[#dcd7c0] text-base space-y-2">
              <p className="font-garamond text-2xl text-[#e5cf7b]">
                No services found in the services table.
              </p>
              <p className="text-xs opacity-80">
                Ensure your Supabase <code className="text-[#f2ecd6]">services</code> table has active rows and a public <code className="text-[#f2ecd6]">SELECT</code> RLS policy for <code className="text-[#f2ecd6]">anon</code>.
              </p>
            </div>
          ) : (
            <div className="space-y-16">
              {categories.map((cat) => {
                const catId = cat.toLowerCase().replace(/[^a-z0-9]/g, "-");
                const items = groupedByCategory[cat];
                const intro =
                  CATEGORY_INTROS[cat] ||
                  "Rejuvenating spa treatments tailored to soothe your body and mind.";

                return (
                  <section key={cat} id={catId} className="scroll-mt-24">
                    <div className="mb-8 pb-4 border-b border-[#d4af37]/25">
                      <h2 className="font-garamond text-4xl sm:text-[48px] leading-tight text-[#faf7ee] font-normal tracking-tight">
                        {cat}
                      </h2>
                      <p className="mt-2 text-[#e6e2d3]/90 text-sm sm:text-[17px] leading-relaxed max-w-2xl">
                        {intro}
                      </p>
                    </div>

                    <div className="space-y-7">
                      {items.map((service) => {
                        const durations = service.options.map((o) => o.duration);
                        const prices = service.options.map((o) => o.price);

                        return (
                          <article
                            key={service.id}
                            className="pb-7 border-b border-[#d4af37]/15 last:border-0 last:pb-0"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-4 md:gap-8 items-start">
                              <div>
                                <h3 className="text-[16px] sm:text-[17px] leading-snug">
                                  <span className="font-bold uppercase tracking-wide text-[#e5cf7b]">
                                    {service.name}
                                  </span>
                                  {durations.length > 0 && (
                                    <span className="font-normal text-[#e5cf7b]/90 text-[15px] ml-2">
                                      ({durations.join("/")} min)
                                    </span>
                                  )}
                                </h3>

                                {service.description && (
                                  <p className="mt-1.5 text-[#dfd089]/90 text-[15px] sm:text-[16px] leading-relaxed max-w-2xl">
                                    {service.description}
                                  </p>
                                )}

                                <div className="flex flex-wrap gap-2 mt-3.5">
                                  {service.options.map((opt) => {
                                    const checked = isOptionSelected(
                                      service.id,
                                      opt.duration,
                                      opt.price
                                    );

                                    return (
                                      <button
                                        key={opt.duration}
                                        type="button"
                                        onClick={() =>
                                          handleToggleOption(
                                            service.id,
                                            service.name,
                                            opt.duration,
                                            opt.price
                                          )
                                        }
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm transition-all duration-150 cursor-pointer border ${
                                          checked
                                            ? "bg-[#d4af37] text-[#1a2010] font-semibold border-[#d4af37] shadow-[0_4px_14px_rgba(212,175,55,0.3)]"
                                            : "border-[#d4af37]/40 text-[#f2ecd6] bg-[#1a2010]/45 hover:border-[#d4af37]/80 hover:bg-[#d4af37]/15"
                                        }`}
                                      >
                                        {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                        <span>{opt.duration} min</span>
                                        <span className={checked ? "opacity-60" : "text-[#d4af37]/70"}>·</span>
                                        <span className="font-semibold tabular-nums">{formatINR(opt.price)}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="md:text-right font-medium text-[#e5cf7b] text-base sm:text-[17px] tabular-nums">
                                {prices.length > 0
                                  ? prices.join("/")
                                  : "0"}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              {/* The Art of Relaxing (from Ira Spa Menu) */}
              <section className="pt-8 border-t border-[#d4af37]/25 space-y-6">
                <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-[#e5cf7b]">
                  The Art of Relaxing
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm sm:text-[15px] leading-relaxed">
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-[#faf7ee]">(Un) Dress the part</h3>
                    <p className="text-[#dfd089]/85">
                      Unless the service description specifies that your massage is received clothed, undress completely and wear the spa undergarments provided. Our therapists discreetly drape a sheet throughout the service. A robe, slipper and locker are provided.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-[#faf7ee]">For your comfort</h3>
                    <p className="text-[#dfd089]/85">
                      To ensure you receive the utmost from your Ira Spa experience, we encourage you to communicate with your therapist regarding room temperature, treatment pressure and technique.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-[#faf7ee]">...And just &apos;breathe&apos;</h3>
                    <p className="text-[#dfd089]/85">
                      Close your eyes and allow your mind and body to be quiet. Breathe deeply and let tension slip away with each breath. Remember this time is for you.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Ira Spa Footer */}
        <footer className="mt-16 border-t border-[#d4af37]/15 py-10 px-6 text-center text-xs sm:text-sm text-[#e5cf7b]/85 space-y-1">
          <p className="font-semibold text-[#e5cf7b]">
            IRA SPA Private Limited. Mangalore
          </p>
          <p>Tel: 7022865999 · customercare@iraspa.in · www.iraspa.in</p>
        </footer>
      </main>

      {selectedServices.length > 0 && (
        <aside className="fixed bottom-5 right-4 left-4 sm:left-auto z-40 rounded-2xl bg-[#1a2010]/95 backdrop-blur-xl text-[#f2ecd6] px-5 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] flex items-center justify-between gap-6 max-w-md sm:min-w-[380px] border border-[#d4af37]/50">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#dcd7c0]">
              {selectedServices.length}{" "}
              {selectedServices.length === 1 ? "treatment" : "treatments"} · {totalDuration} min
            </div>
            <div className="text-xl font-bold tracking-tight text-[#e5cf7b] tabular-nums mt-0.5">
              {formatINR(totalAmount)}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedServices([])}
              className="text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-[#d4af37]/35 text-[#dcd7c0] hover:text-white hover:border-[#d4af37]/70 transition-colors cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setIsBookingOpen(true)}
              className="inline-flex items-center gap-1.5 bg-[#d4af37] text-[#1a2010] font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-[#e5cf7b] transition-colors cursor-pointer shadow-md"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}

      <BookSelectedDialog
        open={isBookingOpen}
        onOpenChange={setIsBookingOpen}
        selectedServices={selectedServices}
        onSuccess={() => setSelectedServices([])}
      />

      <CustomerQrOverlay />
    </div>
  );
}
