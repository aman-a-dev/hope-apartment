export const BRAND = {
  name: "Hope Apartments",
  description: "Live Today, Look Forward.We don't just build apartments; we create homes, build trust, and inspire better living.",
  owner: "Amanuel Tesfaye"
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

export interface ApartmentType {
  id: string;
  name: string;
  sizeSqm: number;
  paymentPlans: PaymentPlan[];
}

export interface HopeApartmentsData {
  apartmentTypes: ApartmentType[];
}

export const hopeApartmentsData: HopeApartmentsData = {
  apartmentTypes: [
    {
      id: "mini",
      name: "Mini Apartments",
      sizeSqm: 30,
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
      paymentPlans: [
        { totalPriceBirr: 9_000_000, monthlyPaymentBirr: 25_000, durationYears: 30 },
        { totalPriceBirr: 8_100_000, monthlyPaymentBirr: 45_000, durationYears: 15 },
        { totalPriceBirr: 8_040_000, monthlyPaymentBirr: 67_000, durationYears: 10 },
        { totalPriceBirr: 7_980_000, monthlyPaymentBirr: 133_000, durationYears: 5 },
      ],
    },
  ],
};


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
  {
    id: 3,
    title: "Best Sales Supervisor of the Month",
    image: "c-3.png",
    description:
      "Certificate of Achievement presented by DOCNAH Real Estate to Amanuel Tesfaye in recognition of outstanding performance as Best Sales Supervisor of the Month for July 2026. The award acknowledges exceptional supervision, dedication, leadership, and valuable contributions to the company's success.",
    issuer: "DOCNAH Real Estate",
    date: "July 2026",
    category: "Professional Achievement",
  },
] as const;