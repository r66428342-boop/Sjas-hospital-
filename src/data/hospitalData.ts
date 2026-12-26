export type SpecialityCategory =
  | 'All'
  | 'Cardiac & Neuro'
  | 'Surgical Care'
  | 'Internal & Organ Care'
  | 'Women & Child'
  | 'Cancer & Blood Care'
  | 'Support & Emergency';

export interface SpecialityItem {
  id: string;
  name: string;
  category: Exclude<SpecialityCategory, 'All'>;
  shortDescription: string;
  overview: string;
  iconKey:
    | 'heart'
    | 'brain'
    | 'bone'
    | 'baby'
    | 'users'
    | 'stethoscope'
    | 'activity'
    | 'shield'
    | 'droplets'
    | 'scissors'
    | 'ribbon'
    | 'wind'
    | 'testTube'
    | 'heartPulse'
    | 'accessibility'
    | 'sparkles';
  services: string[];
  featured: boolean;
  verificationNote: string;
}

export interface DoctorRecord {
  id: string;
  name: string;
  photoUrl: string | null;
  qualification: string;
  specialityId: string | null;
  specialityName: string;
  experience: string;
  verificationStatus: 'Profile Pending Hospital Verification' | 'Verified';
  availabilityStatus: string;
  overview: string;
  consultationDays: string;
}

export interface FacilityItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image?: string;
  isPlaceholder?: boolean;
  captionNote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HOSPITAL_INFO = {
  name: 'SJAS Super Specialty Hospital',
  shortName: 'SJAS',
  city: 'Dhanbad, Jharkhand',
  addressLines: [
    'SJAS Super Specialty Hospital,',
    'Sri Ram Vihar, Bhuli Bye Pass Road,',
    'Pandarpala, Dhanbad,',
    'Jharkhand - 828130.',
  ],
  fullAddress:
    'SJAS Super Specialty Hospital, Sri Ram Vihar, Bhuli Bye Pass Road, Pandarpala, Dhanbad, Jharkhand - 828130.',
  phoneDisplay: '+91 84050 00610',
  phoneHref: 'tel:+918405000610',
  tollFreeDisplay: '1800-203-1212',
  tollFreeHref: 'tel:18002031212',
  enquiryPhoneDisplay: '0326-3506704',
  enquiryPhoneHref: 'tel:03263506704',
  email: 'info@sjashospitals.com',
  emailHref: 'mailto:info@sjashospitals.com',
  emergencyLabel: '24×7 Emergency Services (Verify direct desk extension)',
  opdHoursLabel: 'OPD Hours: Confirm active specialist schedule with reception',
  mapsSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=SJAS+Super+Specialty+Hospital+Bhuli+Bye+Pass+Road+Pandarpala+Dhanbad+Jharkhand+828130',
  officialWebsiteUrl: 'https://sjashospitals.com',
  projectGalleryUrl: 'https://trlshealthcare.com/project-sjas-super-speciality-hospital.php',
  trustName: 'Ganesh and Gita Charitable and Educational Trust (GGCET)',
  verificationDisclaimer:
    'Publicly listed address, contact, speciality, and candidate doctor details are included for initial website preparation. Verify all records with SJAS Super Specialty Hospital administration prior to final launch.',
};

/**
 * Supply the verified local or hosted official SJAS building photograph here.
 * When null, the hero renders the clearly labelled architectural placeholder:
 * "OFFICIAL SJAS HOSPITAL PHOTOGRAPH TO BE ADDED".
 */
export const OFFICIAL_MEDIA = {
  heroBuildingPhoto: '/assets/aistudio/image_9fa57003.png' as string | null,
};

export const EDITORIAL_MEDIA = {
  patientSuite: '/src/assets/images/editorial_patient_suite_1798119008604.jpg',
  diagnosticDetail: '/src/assets/images/editorial_diagnostic_detail_1798119010819.jpg',
  careConsultation: '/src/assets/images/editorial_care_consultation_1798119010658.jpg',
  atriumDesk: '/src/assets/images/editorial_atrium_desk_1798119010721.jpg',
  mriScanner: '/src/assets/images/editorial_mri_scanner_1798285576341.jpg',
  ctScanner: '/src/assets/images/editorial_ct_scanner_1798285574963.jpg',
  ultrasoundXray: '/src/assets/images/editorial_ultrasound_xray_1798285577314.jpg',
  pathologyLab: '/src/assets/images/editorial_pathology_lab_1798285574216.jpg',
};

export const SPECIALITIES: SpecialityItem[] = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    category: 'Cardiac & Neuro',
    shortDescription:
      'Heart and vascular evaluation, preventive consultation, and structured cardiac follow-up care.',
    overview:
      'Potential department covering outpatient heart evaluation, diagnostic assessment, and coordinated cardiac care planning. Confirm active procedures and Cath Lab schedules with SJAS.',
    iconKey: 'heart',
    services: [
      'Cardiac consultation & risk assessment',
      'Diagnostic heart evaluation (confirm modalities)',
      'Interventional cardiology pathway review',
      'Post-procedure follow-up guidance',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'oncology',
    name: 'Oncology',
    category: 'Cancer & Blood Care',
    shortDescription:
      'Multidisciplinary consultation for cancer screening, diagnosis coordination, and treatment planning.',
    overview:
      'Potential department addressing medical, surgical, and supportive cancer care coordination. Confirm specific oncology modalities directly with hospital administration.',
    iconKey: 'ribbon',
    services: [
      'Oncology specialist consultation',
      'Screening & diagnostic referral coordination',
      'Supportive & follow-up care guidance',
      'Multidisciplinary treatment discussion',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'neurology',
    name: 'Neurology',
    category: 'Cardiac & Neuro',
    shortDescription:
      'Clinical evaluation for conditions involving the brain, nerves, headaches, and stroke recovery.',
    overview:
      'Focused medical evaluation and long-term management of neurological conditions in coordination with imaging and rehabilitation teams.',
    iconKey: 'brain',
    services: [
      'Outpatient neurology consultation',
      'Headache, seizure & nerve evaluation',
      'Stroke follow-up & recovery guidance',
      'Neurodiagnostic referral coordination',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'neurosurgery',
    name: 'Neurosurgery',
    category: 'Cardiac & Neuro',
    shortDescription:
      'Surgical assessment and care planning for brain, spine, and peripheral nervous system concerns.',
    overview:
      'Structured neurosurgical consultations supporting thorough evaluation, pre-operative discussion, and post-operative follow-up.',
    iconKey: 'activity',
    services: [
      'Brain & spine surgical consultation',
      'Neuro-trauma assessment coordination',
      'Pre-operative counselling & planning',
      'Post-surgical recovery follow-up',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'orthopaedics',
    name: 'Orthopaedics',
    category: 'Surgical Care',
    shortDescription:
      'Bone, joint, fracture, and mobility care with conservative and surgical consultation pathways.',
    overview:
      'Musculoskeletal assessment covering joint discomfort, trauma evaluation, mobility concerns, and rehabilitation planning.',
    iconKey: 'bone',
    services: [
      'Bone & joint specialist consultation',
      'Fracture & injury evaluation',
      'Joint replacement assessment',
      'Rehabilitation & mobility follow-up',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'urology',
    name: 'Urology',
    category: 'Surgical Care',
    shortDescription:
      'Discreet diagnostic and surgical evaluation for urinary tract and related renal conditions.',
    overview:
      'Focused urological care guiding patients through diagnostic investigation, symptom management, and procedural planning where indicated.',
    iconKey: 'droplets',
    services: [
      'Urology outpatient evaluation',
      'Urinary tract & stone assessment',
      'Procedure planning & counselling',
      'Preventive follow-up care',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'nephrology',
    name: 'Nephrology',
    category: 'Internal & Organ Care',
    shortDescription:
      'Kidney health assessment, chronic renal monitoring, and dialysis care coordination.',
    overview:
      'Dedicated medical oversight for kidney function, blood-pressure-related renal concerns, and ongoing renal support planning.',
    iconKey: 'heartPulse',
    services: [
      'Renal function consultation',
      'Chronic kidney monitoring guidance',
      'Dialysis unit coordination (confirm slots)',
      'Dietary & lifestyle counselling',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'general-medicine',
    name: 'General Medicine',
    category: 'Internal & Organ Care',
    shortDescription:
      'Comprehensive adult medical evaluation for acute concerns, chronic care, and specialty referrals.',
    overview:
      'Primary adult consultation department helping diagnose general health concerns, monitor chronic illnesses, and coordinate multi-department referrals.',
    iconKey: 'stethoscope',
    services: [
      'Adult outpatient medical evaluation',
      'Chronic illness monitoring',
      'Preventive health consultation',
      'Coordinated specialist referrals',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'general-surgery',
    name: 'General Surgery',
    category: 'Surgical Care',
    shortDescription:
      'Outpatient surgical assessment, operative planning, and post-surgical recovery guidance.',
    overview:
      'Clear pre-operative evaluation and structured surgical consultation across abdominal and soft-tissue conditions.',
    iconKey: 'scissors',
    services: [
      'General surgical consultation',
      'Minimally invasive evaluation (confirm scope)',
      'Pre-operative readiness assessment',
      'Post-operative wound & recovery review',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'obstetrics-gynaecology',
    name: 'Obstetrics and Gynaecology',
    category: 'Women & Child',
    shortDescription:
      'Women’s health consultations spanning maternity guidance, preventive screening, and gynaecological care.',
    overview:
      'Private, attentive care supporting women across routine check-ups, antenatal consultations, and gynaecological evaluations.',
    iconKey: 'users',
    services: [
      'Gynaecological specialist consultation',
      'Maternal & antenatal guidance',
      'Preventive women’s health screening',
      'Follow-up & wellness counselling',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'paediatrics',
    name: 'Paediatrics',
    category: 'Women & Child',
    shortDescription:
      'Compassionate medical care for infants, children, and adolescents with clear family guidance.',
    overview:
      'Supporting childhood growth, routine developmental checks, and acute paediatric illness consultations in a calm setting.',
    iconKey: 'baby',
    services: [
      'General paediatric consultation',
      'Growth & development check-ups',
      'Acute illness evaluation',
      'Parent & nutrition guidance',
    ],
    featured: true,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'gastroenterology',
    name: 'Gastroenterology',
    category: 'Internal & Organ Care',
    shortDescription:
      'Digestive, liver, and gastrointestinal health evaluation and coordinated management.',
    overview:
      'Focused specialist consultation for abdominal symptoms, digestive conditions, and liver health monitoring.',
    iconKey: 'sparkles',
    services: [
      'Digestive health consultation',
      'Liver & biliary evaluation',
      'Diagnostic procedure coordination',
      'Dietary & follow-up guidance',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'pulmonology',
    name: 'Pulmonology',
    category: 'Internal & Organ Care',
    shortDescription:
      'Respiratory health assessment for breathing conditions, lung care, and long-term monitoring.',
    overview:
      'Clinical consultation addressing cough, breathlessness, asthma, chronic airway conditions, and respiratory recovery.',
    iconKey: 'wind',
    services: [
      'Respiratory specialist evaluation',
      'Airway & breathing assessment',
      'Preventive lung health guidance',
      'Chronic respiratory follow-up',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'haematology',
    name: 'Haematology',
    category: 'Cancer & Blood Care',
    shortDescription:
      'Evaluation and medical guidance for blood-related conditions and laboratory findings.',
    overview:
      'Specialist interpretation and management pathways for anaemia, clotting concerns, and other haematological conditions.',
    iconKey: 'testTube',
    services: [
      'Haematology specialist consultation',
      'Blood disorder evaluation',
      'Lab report interpretation guidance',
      'Ongoing monitoring & follow-up',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'physiotherapy',
    name: 'Physiotherapy',
    category: 'Support & Emergency',
    shortDescription:
      'Guided mobility support, rehabilitation exercises, and recovery-focused physical care.',
    overview:
      'Supportive rehabilitation services aimed at restoring strength, flexibility, and daily comfort following injury or surgery.',
    iconKey: 'accessibility',
    services: [
      'Post-operative mobility support',
      'Joint & spine exercise guidance',
      'Injury recovery planning',
      'Ergonomic & posture counselling',
    ],
    featured: false,
    verificationNote: 'Candidate department — confirm active availability with SJAS.',
  },
  {
    id: 'emergency-services',
    name: 'Emergency Services',
    category: 'Support & Emergency',
    shortDescription:
      'Urgent medical triage, acute stabilisation, and round-the-clock emergency response coordination.',
    overview:
      'Emergency care services designed for prompt evaluation and stabilization. Confirm direct ambulance and emergency desk protocols with SJAS.',
    iconKey: 'shield',
    services: [
      'Urgent triage & acute evaluation',
      'Trauma stabilisation coordination',
      'Critical care handover support',
      'Ambulance desk enquiry',
    ],
    featured: false,
    verificationNote: 'Confirm active 24×7 emergency contact extensions directly with SJAS.',
  },
];

/**
 * Candidate doctor records sourced from public listings for initial directory preparation.
 * NOT a confirmed current staff roster.
 * Never invent qualifications, specialities, photos, or experience prior to hospital verification.
 */
const CANDIDATE_DOCTOR_NAMES = [
  'Dr. Jitendra Kumar Singh',
  'Dr. Pankaj Kumar',
  'Dr. Manoj Majhi',
  'Dr. Shishir',
  'Dr. Ali Zaid Anwar',
  'Dr. Rajat Mohanty',
  'Dr. Sunil Kumar',
  'Dr. Harendar Singh',
  'Dr. Swapan Kumar Rajak',
  'Dr. Rajkumar',
  'Dr. Aakriti Choudhary',
  'Dr. Divya Archana Aich',
  'Dr. T. Sharma',
  'Dr. Perna Priya',
  'Dr. Bhadra Priya',
  'Dr. M. Junaid Alam',
  'Dr. Arvind Kumar Singh',
  'Dr. Pawan',
  'Dr. Navin Barnwal',
];

function slugifyDoctor(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const DOCTORS: DoctorRecord[] = CANDIDATE_DOCTOR_NAMES.map((name) => ({
  id: slugifyDoctor(name),
  name,
  photoUrl: null,
  qualification: 'Qualification Pending Verification',
  specialityId: null,
  specialityName: 'Speciality Pending Verification',
  experience: 'Experience Pending Verification',
  verificationStatus: 'Profile Pending Hospital Verification',
  availabilityStatus: 'Confirm current association & OPD timing with SJAS',
  overview:
    'This candidate record appeared in public hospital or clinic listings and is included strictly for initial directory preparation. Current association with SJAS Super Specialty Hospital, spelling, degrees, speciality, portrait photograph, and OPD availability must be verified by hospital administration before final publication.',
  consultationDays: 'To be confirmed directly with SJAS reception',
}));

export const FACILITIES: FacilityItem[] = [
  {
    id: 'campus-exterior',
    title: 'Hospital Campus & Exterior',
    subtitle: 'Dhanbad, Jharkhand',
    description:
      'Located at Sri Ram Vihar, Bhuli Bye Pass Road, Pandarpala, Dhanbad — serving patients and families across Jharkhand.',
    image: OFFICIAL_MEDIA.heroBuildingPhoto ?? undefined,
    isPlaceholder: !OFFICIAL_MEDIA.heroBuildingPhoto,
    captionNote: 'Supplied SJAS Super Specialty Hospital exterior view',
  },
  {
    id: 'patient-lounge',
    title: 'Calm Consultation Environment',
    subtitle: 'Patient & Family Spaces',
    description:
      'Thoughtfully designed waiting and consultation spaces intended to support comfort and unhurried conversations.',
    image: EDITORIAL_MEDIA.patientSuite,
    captionNote: 'Illustrative supporting photo — replace with official SJAS interior photo',
  },
  {
    id: 'diagnostic-precision',
    title: 'Diagnostics & Clinical Evaluation',
    subtitle: 'Evidence-Guided Support',
    description:
      'Supporting timely medical assessment and informed specialist decisions across outpatient and inpatient departments.',
    image: EDITORIAL_MEDIA.diagnosticDetail,
    captionNote: 'Illustrative supporting photo — replace with official SJAS photo',
  },
  {
    id: 'reception-guidance',
    title: 'Reception & Patient Desk',
    subtitle: 'Clear Hospital Wayfinding',
    description:
      'Front-desk assistance guiding visitors through outpatient registration, specialist schedules, and general enquiries.',
    image: EDITORIAL_MEDIA.atriumDesk,
    captionNote: 'Illustrative supporting photo — replace with official SJAS reception photo',
  },
];

export const PATIENT_GUIDANCE_ITEMS = [
  {
    number: '01',
    title: 'Confirm Before Visiting',
    detail:
      'Please verify a specialist’s current association and active OPD timing with SJAS reception before travelling to the hospital.',
  },
  {
    number: '02',
    title: 'Documents to Carry',
    detail:
      'Carry a valid government photo ID, previous prescriptions, recent laboratory or imaging reports, and relevant insurance documentation.',
  },
  {
    number: '03',
    title: 'Arrival & Registration',
    detail:
      'Arriving 15–20 minutes prior to a planned visit helps complete outpatient registration and department wayfinding smoothly.',
  },
  {
    number: '04',
    title: 'Visitor & Attendant Care',
    detail:
      'Confirm current ward visiting hours, attendant guidelines, and admission procedures directly with the front desk upon arrival.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Does submitting the online appointment form confirm my appointment?',
    answer:
      'No. This website currently uses a frontend-only demonstration form with client-side validation. Requests are not sent to a live hospital booking system. Please call SJAS directly to confirm an actual appointment.',
  },
  {
    id: 'faq-2',
    question: 'Why are doctors marked as "Profile Pending Hospital Verification"?',
    answer:
      'The candidate doctor names shown in the directory come from public listings for initial preparation only. To protect medical accuracy, current hospital association, spelling, qualifications, specialities, experience, and photographs must be formally verified by SJAS before being presented as confirmed staff.',
  },
  {
    id: 'faq-3',
    question: 'How do I confirm whether a department or specialist is available today?',
    answer:
      'Please call the SJAS hospital enquiry desk directly to verify the current department roster, OPD hours, and active specialist availability before your visit.',
  },
  {
    id: 'faq-4',
    question: 'What should I bring to an outpatient consultation?',
    answer:
      'Bring a valid photo ID, a list of current medicines, and any previous prescriptions, diagnostic reports, or scans relevant to your visit.',
  },
  {
    id: 'faq-5',
    question: 'What is the listed address for SJAS Super Specialty Hospital?',
    answer:
      'SJAS Super Specialty Hospital, Sri Ram Vihar, Bhuli Bye Pass Road, Pandarpala, Dhanbad, Jharkhand - 828130.',
  },
  {
    id: 'faq-6',
    question: 'What should I do in a medical emergency?',
    answer:
      'Do not use online enquiry forms for urgent medical emergencies. Proceed immediately to the hospital emergency entrance or contact emergency services directly.',
  },
];

export const SPECIALITY_CATEGORIES: SpecialityCategory[] = [
  'All',
  'Cardiac & Neuro',
  'Surgical Care',
  'Internal & Organ Care',
  'Women & Child',
  'Cancer & Blood Care',
  'Support & Emergency',
];

export interface DiagnosticTestItem {
  id: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  image?: string;
  imageCaption?: string;
  featured: boolean;
}

export const DIAGNOSTIC_TESTS: DiagnosticTestItem[] = [
  {
    id: 'mri-scan',
    name: 'MRI Scan',
    category: 'Imaging & Radiology',
    description:
      'High-resolution magnetic resonance imaging for detailed soft-tissue, brain, spine, joint, and abdominal evaluation without ionizing radiation.',
    highlights: [
      'Brain, spine & neurological MRI',
      'Joint, knee & musculoskeletal MRI',
      'Abdominal & pelvic imaging',
    ],
    image: EDITORIAL_MEDIA.mriScanner,
    imageCaption: 'Illustrative MRI suite · Confirm exact machine specs with SJAS.',
    featured: true,
  },
  {
    id: 'ct-scan',
    name: 'CT Scan',
    category: 'Imaging & Radiology',
    description:
      'Fast cross-sectional computed tomography supporting urgent trauma assessment, chest and abdominal evaluation, and surgical planning.',
    highlights: [
      'Head, chest & abdominal CT scans',
      'Trauma & emergency evaluation',
      'Guided diagnostic review',
    ],
    image: EDITORIAL_MEDIA.ctScanner,
    imageCaption: 'Illustrative CT scanner room · Confirm exact model with SJAS.',
    featured: true,
  },
  {
    id: 'ultrasound-xray',
    name: 'Digital X-Ray & Ultrasound (USG)',
    category: 'Imaging & Radiology',
    description:
      'Everyday diagnostic radiography and real-time ultrasound imaging supporting rapid outpatient screening and follow-up assessments.',
    highlights: [
      'Digital chest, bone & spine X-Ray',
      'Abdominal & obstetric ultrasound',
      'Doppler & soft-tissue evaluation',
    ],
    image: EDITORIAL_MEDIA.ultrasoundXray,
    imageCaption: 'Illustrative X-Ray & ultrasound room · Official SJAS photo pending.',
    featured: true,
  },
  {
    id: 'pathology-lab',
    name: 'Pathology & Blood Lab',
    category: 'Clinical Laboratory',
    description:
      'Comprehensive laboratory testing covering routine blood panels, biochemistry, hormone checks, and microbiology investigations.',
    highlights: [
      'CBC, lipid & thyroid profiles',
      'Blood sugar, kidney & liver panels',
      'Biochemistry & urine diagnostics',
    ],
    image: EDITORIAL_MEDIA.pathologyLab,
    imageCaption: 'Illustrative automated lab · Official SJAS photo pending.',
    featured: true,
  },
  {
    id: 'ecg-echo',
    name: 'ECG & 2D Echocardiography',
    category: 'Cardiac Diagnostics',
    description:
      'Non-invasive heart rhythm tracing and ultrasound evaluation of heart valves and pumping function.',
    highlights: ['12-lead ECG tracing', '2D Echo & colour Doppler'],
    featured: false,
  },
  {
    id: 'tmt-test',
    name: 'TMT (Treadmill Stress Test)',
    category: 'Cardiac Diagnostics',
    description:
      'Supervised exercise stress testing helping evaluate cardiac response during physical activity.',
    highlights: ['Exercise ECG monitoring', 'Cardiology review'],
    featured: false,
  },
  {
    id: 'endoscopy',
    name: 'Endoscopy & Colonoscopy',
    category: 'Gastro Diagnostics',
    description:
      'Minimally invasive internal visual evaluation of the upper and lower digestive tract.',
    highlights: ['Upper GI endoscopy', 'Colonoscopy assessment'],
    featured: false,
  },
  {
    id: 'eeg-emg',
    name: 'EEG & Nerve Conduction (EMG / NCV)',
    category: 'Neuro Diagnostics',
    description:
      'Specialized neuro-diagnostic tests recording brain-wave activity and peripheral nerve function.',
    highlights: ['Electroencephalography (EEG)', 'EMG & NCV studies'],
    featured: false,
  },
];

