// Static site data for IT Memorial Hospital
import {
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Stethoscope,
  Activity,
  Ear,
  Eye,
  Pill,
  Scissors,
  Microscope,
  Syringe,
  Wind,
  Droplets,
  Smile,
  Users,
  Hospital,
  Ambulance,
  ShieldPlus,
  FlaskConical,
} from "lucide-react";

export const HOSPITAL = {
  name: "IT Memorial Hospital",
  hindi: "आईटी मेमोरियल हॉस्पिटल",
  tagline: "Advanced Healthcare for Every Family",
  phone: "+91 93345 00482",
  phoneTel: "+919334500482",
  whatsapp: "919334500482",
  address:
    "Bhikhanpur, NH-57, Near S.K.M.C.H Medical College, Muzaffarpur, Bihar – 842004",
  email: "care@itmemorialhospital.in",
  emergency: "24x7 Emergency",
};

export const NAV = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Departments", href: "#departments" },
  { label: "Doctors", href: "#doctors" },
  { label: "Facilities", href: "#facilities" },
  { label: "Packages", href: "#packages" },
  { label: "Gallery", href: "#gallery" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
];

export const STATS = [
  { label: "Patients Treated", value: 125000, suffix: "+" },
  { label: "Qualified Doctors", value: 65, suffix: "+" },
  { label: "Departments", value: 20, suffix: "+" },
  { label: "Hospital Beds", value: 180, suffix: "" },
  { label: "Years of Service", value: 12, suffix: "+" },
  { label: "Successful Surgeries", value: 24500, suffix: "+" },
];

export const DEPARTMENTS = [
  { name: "Emergency Medicine", icon: Ambulance, desc: "24x7 trauma, triage and critical response." },
  { name: "General Medicine", icon: Stethoscope, desc: "OPD, chronic care, preventive checks." },
  { name: "General Surgery", icon: Scissors, desc: "Advanced laparoscopic & minimally invasive." },
  { name: "Orthopedics", icon: Bone, desc: "Joint replacement, spine and trauma care." },
  { name: "Cardiology", icon: HeartPulse, desc: "Interventional cardiology & heart wellness." },
  { name: "Neurology", icon: Brain, desc: "Stroke unit, epilepsy & movement disorders." },
  { name: "Neurosurgery", icon: Activity, desc: "Complex brain & spinal cord procedures." },
  { name: "Pediatrics", icon: Baby, desc: "Newborn, child & adolescent specialty care." },
  { name: "Gynecology", icon: Users, desc: "Women's health, laparoscopy & fertility." },
  { name: "Obstetrics", icon: Baby, desc: "Painless delivery & high-risk pregnancy." },
  { name: "ENT", icon: Ear, desc: "Ear, nose, throat & endoscopic sinus surgery." },
  { name: "Urology", icon: Droplets, desc: "Stone clinic, endo-urology & andrology." },
  { name: "Nephrology", icon: FlaskConical, desc: "Dialysis unit & kidney transplant support." },
  { name: "Pulmonology", icon: Wind, desc: "Asthma, COPD, sleep and TB clinic." },
  { name: "Gastroenterology", icon: Pill, desc: "Endoscopy, colonoscopy & liver care." },
  { name: "Radiology", icon: Eye, desc: "MRI, CT, digital X-Ray, ultrasound." },
  { name: "Critical Care", icon: ShieldPlus, desc: "Level-3 ICU with 24x7 intensivists." },
  { name: "Pathology", icon: Microscope, desc: "NABL-standard diagnostic laboratory." },
  { name: "Dental Care", icon: Smile, desc: "Cosmetic dentistry, RCT & implants." },
  { name: "Physiotherapy", icon: Syringe, desc: "Post-op & sports rehabilitation." },
];

export const DOCTORS = [
  {
    name: "Dr. Rajeev Sharma",
    specialty: "Senior Cardiologist",
    qualification: "MD, DM (Cardiology), FSCAI",
    experience: "22+ years",
    languages: ["English", "Hindi", "Bhojpuri"],
    availability: "Mon–Sat • 10 AM – 4 PM",
    image: "https://images.pexels.com/photos/19438563/pexels-photo-19438563.jpeg",
  },
  {
    name: "Dr. Neha Verma",
    specialty: "Consultant Neurologist",
    qualification: "MD, DM (Neurology)",
    experience: "16+ years",
    languages: ["English", "Hindi"],
    availability: "Mon–Fri • 11 AM – 5 PM",
    image: "https://images.pexels.com/photos/5888168/pexels-photo-5888168.jpeg",
  },
  {
    name: "Dr. Amit Kumar",
    specialty: "Orthopedic & Joint Replacement",
    qualification: "MS (Ortho), Fellowship Arthroplasty",
    experience: "18+ years",
    languages: ["English", "Hindi"],
    availability: "Mon–Sat • 9 AM – 2 PM",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&q=80",
  },
  {
    name: "Dr. Priya Singh",
    specialty: "Gynecologist & Obstetrician",
    qualification: "MS (OBG), Fellowship in Laparoscopy",
    experience: "14+ years",
    languages: ["English", "Hindi"],
    availability: "Tue–Sun • 10 AM – 6 PM",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=800&q=80",
  },
  {
    name: "Dr. Sandeep Jha",
    specialty: "Pediatrician & Neonatologist",
    qualification: "MD (Pediatrics), Fellowship Neonatology",
    experience: "12+ years",
    languages: ["English", "Hindi", "Maithili"],
    availability: "Mon–Sat • 9 AM – 1 PM",
    image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=800&q=80",
  },
  {
    name: "Dr. Ananya Roy",
    specialty: "General Surgeon",
    qualification: "MS (Gen. Surgery), FIAGES",
    experience: "10+ years",
    languages: ["English", "Hindi", "Bengali"],
    availability: "Mon–Fri • 2 PM – 7 PM",
    image: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=800&q=80",
  },
];

export const FACILITIES = [
  { name: "Modular Operation Theatre", image: "https://images.unsplash.com/photo-1734094546615-045bf5f7ea0e" },
  { name: "Level-3 ICU", image: "https://images.unsplash.com/photo-1778151270757-f3793f65e2de" },
  { name: "Advanced MRI Scanner", image: "https://images.unsplash.com/photo-1666214280352-db292c05fd80" },
  { name: "24x7 Emergency Ward", image: "https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg" },
  { name: "NICU & PICU", image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=1200&q=80" },
  { name: "Cardiac Cath Lab", image: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&q=80" },
  { name: "NABL Pathology Lab", image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&q=80" },
  { name: "24x7 Pharmacy", image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1200&q=80" },
];

export const PACKAGES = [
  {
    name: "Executive Health Checkup",
    price: 3499,
    tests: 62,
    highlights: ["Full body screening", "Cardiac & lipid panel", "Consult with physician"],
  },
  {
    name: "Women's Wellness",
    price: 2499,
    tests: 48,
    highlights: ["PAP smear", "Thyroid & hormone panel", "Gynae consultation"],
  },
  {
    name: "Senior Citizen 60+",
    price: 3999,
    tests: 70,
    highlights: ["Cardiac & kidney profile", "ECG + Echo", "Physician consult"],
  },
  {
    name: "Diabetes Care",
    price: 1899,
    tests: 34,
    highlights: ["HbA1c, fasting & PP", "Kidney & eye screening", "Diet counselling"],
  },
  {
    name: "Heart Checkup",
    price: 2999,
    tests: 40,
    highlights: ["ECG, Echo, TMT", "Lipid profile", "Cardiologist consult"],
  },
  {
    name: "Child Care 0–12",
    price: 1499,
    tests: 26,
    highlights: ["Growth assessment", "Immunization review", "Pediatric consult"],
  },
];

export const JOURNEY = [
  { step: "Book", desc: "Schedule an appointment online, by call or WhatsApp." },
  { step: "Consult", desc: "Meet a super-specialist doctor for evaluation." },
  { step: "Diagnose", desc: "Advanced imaging & lab tests, on-site, same day." },
  { step: "Treat", desc: "Personalised treatment plan with expert care team." },
  { step: "Recover", desc: "Post-op care, physiotherapy and nutrition support." },
  { step: "Follow-up", desc: "Digital reports and scheduled follow-up visits." },
];

export const TESTIMONIALS = [
  {
    name: "Sonal Mishra",
    role: "Patient, Cardiology",
    rating: 5,
    text:
      "The cardiology team saved my father's life. The ICU staff was incredibly compassionate and the doctors explained every step. Grateful beyond words.",
  },
  {
    name: "Ramesh Yadav",
    role: "Patient's Family",
    rating: 5,
    text:
      "24x7 emergency response was truly world-class. From ambulance to admission everything was smooth. Highly recommended in Muzaffarpur.",
  },
  {
    name: "Anjali Kumari",
    role: "New Mother",
    rating: 5,
    text:
      "Painless delivery went beautifully. Dr. Priya and the OBG nurses made me feel safe throughout. The rooms are clean and modern.",
  },
  {
    name: "Vikas Raj",
    role: "Orthopedic Surgery",
    rating: 5,
    text:
      "After my knee replacement I was walking within 3 days. The physiotherapy team is excellent. Very affordable compared to metro hospitals.",
  },
  {
    name: "Farhan Ansari",
    role: "OPD Patient",
    rating: 4,
    text:
      "Consultations are always on-time. Digital reports are instant on WhatsApp. Great experience overall.",
  },
];

export const AWARDS = [
  { title: "Best Emerging Multi-Speciality Hospital", org: "Bihar Health Excellence 2024" },
  { title: "Patient Safety Award", org: "Indian Medical Association" },
  { title: "NABL Accredited Laboratory", org: "NABL India" },
  { title: "5-Star Google Rating", org: "12,000+ verified reviews" },
];

export const GALLERY = [
  "https://images.pexels.com/photos/668300/pexels-photo-668300.jpeg",
  "https://images.unsplash.com/photo-1778151270757-f3793f65e2de",
  "https://images.unsplash.com/photo-1734094546615-045bf5f7ea0e",
  "https://images.unsplash.com/photo-1666214280352-db292c05fd80",
  "https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg",
  "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&q=80",
  "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=1200&q=80",
  "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&q=80",
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1200&q=80",
];

export const INSURANCE = [
  "Ayushman Bharat",
  "CGHS",
  "ECHS",
  "Star Health",
  "HDFC ERGO",
  "ICICI Lombard",
  "Bajaj Allianz",
  "Niva Bupa",
  "Care Health",
  "Aditya Birla Health",
  "TATA AIG",
  "New India Assurance",
];

export const BLOG = [
  {
    title: "10 Warning Signs of a Heart Attack You Should Never Ignore",
    excerpt:
      "Recognising early symptoms can save a life. Here's what our senior cardiologists want you to know about chest pain, jaw pressure and more.",
    tag: "Cardiology",
    date: "12 Feb 2026",
    image: "https://images.unsplash.com/photo-1559757175-08d5a91a2c5c?w=1200&q=80",
  },
  {
    title: "Monsoon Health: Preventing Dengue, Typhoid and Viral Fevers in Bihar",
    excerpt:
      "As Muzaffarpur enters the humid season, follow these evidence-based tips from our infectious disease team to keep your family safe.",
    tag: "Public Health",
    date: "05 Feb 2026",
    image: "https://images.unsplash.com/photo-1584515933487-779824d29309?w=1200&q=80",
  },
  {
    title: "When to See a Neurologist: Migraine vs Regular Headache",
    excerpt:
      "Not every headache needs a scan, but some patterns absolutely do. A quick guide from our Head of Neurology.",
    tag: "Neurology",
    date: "28 Jan 2026",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80",
  },
];

export const FAQS = [
  {
    q: "Do you provide 24x7 emergency and ambulance services?",
    a: "Yes. Our Emergency Ward operates 24x7 with dedicated ICU beds, trauma bays and ALS/BLS ambulances. Call +91 93345 00482 anytime.",
  },
  {
    q: "How can I book an appointment?",
    a: "Use the 'Book Appointment' button on this website, WhatsApp our helpdesk, or walk in during OPD hours (9 AM – 8 PM).",
  },
  {
    q: "Do you accept cashless insurance?",
    a: "We are empanelled with Ayushman Bharat, CGHS, ECHS and 40+ private insurers for cashless treatment.",
  },
  {
    q: "Are digital reports available?",
    a: "Yes. Laboratory and radiology reports are shared on WhatsApp and email, usually the same day.",
  },
  {
    q: "Do you offer health checkup packages?",
    a: "Yes. Choose from Executive, Women's Wellness, Senior Citizen, Diabetes, Heart and Child Care packages under 'Packages'.",
  },
  {
    q: "Where exactly is the hospital located?",
    a: "Bhikhanpur, NH-57, near S.K.M.C.H Medical College, Muzaffarpur, Bihar – 842004. Free parking is available on-site.",
  },
  {
    q: "Do you have super-specialist doctors visiting from metros?",
    a: "Yes. Visiting consultants from AIIMS, PGI and top corporate hospitals attend clinics on scheduled days each month.",
  },
  {
    q: "Is IT Memorial an NABL-accredited hospital?",
    a: "Our pathology laboratory is NABL accredited, and hospital-wide NABH accreditation is in progress.",
  },
];

export const FEATURES = [
  { title: "Super-Specialist Doctors", icon: Stethoscope, desc: "50+ MD/DM specialists across 20+ departments." },
  { title: "Modern ICU & NICU", icon: ShieldPlus, desc: "Level-3 ICU with 24x7 intensivists on floor." },
  { title: "24x7 Emergency", icon: Ambulance, desc: "Rapid triage, trauma & cardiac emergencies." },
  { title: "Advanced Diagnostics", icon: Microscope, desc: "MRI, CT, digital X-Ray, NABL labs on-site." },
  { title: "Affordable Care", icon: Hospital, desc: "Transparent pricing. Cashless insurance." },
  { title: "Digital Reports", icon: Activity, desc: "Reports on WhatsApp & email, same day." },
];
