"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";

type CatImage = {
  id: string;
  url: string;
  width: number;
  height: number;
};

type NamedCat = CatImage & {
  name: string;
  personality: string;
};

type FavouriteCat = CatImage & {
  name?: string;
  personality?: string;
};

type Tab = "home" | "history" | "gallery" | "favourites";

const CAT_HISTORY = [
  {
    era: "Ancient Egypt (3000 BC)",
    title: "Sacred Companions",
    emoji: "\uD83C\uDFDB\uFE0F",
    content:
      "Cats were first domesticated in the Near East around 10,000 years ago, but it was ancient Egypt that elevated them to divine status. The goddess Bastet, depicted as a lioness or a woman with a cat's head, represented home, fertility, and protection. Killing a cat \u2014 even accidentally \u2014 was punishable by death.",
  },
  {
    era: "Roman Empire (500 BC \u2013 500 AD)",
    title: "From Temples to Taverns",
    emoji: "\u2694\uFE0F",
    content:
      "Romans valued cats as practical pest controllers. As the empire expanded, cats travelled with legions across Europe, spreading to Britain, Gaul, and beyond. Roman mosaics frequently depicted cats, and they were one of the few animals allowed inside Roman temples.",
  },
  {
    era: "Medieval Europe (500 \u2013 1500 AD)",
    title: "The Dark Ages for Cats",
    emoji: "\uD83C\uDF11",
    content:
      "Cats faced persecution during the Middle Ages. Associated with witchcraft and bad omens, they were hunted across Europe. Ironically, the resulting decline in cat populations may have worsened the Black Plague by allowing rat populations to explode.",
  },
  {
    era: "Age of Exploration (1500 \u2013 1800)",
    title: "Ship Cats & Global Travellers",
    emoji: "\u26F5",
    content:
      "Every major sailing vessel carried cats to control rats. Ship cats became beloved crew members. The famous Trim, a cat who circumnavigated Australia with Matthew Flinders in 1801, has statues in his honour in Sydney and London.",
  },
  {
    era: "Modern Era (1800 \u2013 Present)",
    title: "The Internet's Favourite Animal",
    emoji: "\uD83D\uDCF1",
    content:
      "The first cat show was held at London's Crystal Palace in 1871. Today, there are over 70 recognised breeds and an estimated 600 million domestic cats worldwide. Grumpy Cat, Lil Bub, and Keyboard Cat became global celebrities.",
  },
];

const FUN_FACTS = [
  "Cats spend 70% of their lives sleeping \u2014 roughly 13\u201316 hours a day.",
  "A group of cats is called a \u2018clowder\u2019. A group of kittens is a \u2018kindle\u2019.",
  "Cats can rotate their ears 180 degrees using 32 muscles in each ear.",
  "The oldest known cat lived to 38 years old \u2014 Creme Puff from Texas.",
  "A cat's purr vibrates at 25\u2013150 Hz \u2014 frequencies that promote bone healing.",
  "Sir Isaac Newton is credited with inventing the cat flap.",
];

export default function CatLab() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [cats, setCats] = useState<CatImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [naming, setNaming] = useState<Record<string, boolean>>({});
  const [named, setNamed] = useState<Record<string, NamedCat>>({});
  const [favourites, setFavourites] = useState<FavouriteCat[]>([]);
  const [selectedCat, setSelectedCat] = useState<CatImage | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const saved = localStorage.getItem("cat-favourites");
    if (saved) setFavourites(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("cat-favourites", JSON.stringify(favourites));
  }, [favourites]);

  const fetchCats = useCallback(
    async (append = false) => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://api.thecatapi.com/v1/images/search?limit=12&page=${append ? page : 1}&order=RANDOM`
        );
        const data = await res.json();
        if (append) {
          setCats((prev) => [...prev, ...data]);
          setPage((p) => p + 1);
        } else {
          setCats(data);
          setPage(2);
        }
      } catch {
        console.error("Failed to fetch cats");
      } finally {
        setLoading(false);
      }
    },
    [page]
  );

  useEffect(() => {
    fetchCats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nameCat = async (cat: CatImage) => {
    setNaming((prev) => ({ ...prev, [cat.id]: true }));
    try {
      const res = await fetch("/api/name-cat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: cat.url }),
      });
      const data = await res.json();
      if (data.name) {
        setNamed((prev) => ({
          ...prev,
          [cat.id]: { ...cat, name: data.name, personality: data.personality },
        }));
      }
    } catch {
      console.error("Failed to name cat");
    } finally {
      setNaming((prev) => ({ ...prev, [cat.id]: false }));
    }
  };

  const toggleFavourite = (cat: CatImage) => {
    setFavourites((prev) => {
      const exists = prev.find((f) => f.id === cat.id);
      if (exists) return prev.filter((f) => f.id !== cat.id);
      const namedInfo = named[cat.id];
      return [
        ...prev,
        { ...cat, name: namedInfo?.name, personality: namedInfo?.personality },
      ];
    });
  };

  const isFavourite = (id: string) => favourites.some((f) => f.id === id);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "home", label: "Home" },
    { key: "history", label: "Cat History" },
    { key: "gallery", label: "Gallery" },
    { key: "favourites", label: "Favourites", count: favourites.length },
  ];

  return (
    <div className="min-h-screen bg-cream relative noise-texture">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-cream/80 backdrop-blur-xl border-b border-warm-dark/5">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <button
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <span className="text-2xl animate-float">🐱</span>
            <span
              className="text-xl font-bold text-warm-dark"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Cat Lab
            </span>
          </button>
          <div className="flex items-center gap-1 bg-warm-white rounded-full p-1 shadow-sm border border-warm-dark/5">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? "bg-terracotta text-white shadow-md shadow-terracotta/20"
                    : "text-taupe hover:text-warm-dark hover:bg-cream-dark/50"
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1.5 bg-rose text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* HOME TAB */}
      {activeTab === "home" && (
        <div>
          {/* Hero */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-amber/5 via-cream to-cream" />
            <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-16">
              <div className="text-center max-w-3xl mx-auto animate-fade-up">
                <div className="text-7xl mb-6 animate-float">🐾</div>
                <h1
                  className="text-5xl sm:text-6xl lg:text-7xl font-bold text-warm-dark mb-6 leading-[1.1] tracking-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Every cat has a{" "}
                  <span className="text-terracotta italic">story.</span>
                  <br />
                  Let AI tell it.
                </h1>
                <p className="text-lg sm:text-xl text-taupe max-w-xl mx-auto mb-10 leading-relaxed">
                  Browse adorable cats from around the world, let artificial
                  intelligence give each one a unique name and personality, and
                  save your favourites.
                </p>
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => setActiveTab("gallery")}
                    className="bg-terracotta hover:bg-terracotta-light text-white px-8 py-3.5 rounded-full font-semibold text-lg shadow-lg shadow-terracotta/20 hover:shadow-xl hover:shadow-terracotta/30 transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    Meet the Cats
                  </button>
                  <button
                    onClick={() => setActiveTab("history")}
                    className="bg-warm-white hover:bg-cream-dark text-warm-dark px-8 py-3.5 rounded-full font-semibold text-lg border border-warm-dark/10 hover:border-warm-dark/20 transition-all cursor-pointer"
                  >
                    Cat History
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Hero Cat Mosaic */}
          {cats.length > 0 && (
            <section className="max-w-6xl mx-auto px-6 pb-16">
              <div className="grid grid-cols-4 grid-rows-2 gap-3 h-[420px] sm:h-[480px]">
                {/* Large left image */}
                <div className="col-span-2 row-span-2 relative rounded-3xl overflow-hidden shadow-lg group">
                  {cats[0] && (
                    <>
                      <Image
                        src={cats[0].url}
                        alt="Adorable cat"
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                        sizes="50vw"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-warm-dark/40 to-transparent" />
                      <div className="absolute bottom-5 left-5 animate-fade-up" style={{ animationDelay: "0.3s" }}>
                        <span className="bg-white/90 backdrop-blur-sm text-warm-dark text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
                          {"\u2728"} Click any cat to name it
                        </span>
                      </div>
                    </>
                  )}
                </div>
                {/* Top right */}
                <div className="relative rounded-3xl overflow-hidden shadow-md group">
                  {cats[1] && (
                    <Image
                      src={cats[1].url}
                      alt="Adorable cat"
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="25vw"
                      unoptimized
                    />
                  )}
                </div>
                {/* Top far right */}
                <div className="relative rounded-3xl overflow-hidden shadow-md group">
                  {cats[2] && (
                    <Image
                      src={cats[2].url}
                      alt="Adorable cat"
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="25vw"
                      unoptimized
                    />
                  )}
                </div>
                {/* Bottom right */}
                <div className="relative rounded-3xl overflow-hidden shadow-md group">
                  {cats[3] && (
                    <Image
                      src={cats[3].url}
                      alt="Adorable cat"
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="25vw"
                      unoptimized
                    />
                  )}
                </div>
                {/* Bottom far right */}
                <div className="relative rounded-3xl overflow-hidden shadow-md group">
                  {cats[4] && (
                    <Image
                      src={cats[4].url}
                      alt="Adorable cat"
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="25vw"
                      unoptimized
                    />
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Scrolling marquee */}
          <section className="overflow-hidden py-8 mb-8">
            <div className="flex animate-marquee whitespace-nowrap">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-8 mx-8 flex-shrink-0">
                  <span className="text-4xl opacity-20">🐱</span>
                  <span className="text-warm-gray/40 text-lg font-medium tracking-widest uppercase" style={{ fontFamily: "var(--font-display)" }}>Adorable</span>
                  <span className="text-4xl opacity-20">🐾</span>
                  <span className="text-warm-gray/40 text-lg font-medium tracking-widest uppercase" style={{ fontFamily: "var(--font-display)" }}>Curious</span>
                  <span className="text-4xl opacity-20">😻</span>
                  <span className="text-warm-gray/40 text-lg font-medium tracking-widest uppercase" style={{ fontFamily: "var(--font-display)" }}>Playful</span>
                  <span className="text-4xl opacity-20">🐈</span>
                  <span className="text-warm-gray/40 text-lg font-medium tracking-widest uppercase" style={{ fontFamily: "var(--font-display)" }}>Mysterious</span>
                  <span className="text-4xl opacity-20">💤</span>
                  <span className="text-warm-gray/40 text-lg font-medium tracking-widest uppercase" style={{ fontFamily: "var(--font-display)" }}>Sleepy</span>
                  <span className="text-4xl opacity-20">🧶</span>
                  <span className="text-warm-gray/40 text-lg font-medium tracking-widest uppercase" style={{ fontFamily: "var(--font-display)" }}>Mischievous</span>
                </div>
              ))}
            </div>
          </section>

          {/* Feature Cards */}
          <section className="max-w-6xl mx-auto px-6 pb-20">
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  emoji: "\uD83D\uDDBC\uFE0F",
                  title: "Gallery",
                  desc: "Browse fresh cat photos pulled from a live API. New cats every time you refresh.",
                  color: "bg-amber/10 border-amber/20",
                  action: () => setActiveTab("gallery"),
                },
                {
                  emoji: "\u2728",
                  title: "AI Naming",
                  desc: "Click a button and AI will look at the photo, invent a name, and describe their personality.",
                  color: "bg-sage-light border-sage/20",
                  action: () => setActiveTab("gallery"),
                },
                {
                  emoji: "\u2764\uFE0F",
                  title: "Favourites",
                  desc: "Heart the cats you love. They\u2019re saved to your browser so they\u2019re always here.",
                  color: "bg-rose-light border-rose/20",
                  action: () => setActiveTab("favourites"),
                },
              ].map((card, i) => (
                <button
                  key={card.title}
                  onClick={card.action}
                  className={`${card.color} border rounded-3xl p-8 text-left hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer animate-fade-up`}
                  style={{ animationDelay: `${0.1 + i * 0.1}s` }}
                >
                  <div className="text-4xl mb-4">{card.emoji}</div>
                  <h3
                    className="text-xl font-bold text-warm-dark mb-2"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {card.title}
                  </h3>
                  <p className="text-taupe text-sm leading-relaxed">
                    {card.desc}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Preview strip */}
          {cats.length > 0 && (
            <section className="max-w-6xl mx-auto px-6 pb-20">
              <div className="flex items-center justify-between mb-6">
                <h2
                  className="text-2xl font-bold text-warm-dark"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Fresh from the gallery
                </h2>
                <button
                  onClick={() => setActiveTab("gallery")}
                  className="text-terracotta font-medium text-sm hover:underline cursor-pointer"
                >
                  See all &rarr;
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {cats.slice(0, 6).map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCat(cat);
                    }}
                    className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-md transition-all"
                  >
                    <Image
                      src={cat.url}
                      alt="Cat"
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="(max-width: 640px) 33vw, 16vw"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === "history" && (
        <div className="max-w-4xl mx-auto px-6 py-16 animate-fade-up">
          <div className="text-center mb-14">
            <div className="text-5xl mb-4">📜</div>
            <h2
              className="text-4xl sm:text-5xl font-bold text-warm-dark mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              The History of Cats
            </h2>
            <p className="text-taupe text-lg max-w-lg mx-auto">
              From sacred temples to your sofa — 10,000 years of feline
              companionship.
            </p>
          </div>

          {/* Timeline */}
          <div className="relative">
            <div className="absolute left-6 sm:left-8 top-0 bottom-0 w-px bg-gradient-to-b from-terracotta/20 via-amber/30 to-sage/20" />
            <div className="space-y-10">
              {CAT_HISTORY.map((period, i) => (
                <div
                  key={period.era}
                  className="relative pl-16 sm:pl-20 animate-fade-up"
                  style={{ animationDelay: `${i * 0.12}s` }}
                >
                  <div className="absolute left-3.5 sm:left-5.5 top-1 w-5 h-5 rounded-full bg-warm-white border-2 border-terracotta shadow-sm" />
                  <div className="bg-warm-white rounded-2xl p-6 sm:p-8 shadow-sm border border-warm-dark/5 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3 mb-3">
                      <span className="text-2xl">{period.emoji}</span>
                      <div>
                        <span className="text-xs font-mono text-terracotta font-semibold tracking-wide uppercase">
                          {period.era}
                        </span>
                        <h3
                          className="text-xl font-bold text-warm-dark mt-1"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {period.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-taupe leading-relaxed">
                      {period.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fun Facts */}
          <div className="mt-20 bg-gradient-to-br from-amber/10 to-terracotta/5 rounded-3xl p-8 sm:p-10 border border-amber/15">
            <h3
              className="text-2xl font-bold text-warm-dark mb-8 text-center"
              style={{ fontFamily: "var(--font-display)" }}
            >
              🐾 Fun Facts
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {FUN_FACTS.map((fact, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 bg-warm-white/70 rounded-xl p-4"
                >
                  <span className="text-amber text-base font-bold flex-shrink-0 mt-0.5">
                    {"\u2022"}
                  </span>
                  <p className="text-taupe text-sm leading-relaxed">{fact}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GALLERY TAB */}
      {activeTab === "gallery" && (
        <div className="max-w-6xl mx-auto px-6 py-12 animate-fade-up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2
                className="text-4xl font-bold text-warm-dark mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Cat Gallery
              </h2>
              <p className="text-taupe">
                Click{" "}
                <span className="font-semibold text-terracotta">
                  &ldquo;Name This Cat&rdquo;
                </span>{" "}
                to let AI give each cat a unique name and personality.
              </p>
            </div>
            <button
              onClick={() => fetchCats()}
              disabled={loading}
              className="bg-terracotta hover:bg-terracotta-light text-white px-6 py-2.5 rounded-full font-semibold transition-all disabled:opacity-50 cursor-pointer shadow-sm hover:shadow-md flex-shrink-0"
            >
              {loading ? "Loading..." : "\u21BB Refresh"}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {cats.map((cat, i) => (
              <div
                key={cat.id}
                className="group bg-warm-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-warm-dark/5 transition-all hover:-translate-y-1 animate-fade-up"
                style={{ animationDelay: `${(i % 12) * 0.04}s` }}
              >
                <div
                  className="relative aspect-square cursor-pointer overflow-hidden"
                  onClick={() => setSelectedCat(cat)}
                >
                  <Image
                    src={cat.url}
                    alt={named[cat.id]?.name || "Cat"}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavourite(cat);
                    }}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors cursor-pointer shadow-sm"
                  >
                    <span
                      className={`text-lg ${isFavourite(cat.id) ? "text-rose" : "text-warm-gray"}`}
                    >
                      {isFavourite(cat.id) ? "\u2665" : "\u2661"}
                    </span>
                  </button>
                </div>

                <div className="p-4">
                  {named[cat.id] ? (
                    <div className="animate-fade-up">
                      <p
                        className="font-bold text-warm-dark"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {named[cat.id].name}
                      </p>
                      <p className="text-taupe text-sm mt-1 leading-relaxed">
                        {named[cat.id].personality}
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={() => nameCat(cat)}
                      disabled={naming[cat.id]}
                      className="w-full bg-terracotta/8 hover:bg-terracotta/15 text-terracotta text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors disabled:opacity-50 border border-terracotta/15 cursor-pointer"
                    >
                      {naming[cat.id] ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="w-3.5 h-3.5 border-2 border-terracotta/30 border-t-terracotta rounded-full spin-slow inline-block" />
                          AI is thinking...
                        </span>
                      ) : (
                        "\u2728 Name This Cat"
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {cats.length > 0 && (
            <div className="text-center mt-12">
              <button
                onClick={() => fetchCats(true)}
                disabled={loading}
                className="bg-warm-white hover:bg-cream-dark text-warm-dark px-10 py-3.5 rounded-full font-semibold border border-warm-dark/10 hover:border-warm-dark/20 transition-all disabled:opacity-50 cursor-pointer shadow-sm hover:shadow-md"
              >
                {loading ? "Loading more cats..." : "Load More Cats \u2193"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* FAVOURITES TAB */}
      {activeTab === "favourites" && (
        <div className="max-w-6xl mx-auto px-6 py-12 animate-fade-up">
          <div className="mb-10">
            <h2
              className="text-4xl font-bold text-warm-dark mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              My Favourites
            </h2>
            <p className="text-taupe">
              Your saved cats. Click the heart on any cat in the gallery to add
              it here.
            </p>
          </div>

          {favourites.length === 0 ? (
            <div className="text-center py-24 bg-warm-white rounded-3xl border border-warm-dark/5 shadow-sm">
              <div className="text-6xl mb-5">{"\uD83D\uDC94"}</div>
              <p
                className="text-warm-dark text-xl font-bold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                No favourites yet
              </p>
              <p className="text-taupe mb-8">
                Head to the Gallery and heart the cats you love.
              </p>
              <button
                onClick={() => setActiveTab("gallery")}
                className="bg-terracotta hover:bg-terracotta-light text-white px-8 py-3 rounded-full font-semibold transition-all cursor-pointer shadow-sm"
              >
                Browse Gallery
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {favourites.map((cat) => (
                <div
                  key={cat.id}
                  className="group bg-warm-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-warm-dark/5 transition-all hover:-translate-y-1"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={cat.url}
                      alt={cat.name || "Favourite cat"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      unoptimized
                    />
                    <button
                      onClick={() => toggleFavourite(cat)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors cursor-pointer shadow-sm"
                    >
                      <span className="text-lg text-rose">{"\u2665"}</span>
                    </button>
                  </div>
                  {(cat.name || cat.personality) && (
                    <div className="p-4">
                      <p
                        className="font-bold text-warm-dark"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {cat.name}
                      </p>
                      <p className="text-taupe text-sm mt-1">
                        {cat.personality}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {selectedCat && (
        <div
          className="fixed inset-0 z-50 bg-warm-dark/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedCat(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-warm-white rounded-3xl overflow-hidden shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedCat(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-warm-dark hover:bg-white transition-colors cursor-pointer text-xl shadow-sm"
            >
              {"\u00D7"}
            </button>
            <div className="relative aspect-[4/3]">
              <Image
                src={selectedCat.url}
                alt={named[selectedCat.id]?.name || "Cat"}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="p-8">
              {named[selectedCat.id] ? (
                <div>
                  <h3
                    className="text-3xl font-bold text-warm-dark mb-2"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {named[selectedCat.id].name}
                  </h3>
                  <p className="text-taupe text-lg">
                    {named[selectedCat.id].personality}
                  </p>
                </div>
              ) : (
                <button
                  onClick={() => nameCat(selectedCat)}
                  disabled={naming[selectedCat.id]}
                  className="bg-terracotta hover:bg-terracotta-light text-white px-6 py-3 rounded-full font-semibold transition-all disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {naming[selectedCat.id]
                    ? "AI is thinking..."
                    : "\u2728 Name This Cat"}
                </button>
              )}
              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => toggleFavourite(selectedCat)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
                    isFavourite(selectedCat.id)
                      ? "bg-rose-light border-rose/30 text-rose"
                      : "bg-cream-dark/50 border-warm-dark/10 text-taupe hover:text-warm-dark"
                  }`}
                >
                  {isFavourite(selectedCat.id)
                    ? "\u2665 Favourited"
                    : "\u2661 Add to Favourites"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
