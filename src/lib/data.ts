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

export interface ApartmentType {
  id: string;
  name: string;
  sizeSqm: number;
  pricePerSqm?: number;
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
    {
      id: "commercial",
      name: "Commercial Shops 13-304 Starting from 115,000/ sq. meters",
      sizeSqm: 13,
      pricePerSqm: 115_000, // 13 × 115,000 = 1,495,000 birr
      paymentPlans: [
        { totalPriceBirr: 1_495_000, monthlyPaymentBirr: 124_584, durationYears: 1 },
      ],
    }
  ],
};
export interface CommercialSpaceData {
  id: string;
  name: string;
  sizeSqm: number;
  pricePerSqm: number;
  paymentPlans: PaymentPlan[];
}

export const commercialSpaceData: CommercialSpaceData = {
  id: "commercial",
  name: "Commercial Space",
  sizeSqm: 13,
  pricePerSqm: 115_000, // 13 × 115,000 = 1,495,000 birr
  paymentPlans: [
    { totalPriceBirr: 1_495_000, monthlyPaymentBirr: 124_584, durationYears: 1 },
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