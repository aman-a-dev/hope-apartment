export const BRAND = {
  name: "Hope Apartments",
  description: "Live Today, Look Forward.We don't just build apartments; we create homes, build trust, and inspire better living.",
  owner: "Amanuel Tesfaye Hailemariam"
}

export const CONTACTS = {
  phoneNo: "0910279260",
  telegram: "https://t.me/amanueltesfayerealestate",
  facebook: "https://www.facebook.com/hopeapartments7",
  toktok: "http://tiktok.com/@amanueltesfayehopeempire",
  whatsapp: "https://wa.me/251910279260",
  location: "City Square mall 11th floor 1106 Office 24/7",
  mapLocation: "https://maps.app.goo.gl/vc45RrWLSnzwyetC8",
}


export interface PaymentPlan {
  totalPriceBirr: number;
  monthlyPaymentBirr: number;
  durationYears: number;
}

/** Residence = a home to live in. Commercial = a shop/retail space. */
export type ListingKind = "residence" | "commercial";

export interface ApartmentType {
  id: string;
  name: string;
  sizeSqm: number;
  pricePerSqm?: number;
  /** Defaults to "residence" for the four apartment types. */
  kind?: ListingKind;
  tagline?: string;
  description?: string;
  features?: string[];
  coverImage?: string;
  /** Photo filenames under /assets/imgs/ — used by the details dialog. */
  photos?: string[];
  paymentPlans: PaymentPlan[];
}

export interface HopeApartmentsData {
  apartmentTypes: ApartmentType[];
}

const MINI_PHOTOS = [
  "1BR - Bathroom.jpg",
  "1BR Bath 1.jpg",
  "1BR Bath 2.jpg",
  "1BR Bath 3.jpg",
  "1BR Bath 4 .jpg",
  "1BR Bath 5.jpg",
  "1BR Bedroom 1.jpg",
  "1BR Kichen 1.jpg",
  "1BR kichen 2.jpg",
];

const META_PHOTOS = [
  "Lobby1.jpg",
  "Lobby2.jpg",
  "Lobby3.jpg",
  "Lobby4.jpg",
  "Lobby5.jpg",
];

const MEDIUM_PHOTOS = [
  "Bed Room 1.jpg",
  "Bed Room 2.jpg",
  "Bed Room 3.jpg",
  "Bed Room 4.jpg",
  "Bed Room 5.jpg",
  "Bath Room 1.jpg",
  "Bath Room 2.jpg",
  "Bath Room 3.jpg",
  "Bath Room 4.jpg",
  "Bath Room 5.jpg",
  "Bedroom.jpeg",
];

const MEGA_PHOTOS = [
  "3BR - Living 1.jpeg",
  "3BR - Living 2.jpg",
  "3BR - living 3.jpg",
  "3BR - living 4.jpg",
  "3BR - Living 5.jpg",
  "3BR - Living 6.jpg",
  "3BR - Living 7.jpg",
  "3BR - Living 8.jpg",
  "3BR - living 9.jpg",
  "3BR - living 10.jpg",
  "3BR - living 11.jpg",
  "3BR - living 12.jpg",
  "3BR - living 13.jpg",
  "3BR - Master BR1.jpg",
  "3BR - Master BR2.jpg",
  "3BR - Master BR3.jpg",
  "3BR - Master BR4.jpg",
  "3BR - Master Closet 1.jpg",
  "3BR - Master Closet 2.jpg",
  "3BR - Master Closet 3.jpg",
  "3BR - Master Closet 4.jpg",
  "3BR - Bath 1.jpg",
  "3BR - Bath Room 1.jpg",
  "3BR - Closed Kichen1.jpg",
  "3BR - Closed Kichen2.jpg",
  "3BR - Closed Kichen3.jpeg",
  "3BR - Laundry 1.jpg",
  "3BR - Laundry 2.jpg",
  "3BR Maid 1.jpg",
];

/**
 * Commercial shop photos (public/assets/imgs/commercial-*.jpg).
 * NOTE: commercial-8.jpg is referenced in the request but is not yet in
 * the repo — only commercial-0.jpg … commercial-7.jpg exist in git.
 * Add commercial-8.jpg to public/assets/imgs/ and append it here.
 */
const COMMERCIAL_PHOTOS = [
  "commercial-0.jpg",
  "commercial-1.jpg",
  "commercial-2.jpg",
  "commercial-3.jpg",
  "commercial-4.jpg",
  "commercial-5.jpg",
  "commercial-6.jpg",
  "commercial-7.jpg",
];

/**
 * The one commercial listing. This is the former `commercialSpaceData`
 * merged into the main catalogue — same id ("commercial"), size and price
 * as before (13 m² × 115,000 ETB/m² = 1,495,000 ETB on a 12-month plan),
 * so it seeds to Apartment{code:"commercial"} + Plan{termMonths:12}
 * exactly like the residences.
 */
export const commercialApartment: ApartmentType = {
  id: "commercial",
  name: "Commercial Space",
  sizeSqm: 13,
  pricePerSqm: 115_000, // 13 × 115,000 = 1,495,000 birr
  kind: "commercial",
  tagline: "Shop spaces from 13 m² · 115,000 ETB per m²",
  description:
    "Commercial shop spaces at Hope Apartments, Addis Ababa — units from 13 m² up to 304 m², priced at 115,000 ETB per square metre. Shown here is the 13 m² entry unit: 1,495,000 ETB total on a 12-month payment plan.",
  features: [
    "Shop units from 13 m² up to 304 m²",
    "Priced at 115,000 ETB per m²",
    "13 m² entry unit — 1,495,000 ETB total",
    "12-month payment plan",
  ],
  coverImage: "/assets/cover/commercial.jpg",
  photos: COMMERCIAL_PHOTOS,
  paymentPlans: [
    { totalPriceBirr: 1_495_000, monthlyPaymentBirr: 124_584, durationYears: 1 },
  ],
};

export const hopeApartmentsData: HopeApartmentsData = {
  apartmentTypes: [
    {
      id: "mini",
      name: "Mini Apartments",
      sizeSqm: 30,
      kind: "residence",
      tagline: "Compact one-bedroom living",
      description:
        "A compact 30 m² one-bedroom residence at Hope Apartments, Addis Ababa — bedroom, bathroom and kitchen in a smart, easy-to-run layout.",
      features: ["1 bedroom", "Bathroom", "Kitchen", "30 m²"],
      coverImage: "/assets/cover/mini.jpg",
      photos: MINI_PHOTOS,
      paymentPlans: [
        { totalPriceBirr: 3_600_000, monthlyPaymentBirr: 10_000, durationYears: 30 },
        { totalPriceBirr: 3_060_000, monthlyPaymentBirr: 17_000, durationYears: 15 },
        { totalPriceBirr: 3_000_000, monthlyPaymentBirr: 25_000, durationYears: 10 },
        { totalPriceBirr: 2_700_000, monthlyPaymentBirr: 45_000, durationYears: 5 },
      ],
    },
    {
      id: "meta",
      name: "Meta Apartments",
      sizeSqm: 60,
      kind: "residence",
      tagline: "Smart 60 m² living",
      description:
        "A 60 m² residence at Hope Apartments, Addis Ababa with comfortable everyday living spaces and shared lobby areas.",
      features: ["60 m² living space", "Shared lobby", "Flexible payment terms"],
      coverImage: "/assets/cover/meta.jpg",
      photos: META_PHOTOS,
      paymentPlans: [
        { totalPriceBirr: 5_400_000, monthlyPaymentBirr: 15_000, durationYears: 30 },
        { totalPriceBirr: 4_500_000, monthlyPaymentBirr: 25_000, durationYears: 15 },
        { totalPriceBirr: 4_440_000, monthlyPaymentBirr: 37_000, durationYears: 10 },
        { totalPriceBirr: 4_200_000, monthlyPaymentBirr: 70_000, durationYears: 5 },
      ],
    },
    {
      id: "medium",
      name: "Medium Apartments",
      sizeSqm: 90,
      kind: "residence",
      tagline: "Spacious family living",
      description:
        "A spacious 90 m² family residence at Hope Apartments, Addis Ababa with multiple bedrooms and bathrooms.",
      features: ["Multiple bedrooms", "Multiple bathrooms", "90 m²"],
      coverImage: "/assets/cover/medium.jpg",
      photos: MEDIUM_PHOTOS,
      paymentPlans: [
        { totalPriceBirr: 7_200_000, monthlyPaymentBirr: 20_000, durationYears: 30 },
        { totalPriceBirr: 6_660_000, monthlyPaymentBirr: 37_000, durationYears: 15 },
        { totalPriceBirr: 6_600_000, monthlyPaymentBirr: 55_000, durationYears: 10 },
        { totalPriceBirr: 5_940_000, monthlyPaymentBirr: 99_000, durationYears: 5 },
      ],
    },
    {
      id: "mega",
      name: "Mega Apartments",
      sizeSqm: 120,
      kind: "residence",
      tagline: "Full family living, room to breathe",
      description:
        "The largest residence at Hope Apartments — 120 m² with generous living areas, a master suite with closet, closed kitchen, laundry and a maid's room.",
      features: [
        "3 bedrooms incl. master suite",
        "Master closet",
        "Closed kitchen & laundry",
        "Maid's room",
        "120 m²",
      ],
      coverImage: "/assets/cover/mega.jpg",
      photos: MEGA_PHOTOS,
      paymentPlans: [
        { totalPriceBirr: 9_000_000, monthlyPaymentBirr: 25_000, durationYears: 30 },
        { totalPriceBirr: 8_100_000, monthlyPaymentBirr: 45_000, durationYears: 15 },
        { totalPriceBirr: 8_040_000, monthlyPaymentBirr: 67_000, durationYears: 10 },
        { totalPriceBirr: 7_980_000, monthlyPaymentBirr: 133_000, durationYears: 5 },
      ],
    },
    commercialApartment,
  ],
};

/**
 * Backwards-compatible alias for the former standalone export.
 * This is now literally the same object as the "commercial" entry inside
 * `hopeApartmentsData.apartmentTypes` — there is no second copy to drift.
 */
export const commercialSpaceData: ApartmentType = commercialApartment;

/** Lookup helper (static catalogue only; DB rows are enriched from this). */
export function getApartmentTypeById(
  id: string,
): ApartmentType | undefined {
  return hopeApartmentsData.apartmentTypes.find((apt) => apt.id === id);
}

export const certificates = [
  {
    id: 1,
    title: "Certificate of Competency",
    image: "c-1.png",
    description:
      "Official Certificate of Competency awarded by the City Government of Addis Ababa, Education & Training Quality Control Authority, to Amanuel Tesfaye H/Mariam for demonstrating professional competencies in Real Property Valuation. The certification recognizes expertise in real estate marketing, property feasibility studies, property estimation and valuation, customer service, risk assessment, legal and ethical requirements, community engagement, and real estate project management.",
    issuer:
      "City Government of Addis Ababa - Education & Training Quality Control Authority",
    date: "March 3, 2026",
    category: "Professional Certification",
  },
  {
    id: 2,
    title: "Best Sales Supervisor of the Month",
    image: "c-2.png",
    description:
      "Certificate of Achievement presented by DOCNAH Real Estate to Amanuel Tesfaye in recognition of outstanding performance as Best Sales Supervisor of the Month for July 2026. The award acknowledges exceptional supervision, dedication, leadership, and valuable contributions to the company's success.",
    issuer: "DOCNAH Real Estate",
    date: "July 2026",
    category: "Professional Achievement",
  },
  /*{
    id: 3,
    title: "Best Sales Supervisor of the Month",
    image: "c-3.png",
    description:
      "Certificate of Achievement presented by DOCNAH Real Estate to Amanuel Tesfaye in recognition of outstanding performance as Best Sales Supervisor of the Month for July 2026. The award acknowledges exceptional supervision, dedication, leadership, and valuable contributions to the company's success.",
    issuer: "DOCNAH Real Estate",
    date: "July 2026",
    category: "Professional Achievement",
  },*/
  {
    id: 4,
    title: "Bachelor of Science in Medical Laboratory Sciences",
    image: "c-5.png",
    description:
      "Official graduation certificate awarded by the University of Gondar to Amanuel Tesfaye Hailemariam upon successful completion of a Bachelor of Science Degree in Medical Laboratory Sciences. The certificate recognizes his academic achievement with a Cumulative Grade Point Average (CGPA) of 3.06. The degree was officially awarded on October 16, 2019.",
    issuer: "University of Gondar",
    date: "October 16, 2019",
    category: "Academic Degree",
  },
  {
    id: 5,
    title: "Real Estate Sales and Leasing Certificate",
    image: "c-4.png",
    description:
      "Certificate of Completion awarded by Abukelemsis Real Estate Training Center, under the Addis Ababa Administration TVET Office, to Amanuel Tesfaye H/Mariam for successfully completing a 90-hour non-formal TVET training program in Real Estate Sales and Leasing. The training covered sales and customer service, sales performance coordination, 3S, real estate marketing, real estate principles and ethics, digital marketing, and agency contracts and related practices.",
    issuer: "Abukelemsis Real Estate Training Center",
    date: "May 30, 2017",
    category: "Professional Certification",
  },
] as const;
