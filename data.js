const destinations = [
  {
    id: "jaipur",
    name: "Jaipur",
    state: "Rajasthan",
    region: "North",
    style: "Heritage",
    budget: "Premium",
    budgetLabel: "INR 28,000 to 48,000",
    rating: 4.8,
    duration: "3 to 4 days",
    bestTime: "October to March",
    emoji: "JP",
    tone: "warm",
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Jaipur, Rajasthan, India",
    coordinates: { top: 44, left: 36 },
    shortDescription: "Pink facades, palace courtyards, craft bazaars, and slow rooftop evenings.",
    description: "Jaipur blends regal architecture with living craft traditions. From Amer Fort at sunrise to block-print studios and old-city sweet shops, the city moves between grandeur and warmth with ease.",
    highlights: [
      "Sunrise visit to Amer Fort and Jal Mahal viewpoints",
      "Johari Bazaar shopping for gemstones, textiles, and lacquer work",
      "Rajasthani dinner in a restored haveli courtyard"
    ],
    itinerary: [
      "Day 1: City Palace, Jantar Mantar, and old Jaipur food trail",
      "Day 2: Amer Fort, stepwell visit, artisan studio hopping",
      "Day 3: Museum morning, cafe crawl, sunset from Nahargarh"
    ],
    facts: {
      vibe: "Regal and colorful",
      gateway: "Jaipur International Airport",
      knownFor: "Palaces, crafts, bazaars",
      idealFor: "Culture-focused city breaks"
    },
    tips: [
      "Start heritage sites early to avoid both heat and crowds.",
      "Keep one evening open for bazaars and local snack stops.",
      "Reserve rooftop dining in advance during winter weekends."
    ]
  },
  {
    id: "goa",
    name: "Goa",
    state: "Goa",
    region: "West",
    style: "Beach",
    budget: "Mid-range",
    budgetLabel: "INR 18,000 to 36,000",
    rating: 4.7,
    duration: "4 to 5 days",
    bestTime: "November to February",
    emoji: "GO",
    tone: "cool",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Goa, India",
    coordinates: { top: 73, left: 29 },
    shortDescription: "Coastal drives, laid-back cafes, Portuguese quarters, and beach sunsets.",
    description: "Goa rewards travelers who move beyond the party stereotype. Heritage neighborhoods, river cruises, spice farms, seafood taverns, and quiet southern beaches give the state its real depth.",
    highlights: [
      "Latin Quarter walk through Fontainhas",
      "Beach-hopping from Morjim to Palolem",
      "Fresh seafood dinners and live music bars"
    ],
    itinerary: [
      "Day 1: Panaji heritage walk and riverfront evening",
      "Day 2: North Goa beaches and cafe circuit",
      "Day 3: Old Goa churches and spice plantation lunch"
    ],
    facts: {
      vibe: "Easygoing and tropical",
      gateway: "Dabolim and Mopa airports",
      knownFor: "Beaches, seafood, nightlife",
      idealFor: "Friends, couples, and short coastal escapes"
    },
    tips: [
      "Renting a scooter makes local movement much easier.",
      "Split time between North and South Goa for contrast.",
      "Carry light layers for breezy beach evenings."
    ]
  },
  {
    id: "hampi",
    name: "Hampi",
    state: "Karnataka",
    region: "South",
    style: "History",
    budget: "Budget",
    budgetLabel: "INR 10,000 to 22,000",
    rating: 4.9,
    duration: "2 to 3 days",
    bestTime: "October to February",
    emoji: "HM",
    tone: "warm",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Hampi, Karnataka, India",
    coordinates: { top: 66, left: 46 },
    shortDescription: "Temple ruins, giant boulders, coracle rides, and golden-hour landscapes.",
    description: "Hampi feels archaeological and otherworldly at once. Vast temple complexes, banana plantations, and surreal boulder fields make it one of India’s most visually unforgettable landscapes.",
    highlights: [
      "Virupaksha Temple and Hemakuta Hill at sunrise",
      "Cycle or scooter routes across the ruins",
      "Coracle ride on the Tungabhadra River"
    ],
    itinerary: [
      "Day 1: Sacred center and sunset point",
      "Day 2: Royal enclosure, lotus mahal, riverside cafes",
      "Day 3: Anegundi village and slower local exploration"
    ],
    facts: {
      vibe: "Ancient and dramatic",
      gateway: "Hubballi or Hospet connection",
      knownFor: "UNESCO ruins and boulder landscapes",
      idealFor: "History lovers and photographers"
    },
    tips: [
      "Carry water and sun protection because open-site walking is extensive.",
      "Scooters help cover the ruins much more comfortably.",
      "Plan sunrise and sunset around the hill viewpoints."
    ]
  },
  {
    id: "vellore",
    name: "Vellore",
    state: "Tamil Nadu",
    region: "South",
    style: "Culture",
    budget: "Budget",
    budgetLabel: "INR 8,000 to 18,000",
    rating: 4.2,
    duration: "1 to 2 days",
    bestTime: "November to February",
    emoji: "VL",
    tone: "green",
    image: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Vellore, Tamil Nadu, India",
    coordinates: { top: 77, left: 54 },
    shortDescription: "Historic fort walls, temple craft, and a relaxed gateway into inland Tamil culture.",
    description: "Vellore is often overlooked, which makes it perfect for slower travel. Its stone fort, regional cuisine, and nearby golden temple create a short but meaningful cultural stop.",
    highlights: [
      "Vellore Fort and Jalakandeswarar Temple",
      "Day trip to Sripuram Golden Temple",
      "Traditional Tamil meals and local sweets"
    ],
    itinerary: [
      "Day 1: Fort complex and old-town exploration",
      "Day 2: Temple visit and cafe stop before departure"
    ],
    facts: {
      vibe: "Quiet and grounded",
      gateway: "Chennai road and rail link",
      knownFor: "Fort heritage and temple visits",
      idealFor: "Short heritage detours"
    },
    tips: [
      "Use it as a calm stop between Chennai and Bengaluru corridors.",
      "Mornings are best for temple visits.",
      "Respect dress expectations at sacred sites."
    ]
  },
  {
    id: "udaipur",
    name: "Udaipur",
    state: "Rajasthan",
    region: "North",
    style: "Luxury",
    budget: "Premium",
    budgetLabel: "INR 32,000 to 60,000",
    rating: 4.9,
    duration: "3 to 4 days",
    bestTime: "October to March",
    emoji: "UD",
    tone: "cool",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Udaipur, Rajasthan, India",
    coordinates: { top: 52, left: 33 },
    shortDescription: "Lake reflections, palace hotels, old-city lanes, and romantic evening light.",
    description: "Udaipur combines lakefront serenity with royal architecture and intimate boutique hospitality. It is ideal for travelers who want atmosphere, design, and a slower pace.",
    highlights: [
      "Boat ride on Lake Pichola",
      "City Palace galleries and sunset terraces",
      "Boutique stays in restored havelis"
    ],
    itinerary: [
      "Day 1: Old-city orientation and lakeside dinner",
      "Day 2: Boat ride, palace, and shopping lanes",
      "Day 3: Monsoon Palace or countryside escape"
    ],
    facts: {
      vibe: "Romantic and polished",
      gateway: "Maharana Pratap Airport",
      knownFor: "Lake views and palace stays",
      idealFor: "Couples and slow luxury"
    },
    tips: [
      "Stay near the old city for the best atmosphere.",
      "Book sunset experiences ahead during peak season.",
      "The city is best explored at a slower pace."
    ]
  },
  {
    id: "orchha",
    name: "Orchha",
    state: "Madhya Pradesh",
    region: "Central",
    style: "Heritage",
    budget: "Budget",
    budgetLabel: "INR 9,000 to 20,000",
    rating: 4.6,
    duration: "2 days",
    bestTime: "October to March",
    emoji: "OR",
    tone: "warm",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Orchha, Madhya Pradesh, India",
    coordinates: { top: 52, left: 45 },
    shortDescription: "A quiet royal town with cenotaphs, palace murals, and serene riverfront views.",
    description: "Orchha feels intimate and atmospheric, making it a strong fit for travelers who prefer smaller heritage destinations over crowded urban circuits.",
    highlights: [
      "Jahangir Mahal and palace frescoes",
      "Betwa River cenotaphs at sunset",
      "Walkable old-town scale"
    ],
    itinerary: [
      "Day 1: Palace complex and market lanes",
      "Day 2: Riverside temples and photography walk"
    ],
    facts: {
      vibe: "Romantic and calm",
      gateway: "Jhansi rail connection",
      knownFor: "Bundela architecture",
      idealFor: "Weekend heritage escapes"
    },
    tips: [
      "Spend at least one full night to enjoy the quieter evenings.",
      "Walking is the best way to feel the town’s scale.",
      "Carry cash for smaller local stops."
    ]
  },
  {
    id: "ziro",
    name: "Ziro",
    state: "Arunachal Pradesh",
    region: "Northeast",
    style: "Nature",
    budget: "Mid-range",
    budgetLabel: "INR 16,000 to 30,000",
    rating: 4.8,
    duration: "3 to 5 days",
    bestTime: "September to November",
    emoji: "ZR",
    tone: "green",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Ziro, Arunachal Pradesh, India",
    coordinates: { top: 25, left: 79 },
    shortDescription: "Pine hills, Apatani villages, misty mornings, and valley calm.",
    description: "Ziro offers a softer kind of adventure, mixing local culture, green landscapes, and offbeat mountain calm without feeling overly commercial.",
    highlights: [
      "Village walks through Apatani settlements",
      "Pine forest drives and valley viewpoints",
      "Festival season atmosphere"
    ],
    itinerary: [
      "Day 1: Arrival and orientation",
      "Day 2: Village circuit and local meals",
      "Day 3: Forest drive and unplanned exploration"
    ],
    facts: {
      vibe: "Misty and soulful",
      gateway: "Itanagar route",
      knownFor: "Apatani culture and green landscapes",
      idealFor: "Offbeat travelers"
    },
    tips: [
      "Keep warm layers close by because weather shifts quickly.",
      "Connectivity may be limited in some areas.",
      "Travel permits may apply depending on your status."
    ]
  },
  {
    id: "munnar",
    name: "Munnar",
    state: "Kerala",
    region: "South",
    style: "Nature",
    budget: "Mid-range",
    budgetLabel: "INR 14,000 to 28,000",
    rating: 4.7,
    duration: "3 days",
    bestTime: "September to March",
    emoji: "MN",
    tone: "green",
    image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1600&q=80",
    searchQuery: "Munnar, Kerala, India",
    coordinates: { top: 87, left: 51 },
    shortDescription: "Tea gardens, mountain bends, cool air, and softly layered green hills.",
    description: "Munnar is built for slower scenic travel, with tea estates, winding drives, and viewpoints that make it one of the easiest hill escapes to love.",
    highlights: [
      "Tea estate viewpoints and plantation visits",
      "Waterfall stops and mountain roads",
      "Cool-weather stays with valley views"
    ],
    itinerary: [
      "Day 1: Arrival, tea museum, evening viewpoint",
      "Day 2: National park route and tea estates",
      "Day 3: Waterfall stop and relaxed departure"
    ],
    facts: {
      vibe: "Cool and restorative",
      gateway: "Kochi airport connection",
      knownFor: "Tea estates and mountain weather",
      idealFor: "Nature breaks and couples"
    },
    tips: [
      "Start day trips early to avoid weather and traffic delays.",
      "Bring layers even outside winter.",
      "Choose hillside stays for better sunrise views."
    ]
  }
];
