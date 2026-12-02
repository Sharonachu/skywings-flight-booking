import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  Calendar,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';

const DESTINATIONS = [
  {
    id: 'goa',
    city: 'Goa',
    country: 'India',
    flag: '🇮🇳',
    airportCode: 'GOI',
    category: 'beach',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    tag: 'Sun, Sand & Spice',
    basePrice: 55, // in USD base -> converts to ~₹4,600
    duration: '2h 15m',
    bestTime: 'Nov - Feb',
    mustVisit: ['Baga & Palolem Beaches', 'Dudhsagar Waterfalls', 'Basilica of Bom Jesus', 'Fort Aguada'],
    funFact: 'Goa has India’s only two-wheeler taxi service known as "Pilots", and its Dudhsagar Falls is a 4-tiered 310m spectacle where trains pass directly through misty spray!'
  },
    {
      id: 'kashmir',
      city: 'Srinagar (Kashmir)',
      country: 'India',
      flag: '🇮🇳',
      airportCode: 'SXR',
      category: 'nature',
      image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80',
      tag: 'Paradise on Earth',
      basePrice: 65, // ~₹5,500
      duration: '1h 30m',
      bestTime: 'Apr - Oct & Dec - Feb (Snow)',
      mustVisit: ['Dal Lake Shikara Rides', 'Gulmarg Gondola', 'Mughal Gardens', 'Pahalgam Betaab Valley'],
      funFact: 'Dal Lake hosts India’s only floating post office and floating vegetable market where transactions have taken place from boats for over 500 years!'
    },
    {
      id: 'dubai',
      city: 'Dubai',
      country: 'United Arab Emirates',
      flag: '🇦🇪',
      airportCode: 'DXB',
      category: 'luxury',
      image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
      tag: 'City of Gold & Wonder',
      basePrice: 220, // ~₹18,500
      duration: '3h 45m',
      bestTime: 'Nov - Mar',
      mustVisit: ['Burj Khalifa Observation Deck', 'Dubai Mall & Fountain Show', 'Museum of the Future', 'Desert Safari'],
      funFact: 'The Burj Khalifa is so tall that residents on the 150th floor and higher can watch the sunset from the bottom, take the high-speed lift, and watch it set a second time!'
    },
    {
      id: 'bali',
      city: 'Bali',
      country: 'Indonesia',
      flag: '🇮🇩',
      airportCode: 'DPS',
      category: 'beach',
      image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
      tag: 'Island of the Gods',
      basePrice: 260, // ~₹22,000
      duration: '6h 30m',
      bestTime: 'Apr - Oct',
      mustVisit: ['Uluwatu Sea Temple', 'Tegallalang Rice Terraces', 'Seminyak Beach Sunsets', 'Mount Batur Sunrise'],
      funFact: 'Bali celebrates "Nyepi" (Day of Silence) once a year where the entire island shuts down — no flights, no cars, and no lights, creating a star-gazer’s dream Milky Way view!'
    },
    {
      id: 'paris',
      city: 'Paris',
      country: 'France',
      flag: '🇫🇷',
      airportCode: 'CDG',
      category: 'historic',
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
      tag: 'City of Lights & Love',
      basePrice: 420, // ~₹35,000
      duration: '9h 10m',
      bestTime: 'Jun - Sep & Dec',
      mustVisit: ['Eiffel Tower Summit', 'The Louvre Museum', 'Arc de Triomphe', 'Seine River Cruise'],
      funFact: 'The Eiffel Tower grows up to 15 cm taller in summer due to thermal expansion of its 7,300 tonnes of wrought iron puddling!'
    },
    {
      id: 'tokyo',
      city: 'Tokyo',
      country: 'Japan',
      flag: '🇯🇵',
      airportCode: 'HND',
      category: 'nature',
      image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
      tag: 'Futuristic Tradition',
      basePrice: 440, // ~₹37,000
      duration: '8h 20m',
      bestTime: 'Mar - May (Cherry Blossom) & Oct - Nov',
      mustVisit: ['Shibuya Crossing', 'Sensō-ji Temple', 'Mount Fuji Day Trip', 'Shinjuku Gyoen National Garden'],
      funFact: 'Tokyo is home to over 160,000 eateries — boasting more Michelin stars than Paris and New York combined, alongside the world’s busiest pedestrian crossing!'
    },
    {
      id: 'rome',
      city: 'Rome',
      country: 'Italy',
      flag: '🇮🇹',
      airportCode: 'FCO',
      category: 'historic',
      image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
      tag: 'The Eternal City',
      basePrice: 380, // ~₹32,000
      duration: '8h 45m',
      bestTime: 'Apr - Jun & Sep - Oct',
      mustVisit: ['The Colosseum', 'Vatican City & St. Peter’s', 'Trevi Fountain', 'Pantheon'],
      funFact: 'Over ₹14 Crores (€1.5 million) in coins are tossed into the Trevi Fountain each year by visitors hoping to return to Rome — all donated to local charities!'
    },
    {
      id: 'singapore',
      city: 'Singapore',
      country: 'Singapore',
      flag: '🇸🇬',
      airportCode: 'SIN',
      category: 'luxury',
      image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
      tag: 'The Garden City',
      basePrice: 190, // ~₹16,000
      duration: '4h 45m',
      bestTime: 'Nov - Apr',
      mustVisit: ['Marina Bay Sands SkyPark', 'Gardens by the Bay', 'Sentosa Island', 'Changi Jewel Rain Vortex'],
      funFact: 'Changi Airport features the world’s tallest indoor waterfall (The Rain Vortex), dropping 40 meters through a seven-story indoor forest of 2,000 trees!'
    },
    {
      id: 'maldives',
      city: 'Male (Maldives)',
      country: 'Maldives',
      flag: '🇲🇻',
      airportCode: 'MLE',
      category: 'beach',
      image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80',
      tag: 'Tropical Overwater Bliss',
      basePrice: 210, // ~₹17,700
      duration: '3h 15m',
      bestTime: 'Dec - Apr',
      mustVisit: ['Overwater Bungalow Resorts', 'Bioluminescent Beach at Vaadhoo', 'Banana Reef Diving', 'Whale Shark Safari'],
      funFact: 'The Maldives is the world’s lowest-lying nation, comprising 1,192 coral islands grouped into 26 natural atolls surrounded by glowing turquoise lagoons!'
    },
    {
      id: 'london',
      city: 'London',
      country: 'United Kingdom',
      flag: '🇬🇧',
      airportCode: 'LHR',
      category: 'historic',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
      tag: 'Royalty & Heritage',
      basePrice: 450, // ~₹38,000
      duration: '9h 30m',
      bestTime: 'May - Sep',
      mustVisit: ['Tower Bridge & Tower of London', 'The British Museum', 'Buckingham Palace', 'London Eye'],
      funFact: 'Big Ben is officially the name of the massive 13.7-tonne bell inside the clock tower, not the tower itself (which is called the Elizabeth Tower)!'
    },
    {
      id: 'switzerland',
      city: 'Zurich & Swiss Alps',
      country: 'Switzerland',
      flag: '🇨🇭',
      airportCode: 'ZRH',
      category: 'nature',
      image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80',
      tag: 'Majestic Alpine Peaks',
      basePrice: 490, // ~₹41,200
      duration: '8h 45m',
      bestTime: 'Jun - Sep & Dec - Mar',
      mustVisit: ['Jungfraujoch (Top of Europe)', 'Matterhorn Zermatt', 'Lake Geneva & Chillon Castle', 'Interlaken Scenic Glaciers'],
      funFact: 'Jungfraujoch railway station sits at an astonishing 3,454m (11,332 ft) above sea level, making it the highest railway station in Europe surrounded by eternal ice!'
    },
    {
      id: 'jaipur',
      city: 'Jaipur (Pink City)',
      country: 'India',
      flag: '🇮🇳',
      airportCode: 'JAI',
      category: 'historic',
      image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
      tag: 'Palaces, Forts & Royalty',
      basePrice: 48, // ~₹4,050
      duration: '1h 05m',
      bestTime: 'Oct - Mar',
      mustVisit: ['Hawa Mahal (Palace of Winds)', 'Amber Fort & Maota Lake', 'City Palace & Jantar Mantar', 'Nahargarh Fort Sunsets'],
      funFact: 'In 1876, Maharaja Ram Singh painted the entire walled city terracotta pink to welcome the Prince of Wales, a royal decree preserved by municipal law to this day!'
    }
];

export default function DestinationsExplore() {
  const { searchParams, setSearchParams, executeSearch, formatPrice } = useBooking();
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = activeCategory === 'all'
    ? DESTINATIONS
    : DESTINATIONS.filter((d) => d.category === activeCategory);

  const handleBookDestination = (d) => {
    const updated = {
      ...searchParams,
      to: d.airportCode,
      toCity: d.city,
      toName: `${d.city} Airport`
    };
    setSearchParams(updated);
    executeSearch(updated);

    // Scroll to top flight search results
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  return (
    <section className="pt-6 pb-12 mt-2 border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
      {/* Header (Explore Destinations) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4" />
            <span>Curated Global Destination Guide</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Popular Tourist Destinations & Flight Fares
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Explore world-renowned destinations, iconic sights, intriguing travel facts, and real-time starting flight prices in Indian Rupees.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'all', label: 'All Places' },
            { id: 'beach', label: '🏖️ Beaches' },
            { id: 'nature', label: '🏔️ Nature & Serenity' },
            { id: 'historic', label: '🏛️ Historic Wonders' },
            { id: 'luxury', label: '🏙️ Modern & Luxury' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                activeCategory === cat.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            {/* Image Header with Badge */}
            <div className="relative h-56 overflow-hidden bg-slate-900">
              <img
                src={d.image}
                alt={d.city}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30"></div>

              {/* Top Tags */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <span className="text-xs font-bold text-white bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                  {d.flag} {d.country}
                </span>
                <span className="text-xs font-extrabold text-white bg-blue-600 px-3 py-1 rounded-full shadow-md">
                  {d.airportCode}
                </span>
              </div>

              {/* Bottom Image Overlay */}
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider block">
                    {d.tag}
                  </span>
                  <h3 className="text-xl font-extrabold leading-tight">{d.city}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-300 block">Starting from</span>
                  <span className="text-lg font-extrabold text-amber-400">
                    {formatPrice(d.basePrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Destination Content & Facts */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                {/* Duration & Season Badges */}
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>~{d.duration} flight</span>
                  </div>
                  <div className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Best: {d.bestTime}</span>
                  </div>
                </div>

                {/* Popular Sites to Visit */}
                <div className="mb-4">
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 block tracking-wider mb-2">
                    Must-Visit Iconic Sites
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {d.mustVisit.map((site, sIdx) => (
                      <span
                        key={sIdx}
                        className="text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg border border-slate-200/60 dark:border-slate-700"
                      >
                        {site}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Did You Know? / Travel Fact Box */}
                <div className="p-3 bg-amber-50/80 dark:bg-amber-950/40 rounded-2xl border border-amber-200/70 dark:border-amber-800/60 text-xs text-amber-950 dark:text-amber-200 mb-4">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Travel Fact</span>
                  </div>
                  <p className="leading-relaxed text-[11px] text-amber-900/90 dark:text-amber-200/90 font-medium">
                    {d.funFact}
                  </p>
                </div>
              </div>

              {/* Action Button: Book Flight */}
              <button
                onClick={() => handleBookDestination(d)}
                className="w-full mt-2 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white font-extrabold text-xs transition-all flex items-center justify-center gap-2 group-hover:shadow-md"
              >
                <span>Find Flights to {d.city.split(' ')[0]}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
