import { createDefaultAdBanners } from '../utils/adBanners.js';

export const seedHeroSlides = [
  {
    badge: 'Breaking News',
    badge_color: 'bg-[#e63946]',
    title: 'Latest Pharma News',
    subtitle: 'latest Pharma News: Innovations in quality controls and vaccine manufacturing in South Asia.',
    details: 'Regional pharmaceutical leaders and researchers gather in Kathmandu to outline new safety protocols and indigenous vaccine cold-chain infrastructure across the Himalayan belt.',
    image: '/images/hero-lab.jpg',
    author: 'NPT Bureau',
    publish_date: 'May 26, 2026',
    comments_label: '18 comments',
    link: '#news',
    display_order: 1,
    is_active: 1,
  },
  {
    badge: 'Regulatory Focus',
    badge_color: 'bg-[#a855f7]',
    title: 'DDA GMP Guidelines 2026',
    subtitle: 'Nepal Drug Administration upgrades national Good Manufacturing Practice standards.',
    details: 'The Department of Drug Administration mandates WHO-standard electronic batch records and automated cleanroom air handling for all domestic pharmaceutical formulation facilities.',
    image: '/images/news-price-cap.jpg',
    author: 'Regulatory Affairs Desk',
    publish_date: 'June 12, 2026',
    comments_label: '12 comments',
    link: '#regulatory',
    display_order: 2,
    is_active: 1,
  },
  {
    badge: 'Pricing Policy',
    badge_color: 'bg-[#10b981]',
    title: 'Essential Medicines Price Cap',
    subtitle: 'Government revises maximum retail price (MRP) for 50 vital life-saving drugs.',
    details: 'Department of Drug Administration establishes benchmark price caps to ensure affordability and universal accessibility across public and private hospitals.',
    image: '/images/news-interview.jpg',
    author: 'Health Economics Cell',
    publish_date: 'June 09, 2026',
    comments_label: '9 comments',
    link: '#news',
    display_order: 3,
    is_active: 1,
  },
  {
    badge: 'Industry Spotlight',
    badge_color: 'bg-[#16627a]',
    title: 'Domestic Self-Reliance in Therapeutics',
    subtitle: 'Nepalese pharmaceutical manufacturers achieve 55% market share in essential medicines.',
    details: 'Investments in modern analytical equipment, high-speed blister packaging, and API procurement strategies reduce dependency on foreign drug imports.',
    image: '/images/news-workshop.jpg',
    author: 'NPT Bureau',
    publish_date: 'June 01, 2026',
    comments_label: '15 comments',
    link: '#industry',
    display_order: 4,
    is_active: 1,
  },
  {
    badge: 'Workshops & Training',
    badge_color: 'bg-[#5d8557]',
    title: 'Nepal Pharmacy Council Symposium',
    subtitle: 'National symposium on Good Pharmacy Practice, clinical dispensing, and patient care.',
    details: 'Three-day continuing pharmacy education seminar brings together community pharmacists, hospital preceptors, and regulatory auditors.',
    image: '/images/hero-lab.jpg',
    author: 'NPC Secretariat',
    publish_date: 'May 20, 2026',
    comments_label: '7 comments',
    link: '#jobs',
    display_order: 5,
    is_active: 1,
  },
];

export const seedTickerNotices = [
  {
    badge: 'DDA Circular',
    badge_color: 'bg-red-500',
    title: 'Mandatory QR serialization & track-and-trace compliance for all life-saving antibiotics starting Kartik 2083 (Ref: DDA/PR-082/2026).',
    publish_date: 'Today',
    category: 'DDA Directives',
    full_content: 'The Department of Drug Administration (DDA) directs all pharmaceutical manufacturers and importers to print verifiable 2D data-matrix QR codes with batch serialization on secondary carton packaging to curb counterfeit medications.',
    display_order: 1,
    is_active: 1,
  },
  {
    badge: 'NPC Notice',
    badge_color: 'bg-[#16627a]',
    title: 'Nepal Pharmacy Council 24th Pharmacist & Assistant Pharmacist License Registration Examination applications now open.',
    publish_date: 'Nov 2026',
    category: 'NPC Circulars',
    full_content: 'Eligible B.Pharm and D.Pharm graduates are hereby notified to submit their biometric verification dossiers and academic equivalence certificates before the registration deadline.',
    display_order: 2,
    is_active: 1,
  },
  {
    badge: 'MoHP Pricing',
    badge_color: 'bg-[#5d8557]',
    title: 'MoHP & DDA finalize revised Maximum Retail Price (MRP) schedule covering 50 life-saving cardiovascular drugs.',
    publish_date: 'Recent',
    category: 'Pricing & Policy',
    full_content: 'Ministry of Health and Population gazettes a comprehensive price-ceiling cap on 50 essential chronic cardiovascular and antidiabetic formulations across private pharmacies and community clinics.',
    display_order: 3,
    is_active: 1,
  },
  {
    badge: 'WHO-GMP Audit',
    badge_color: 'bg-amber-600',
    title: 'National Joint Inspection Team initiates annual WHO-GMP compliance review for 68 domestic manufacturing units.',
    publish_date: 'Ongoing',
    category: 'Industry News',
    full_content: 'Auditors from DDA, quality control laboratories, and international technical observers will evaluate electronic batch manufacturing records and microbiological sterility test isolators.',
    display_order: 4,
    is_active: 1,
  },
  {
    badge: 'NML Advisory',
    badge_color: 'bg-purple-600',
    title: 'National Medicines Laboratory introduces rapid HPLC-MS release testing protocol for pediatric oral suspensions.',
    publish_date: 'Updated',
    category: 'Quality Testing',
    full_content: 'NML enhances toxicological screening protocols for diethylene glycol (DEG) and ethylene glycol (EG) contaminants in all pediatric cough syrups and liquid antipyretic formulations.',
    display_order: 5,
    is_active: 1,
  },
];

export const seedUpdateCards = [
  {
    section_type: 'dda_npc',
    title: 'Policy changes, and New Changes',
    description: 'Gazette notification regarding updated API testing protocols and bioequivalence compliance.',
    full_content: 'Official notification issued by regulatory authorities regarding policy changes and new compliance schedules. Authorized pharma stakeholders, manufacturers, and registered pharmacists are advised to refer to the official gazette annexure for implementation timelines.',
    badge: 'DDA',
    icon: 'file-text',
    has_dot: 0,
    image: '/images/news-price-cap.jpg',
    display_order: 1,
    is_active: 1,
  },
  {
    section_type: 'dda_npc',
    title: 'Directives & Notifications',
    description: 'Urgent advisory on post-marketing surveillance for pediatric oral suspension formulations.',
    full_content: 'Urgent regulatory directive and post-marketing surveillance advisory for pediatric oral suspension formulations across Nepal.',
    badge: 'NPC Alert',
    icon: 'bell',
    has_dot: 1,
    image: '/images/news-price-cap.jpg',
    display_order: 2,
    is_active: 1,
  },
  {
    section_type: 'local_mfg',
    title: 'Government local updates & new policies',
    description: 'Subsidies on pharmaceutical import duties for specialized laboratory testing equipment.',
    full_content: 'Government updates on tariff subsidies for specialized pharmaceutical laboratory testing equipment and backward integration initiatives.',
    badge: 'MoHP',
    icon: 'megaphone',
    has_dot: 0,
    image: '/images/news-workshop.jpg',
    display_order: 1,
    is_active: 1,
  },
  {
    section_type: 'local_mfg',
    title: 'Research & Industry Insights',
    description: 'Quarterly review of WHO-GMP compliance across Birgunj and Chitwan pharma corridors.',
    full_content: 'Quarterly review of WHO-GMP compliance, automated cleanroom validation, and manufacturing capacity across Birgunj and Chitwan pharma corridors.',
    badge: 'APPON',
    icon: 'graduation-cap',
    has_dot: 0,
    image: '/images/hero-lab.jpg',
    display_order: 2,
    is_active: 1,
  },
];

export const seedResearchPapers = [
  {
    title: 'Research Paper to impart impens the Research Paper',
    author: 'Dept. of Pharmaceutical Sciences, TU',
    journal: 'TU Journal of Pharmaceutical Sciences',
    publish_date: 'Oct 2026',
    doi: 'doi:10.1016/npt.2026.102',
    summary: 'Comprehensive assessment of supply chain resilience, raw material sourcing, and price volatility in high-demand essential medications.',
    content: 'Comprehensive assessment of supply chain resilience, raw material sourcing, and price volatility in high-demand essential medications. The study provides comprehensive methodology, validation data, and regulatory recommendations for pharmaceutical testing laboratories in Nepal.',
    category: 'Supply Chain & Policy',
    icon_type: 'dna',
    theme_color: 'teal',
    read_time: '6 min read',
    image: '/images/hero-lab.jpg',
    is_featured: 0,
    show_in_updates: 1,
    display_order: 1,
    is_active: 1,
  },
  {
    title: 'Technical procedures of the Nepalese Pharmacopoeia Papers',
    author: 'National Medicines Laboratory (NML)',
    journal: 'NML Analytical Monograph Series',
    publish_date: 'Sep 2026',
    doi: 'doi:10.1016/npt.2026.094',
    summary: 'Validation of HPLC analytical assay procedures for finished pharmaceutical dosages manufactured under local climate variations.',
    content: 'Validation of HPLC analytical assay procedures for finished pharmaceutical dosages manufactured under local climate variations. The study provides comprehensive methodology, validation data, and regulatory recommendations for pharmaceutical testing laboratories in Nepal.',
    category: 'Analytical Chemistry',
    icon_type: 'atom',
    theme_color: 'green',
    read_time: '7 min read',
    image: '/images/news-price-cap.jpg',
    is_featured: 0,
    show_in_updates: 1,
    display_order: 2,
    is_active: 1,
  },
  {
    title: 'Recent Financial Insights & Desiderata to Research',
    author: 'Kathmandu Health Economics Cell',
    journal: 'Nepal Health Economics Review',
    publish_date: 'Aug 2026',
    doi: 'doi:10.1016/npt.2026.087',
    summary: 'Comparative cost modeling of domestic generic antibiotic production versus regional open-market imports in Nepal.',
    content: 'Comparative cost modeling of domestic generic antibiotic production versus regional open-market imports in Nepal. The study provides comprehensive methodology, validation data, and regulatory recommendations for pharmaceutical testing laboratories in Nepal.',
    category: 'Health Economics',
    icon_type: 'dna',
    theme_color: 'teal',
    read_time: '5 min read',
    image: '/images/news-interview.jpg',
    is_featured: 0,
    show_in_updates: 1,
    display_order: 3,
    is_active: 1,
  },
  {
    title: 'Research Papers details findings on local production capacity',
    author: 'Prof. Dr. R. Adhikari',
    journal: 'Nepal Journal of Pharmaceutics',
    publish_date: 'October 18, 2026',
    doi: 'doi:10.1016/npt.2026.110',
    summary: 'Research initialized to assess intermediate production capabilities and compliance.',
    content: 'This paper evaluates the current manufacturing output of essential generic medicines within Nepal. Through empirical audits of 42 manufacturing facilities, the authors show how upgrading to continuous automated blister packaging has increased production efficiency by 34% while maintaining stringent pharmacopeial tolerance limits.',
    category: 'Pharmaceutics & Production',
    icon_type: 'dna',
    theme_color: 'green',
    read_time: '6 min read',
    image: '/images/hero-lab.jpg',
    is_featured: 1,
    show_in_updates: 0,
    display_order: 4,
    is_active: 1,
  },
  {
    title: 'Gbastels Innovation for Research Papers & Drug Delivery',
    author: 'Dr. S. K. Shrestha et al.',
    journal: 'Asian Journal of Drug Delivery',
    publish_date: 'October 12, 2026',
    doi: 'doi:10.1016/npt.2026.105',
    summary: 'Standardization of novel solid oral dispersion technologies for local drug development.',
    content: 'Innovations in polymer-based solid dispersion allow regional manufacturers to produce stable, high-bioavailability tablets without requiring costly lyophilization. The study demonstrates 98.4% dissolution efficiency over a 12-month accelerated stability testing window under Zone IVb climatic conditions.',
    category: 'Biotechnology & Nano-Pharma',
    icon_type: 'capsule',
    theme_color: 'blue',
    read_time: '8 min read',
    image: '/images/news-workshop.jpg',
    is_featured: 1,
    show_in_updates: 0,
    display_order: 5,
    is_active: 1,
  },
];

export const seedNewsNotices = [
  {
    ref_no: 'DDA/PR/2083-09',
    title: 'Government reduces cap price on 50 essential medicines across Nepal',
    category: 'Pricing & Policy',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'October 24, 2026',
    urgent: 1,
    image: '/images/news-price-cap.jpg',
    excerpt: 'The Ministry of Health and Population alongside DDA has revised maximum retail price (MRP) caps for 50 vital life-saving drugs including antihypertensives, antibiotics, and insulin formulations.',
    full_content: `In an official cabinet decision communicated by the Department of Drug Administration (DDA), Bijulibazar, Kathmandu, ceiling prices for 50 essential prescription medicines have been revised downward by 12% to 28%. 

The decision follows a comprehensive two-year survey conducted under Section 26 of the Drug Act 2035. The price revision directly affects commonly prescribed molecules including Paracetamol 650mg, Amoxicillin + Clavulanic Acid, Amlodipine 5mg, Metformin 500mg, Ceftriaxone 1g injection, and human insulin cartridges.

All pharmaceutical manufacturers, importers, distributors, and registered retail community pharmacies across all 7 Provinces are mandated to implement the updated MRP schedule within 30 days of the gazette publication. DDA market monitoring inspection teams, led by drug inspectors in Kathmandu, Biratnagar, Birgunj, Pokhara, and Nepalgunj, will monitor compliance under Section 29 penalty provisions.`,
    author: 'Health Desk Nepal',
    comments_count: 18,
    show_on_home: 1,
    display_order: 1,
    is_active: 1,
  },
  {
    ref_no: 'DDA/QA/2026-114',
    title: 'Interview: DDA Director General on Digital GMP & Traceability Roadmap',
    category: 'Exclusive Interview',
    authority: 'DDA Directorate',
    publish_date: 'October 21, 2026',
    urgent: 0,
    image: '/images/news-interview.jpg',
    excerpt: 'Director General discusses regulatory modernization, electronic drug registration, digital GMP inspections, and mutual recognition agreements with regional drug authorities.',
    full_content: `In an exclusive sit-down interview with Nepal Pharma Times, the Director General of the Department of Drug Administration (DDA) outlined the roadmap for Nepal's pharmaceutical regulatory transformation over the next three years.

Key points addressed by the Director General:
1. DAMIS 2.0 Integration: The national Drug Administration Management Information System (DAMIS) is transitioning to full cloud operations, enabling online dossier submissions in CTD format.
2. Mandatory 2D DataMatrix Serialization: Beginning early next year, all secondary finished medicine cartons must feature GS1-compliant 2D barcodes to prevent counterfeit drug penetration.
3. WHO-GMP Harmonization: Domestic plants are undergoing scheduled re-certification following WHO Technical Report Series (TRS 986) standards for cleanroom ventilation (HVAC) and purified water systems (USP grade).
4. Regional Bioequivalence Facility: Plans are finalized for establishing a state-of-the-art national Bioequivalence (BE) testing center in collaboration with the National Medicines Laboratory (NML).`,
    author: 'B. K. Sharma',
    comments_count: 34,
    show_on_home: 1,
    display_order: 2,
    is_active: 1,
  },
  {
    ref_no: 'NPC/CPE/2026-44',
    title: 'Upcoming Nepal Pharmacy Council 3-Day National Workshop on GPP',
    category: 'Workshops & Events',
    authority: 'Nepal Pharmacy Council (NPC)',
    publish_date: 'October 19, 2026',
    urgent: 1,
    image: '/images/news-workshop.jpg',
    excerpt: 'Nepal Pharmacy Council announces three-day national continuous professional education symposium on Good Pharmacy Practice (GPP), cold-chain management, and community pharmacist counseling.',
    full_content: `The Nepal Pharmacy Council (NPC), Babarmahal, Kathmandu, has opened registration for its annual National Pharmacy Practice Workshop to be held at the Nepal Academy Hall in Kamaladi, Kathmandu.

The symposium carries 15 Continuing Pharmacy Education (CPE) credit points required for renewal under the Nepal Pharmacy Council Regulations. Topics include:
- Antimicrobial Stewardship in Community Pharmacy: Curbing over-the-counter dispensing of reserve-group antibiotics.
- Cold-Chain Vaccine & Biological Preservation: Handling temperature excursions during power disruptions in rural terrains.
- Prescription Audit & Medication Error Prevention: Strategies to intercept pediatric dosing inaccuracies.
- Patient Medication Adherence Counseling: Practical clinical case simulations for hypertensive and diabetic patients.`,
    author: 'NPC Secretariat',
    comments_count: 12,
    show_on_home: 1,
    display_order: 3,
    is_active: 1,
  },
  {
    ref_no: 'NPC/EXAM/2083-02',
    title: 'Nepal Pharmacy Council Announces 24th Pharmacist Licensing Exam Schedule',
    category: 'NPC Circulars',
    authority: 'Nepal Pharmacy Council (NPC)',
    publish_date: 'October 15, 2026',
    urgent: 1,
    image: '/images/hero-lab.jpg',
    excerpt: 'Official notification for eligible B.Pharm and Diploma in Pharmacy graduates regarding submission deadlines for the upcoming national name registration examination.',
    full_content: `As per Section 15 of the Nepal Pharmacy Council Act 2057, the Nepal Pharmacy Council hereby notifies all concerned graduates that the 24th Pharmacist (Name Registration) Examination will be conducted in Kathmandu.

Key Examination Guidelines:
1. Eligibility: Candidates holding B.Pharm degree from recognized national/international universities for Pharmacist category, or 3-Year Diploma in Pharmacy from CTEVT for Assistant Pharmacist category.
2. Examination Pattern: Objective Multiple Choice Questions (MCQs) comprising 100 questions covering Pharmaceutics, Pharmacology, Medicinal Chemistry, Pharmacognosy, Clinical Pharmacy, and Jurisprudence.
3. Passing Criteria: Minimum 50% score with no negative marking.
4. Document Verification: Online application portal opens through the NPC official portal with transcript, migration, and citizenship certificates.`,
    author: 'NPC Exam Board',
    comments_count: 21,
    show_on_home: 1,
    display_order: 4,
    is_active: 1,
  },
  {
    ref_no: 'DDA/GMP/2026-88',
    title: 'Mandatory Electronic Batch Records & Environmental Monitoring in Domestic Plants',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration',
    publish_date: 'October 08, 2026',
    urgent: 0,
    image: '/images/news-price-cap.jpg',
    excerpt: 'DDA issues circular requiring continuous environmental microbial particle counts and computerized batch release logs in sterile and dry syrup formulation units.',
    full_content: `In accordance with Section 12 of the Drug Standard Regulation 2043, the Department of Drug Administration has instructed all licensed pharmaceutical manufacturing industries in Nepal to implement automated environmental monitoring systems.

Specific directives include:
- Continuous differential pressure loggers across cleanroom ISO Class 7 and Class 8 airlocks.
- Real-time digital temperature and relative humidity mapping in warehouse zones.
- Electronic Batch Production and Control Records (eBPCR) to prevent retrospective documentation alterations.
- Audit trail review logs must be retained for at least one year beyond the finished product shelf-life.`,
    author: 'DDA Inspection Division',
    comments_count: 8,
    show_on_home: 1,
    display_order: 5,
    is_active: 1,
  },
  {
    ref_no: 'APPON/PR/2026-05',
    title: 'APPON Urges Customs Duty Rationalization on Pharmaceutical Excipients',
    category: 'Industry News',
    authority: 'Association of Pharmaceutical Producers of Nepal',
    publish_date: 'September 29, 2026',
    urgent: 0,
    image: '/images/news-interview.jpg',
    excerpt: 'Association of Pharmaceutical Producers of Nepal submits memorandum to Ministry of Finance requesting concessionary tariff bands for pharmaceutical raw materials.',
    full_content: `The Association of Pharmaceutical Producers of Nepal (APPON), representing over 80 domestic finished formulation units, has submitted a formal memorandum to the Ministry of Finance and Ministry of Industry.

APPON highlighted that domestic pharma industries produce over 55% of all finished pharmaceuticals consumed in the country, yet face inverted duty structures where imported active pharmaceutical ingredients (APIs) and direct excipients face customs overheads exceeding those on certain imported finished formulations.

The association requested:
- Zero customs duty on APIs listed in the National List of Essential Medicines.
- Duty rebates on advanced blister packaging foil (Alu-Alu and PVC/PVDC).
- Capital investment subsidies for installing zero liquid discharge (ZLD) effluent treatment plants (ETP).`,
    author: 'APPON Media Desk',
    comments_count: 15,
    show_on_home: 1,
    display_order: 6,
    is_active: 1,
  },
  {
    ref_no: 'NPEA/TR/2026-17',
    title: 'Nepal Pharma Exports Surpass NPR 12 Billion as New Regional Markets Open',
    category: 'Industry News',
    authority: 'Nepal Pharma Exporters Association (NPEA)',
    publish_date: 'October 12, 2026',
    urgent: 0,
    image: '/images/hero-lab.jpg',
    excerpt: 'Domestic manufacturers report record export growth driven by WHO-GMP certified facilities, with new supply agreements signed in Sri Lanka, the Philippines, and East Africa.',
    full_content: `Nepal's pharmaceutical export sector has crossed the NPR 12 billion mark for the first time, according to provisional trade figures compiled by the Department of Customs and the Nepal Pharma Exporters Association (NPEA).

The growth is attributed to an expanding portfolio of WHO-GMP certified manufacturing facilities in the Birgunj, Chitwan, and Rupandehi corridors. Domestic producers now hold supply agreements for finished oral solids and liquid formulations in Sri Lanka, the Philippines, Cambodia, and several East African markets.

NPEA officials noted that export competitiveness has improved through backward integration in packaging materials, investment in automated blister lines, and the adoption of CTD-format dossiers accepted by multiple foreign regulators.

Industry analysts caution, however, that sustained growth will depend on resolving tariff barriers, upgrading bioequivalence testing capacity, and maintaining uninterrupted raw material supply chains for active pharmaceutical ingredients.`,
    author: 'Trade & Industry Desk',
    comments_count: 11,
    show_on_home: 1,
    display_order: 7,
    is_active: 1,
  },
  {
    ref_no: 'DDA/IND/2026-31',
    title: 'Two New WHO-GMP Certified Formulation Plants Begin Commercial Production',
    category: 'Industry News',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'October 06, 2026',
    urgent: 0,
    image: '/images/news-workshop.jpg',
    excerpt: 'DDA grants WHO-GMP certification to two new manufacturing facilities in Nawalparasi and Morang, adding capacity for tablets, capsules, and dry syrup formulations.',
    full_content: `The Department of Drug Administration (DDA) has issued WHO-GMP compliance certificates to two newly commissioned formulation plants located in Nawalparasi (Gandaki Province) and Morang (Koshi Province).

Both facilities completed successful site inspections covering cleanroom HVAC validation, water system qualification, analytical laboratory capability, and electronic batch record systems. The Nawalparasi unit will manufacture compressed tablets and hard gelatin capsules, while the Morang facility is licensed for dry syrups and oral suspensions.

Combined, the two plants are expected to add roughly 1.2 billion dosage units of annual capacity, strengthening domestic supply of essential medicines and reducing dependence on imports during peak demand periods. DDA inspectors will conduct follow-up surveillance audits within six months of commercial release.`,
    author: 'Industrial Correspondent',
    comments_count: 6,
    show_on_home: 1,
    display_order: 8,
    is_active: 1,
  },
  {
    ref_no: 'APPON/MFG/2026-22',
    title: 'APPON Launches Industry-Wide Data Integrity Training for Pharma Manufacturers',
    category: 'Industry News',
    authority: 'Association of Pharmaceutical Producers of Nepal',
    publish_date: 'September 18, 2026',
    urgent: 0,
    image: '/images/news-interview.jpg',
    excerpt: 'Manufacturers across all seven provinces enroll in a national training program on audit trails, electronic records, and ALCOA+ compliance ahead of DDA inspections.',
    full_content: `The Association of Pharmaceutical Producers of Nepal (APPON) has launched a nationwide data integrity training initiative for quality assurance and production personnel working in licensed pharmaceutical manufacturing facilities.

The program focuses on ALCOA+ principles, audit trail review practices, role-based access controls in chromatography and batch record systems, and investigation of data discrepancies. Trainers include former DDA inspectors and industry quality heads with experience in WHO-GMP audits.

More than 400 professionals from over 60 domestic manufacturers are enrolled in the first cohort, which will be followed by regional workshops in Birgunj, Bharatpur, Pokhara, and Biratnagar. APPON said the initiative aims to reduce inspection observations and strengthen the credibility of Nepal's pharmaceutical exports.`,
    author: 'APPON Secretariat',
    comments_count: 9,
    show_on_home: 1,
    display_order: 9,
    is_active: 1,
  },
  {
    ref_no: 'NPT/INT/2026-19',
    title: 'Interview: Community Pharmacists on the Frontline of Antimicrobial Stewardship',
    category: 'Exclusive Interview',
    authority: 'Nepal Pharma Times Editorial Desk',
    publish_date: 'December 09, 2026',
    urgent: 0,
    image: '/images/news-interview.jpg',
    excerpt: 'Community pharmacists discuss prescription audits, patient counseling, and referral pathways that are strengthening antibiotic stewardship across Nepal.',
    full_content: `Community pharmacists across Nepal are taking a more active role in antimicrobial stewardship as rising resistance prompts tighter scrutiny of antibiotic dispensing. In this interview, practicing pharmacists share how prescription audits, patient counseling, and referral pathways are changing daily practice.

## Practical stewardship measures
- Screening antibiotic prescriptions for dose, duration, and indication before dispensing.
- Counseling patients on completing prescribed courses without sharing leftover medicines.
- Recording adverse drug reactions and referring complicated cases to prescribers.
- Displaying clear signage on prescription-only antibiotics and schedule requirements.

Pharmacists said stronger collaboration with prescribers and regular continuing education are essential to sustaining these gains in both urban and rural settings.`,
    author: 'B. K. Sharma',
    comments_count: 0,
    show_on_home: 1,
    display_order: 10,
    is_active: 1,
  },
  {
    ref_no: 'DDA/REG/2083-41',
    title: 'DDA Sets 90-Day Fast-Track Review Window for Pending Drug Registration Dossiers',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 10, 2026',
    urgent: 0,
    image: '/images/news-price-cap.jpg',
    excerpt: 'Complete dossiers meeting current CTD formatting and bioequivalence requirements will be reviewed under a 90-day fast-track window.',
    full_content: `The Department of Drug Administration (DDA) has introduced a 90-day fast-track review window for complete, well-documented drug registration dossiers that meet current CTD formatting requirements.

## Review priorities
- Applications for essential medicines and locally manufactured formulations.
- Dossiers with validated bioequivalence and stability data for Zone IVb conditions.
- Products with completed GMP inspection clearance and verified manufacturing site details.

Applicants must respond to deficiency letters within the stated timeline; incomplete responses will return the file to the standard review queue.`,
    author: 'Regulatory Affairs Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 11,
    is_active: 1,
  },
  {
    ref_no: 'DDA/PV/2083-18',
    title: 'National Pharmacovigilance Database Crosses 10,000 Adverse Event Reports',
    category: 'Industry News',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 11, 2026',
    urgent: 0,
    image: '/images/hero-lab.jpg',
    excerpt: 'Growing reporting from hospitals, community pharmacies, and marketing authorization holders strengthens national medicine safety surveillance.',
    full_content: `Nepal’s national pharmacovigilance database has recorded more than 10,000 adverse event reports, reflecting growing participation from hospitals, community pharmacies, and marketing authorization holders.

## What the data shows
- Most reports involve antibiotics, analgesics, and cardiovascular medicines.
- Reporting is increasing from outside the Kathmandu Valley as regional hospitals join the network.
- Substandard medicine suspicions are routed separately for laboratory investigation.

Regulators said the milestone strengthens signal detection and supports evidence-based updates to product information and safety communications.`,
    author: 'Pharmacovigilance Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 12,
    is_active: 1,
  },
  {
    ref_no: 'DOI/INV/2026-27',
    title: 'Nepal’s Pharma Sector Attracts NPR 4.2 Billion in New Capital Investment',
    category: 'Industry News',
    authority: 'Department of Industry',
    publish_date: 'December 12, 2026',
    urgent: 0,
    image: '/images/news-workshop.jpg',
    excerpt: 'Fresh investment commitments target oral solid dosage expansion, quality control laboratories, and cleanroom utility upgrades.',
    full_content: `Nepal’s pharmaceutical manufacturing sector has attracted NPR 4.2 billion in fresh capital commitments, according to provisional figures released by the Department of Industry.

## Investment focus areas
- Oral solid dosage expansion and high-speed blister packaging lines.
- Standalone quality control laboratories with HPLC and stability chambers.
- Utility upgrades for purified water, HVAC, and cleanroom environmental monitoring.

Industry representatives said predictable power supply, faster environmental clearances, and access to industrial land remain important for converting commitments into operating capacity.`,
    author: 'Trade & Industry Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 13,
    is_active: 1,
  },
  {
    ref_no: 'MOHP/PC/2026-07',
    title: 'Palliative Care Pharmacy Training Rolls Out Across All Seven Provinces',
    category: 'Workshops & Events',
    authority: 'Ministry of Health and Population (MoHP)',
    publish_date: 'December 13, 2026',
    urgent: 0,
    image: '/images/news-workshop.jpg',
    excerpt: 'A national training programme will strengthen pain management, medicine availability, and patient counseling in palliative care.',
    full_content: `The Ministry of Health and Population (MoHP) has launched a province-wide training programme on palliative care pharmacy, focusing on pain management, medicine availability, and patient counseling.

## Training modules
- Rational use of opioid and non-opioid analgesics within national guidelines.
- Stock management and continuity of essential palliative medicines at district level.
- Communication skills for counseling patients and families.
- Documentation and reporting of adverse effects and medicine shortages.

The first cohort includes hospital and community pharmacists from all seven provinces, with refresher sessions planned through regional pharmacy networks.`,
    author: 'NPT Training Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 14,
    is_active: 1,
  },
  {
    ref_no: 'DDA/IMP/2083-25',
    title: 'Importers Must Submit Electronic Batch Traceability Records at Customs Checkpoints',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 14, 2026',
    urgent: 0,
    image: '/images/news-price-cap.jpg',
    excerpt: 'DDA introduces electronic batch traceability checks for imported medicines to speed verification and strengthen recall readiness.',
    full_content: `The Department of Drug Administration (DDA) has directed pharmaceutical importers to submit electronic batch traceability records for clearance at major customs checkpoints.

## Import documentation to include
- Product name, strength, dosage form, and registration number.
- Batch or lot number, manufacturing and expiry dates, and quantity.
- Manufacturer name, country of origin, and authorized importer details.
- Cold-chain and storage declaration where applicable.

DDA said digital batch records will speed verification and improve recall readiness. Importers should align their internal systems before the directive takes full effect.`,
    author: 'DDA Inspection Division',
    comments_count: 0,
    show_on_home: 1,
    display_order: 15,
    is_active: 1,
  },
  {
    ref_no: 'NPC/INT/2027-03',
    title: 'Nepal Pharmacy Council Publishes 2027 Internship Accreditation Standards',
    category: 'NPC Circulars',
    authority: 'Nepal Pharmacy Council (NPC)',
    publish_date: 'December 15, 2026',
    urgent: 0,
    image: '/images/news-workshop.jpg',
    excerpt: 'Updated standards set structured rotations, qualified preceptors, and documented learning outcomes for pharmacy internships.',
    full_content: `The Nepal Pharmacy Council (NPC) has published updated accreditation standards for pharmacy internship programmes beginning in 2027.

## New accreditation requirements
- Structured rotation plans covering hospital, community, and industrial pharmacy.
- Qualified preceptors with current professional registration.
- Documented learning outcomes, logbooks, and periodic performance reviews.
- Minimum facility and supervision standards at accredited training sites.

Institutions will submit self-assessment reports before site verification. The Council said the framework aims to make internship training more consistent and measurable nationwide.`,
    author: 'NPC Secretariat',
    comments_count: 0,
    show_on_home: 1,
    display_order: 16,
    is_active: 1,
  },
  {
    ref_no: 'DDA/MKT/2083-33',
    title: 'DDA Cracks Down on Unregistered Online Pharmacies and Prescription-Free Antibiotic Sales',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 16, 2026',
    urgent: 1,
    image: '/images/news-interview.jpg',
    excerpt: 'Market surveillance teams are targeting unregistered online medicine sellers and illegal direct-to-consumer antibiotic sales.',
    full_content: `The Department of Drug Administration (DDA) has stepped up surveillance against unregistered online medicine sellers and the dispensing of prescription-only antibiotics without valid prescriptions.

## Enforcement focus
- Websites and social media pages advertising medicines without a pharmacy registration number.
- Illegal direct-to-consumer sales of antimicrobials and controlled medicines.
- Delivery platforms that fail to verify prescriptions before dispatch.
- Premises operating without licensed pharmacist supervision.

DDA urged the public to verify pharmacy registration details and report suspicious online listings. Registered pharmacies must also review their digital ordering and delivery practices.`,
    author: 'Market Surveillance Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 17,
    is_active: 1,
  },
  {
    ref_no: 'APPON/MFG/2026-31',
    title: 'Domestic Manufacturers Begin Production of WHO-Prequalified Amoxicillin Dispersible Tablets',
    category: 'Industry News',
    authority: 'Association of Pharmaceutical Producers of Nepal (APPON)',
    publish_date: 'December 17, 2026',
    urgent: 0,
    image: '/images/hero-lab.jpg',
    excerpt: 'Local production of the paediatric antibiotic formulation is expected to improve supply reliability and reduce lead times.',
    full_content: `Two domestic formulation facilities have begun commercial production of amoxicillin dispersible tablets manufactured under WHO prequalification standards.

## Product and supply impact
- The paediatric formulation is designed for rapid dispersion in water.
- Production follows validated stability and quality control protocols.
- Output is expected to support public health supply programmes and export orders.
- Local manufacturing reduces lead times during seasonal antibiotic demand.

Manufacturers said raw material qualification and packaging serialization are being completed in alignment with DDA requirements.`,
    author: 'Industrial Correspondent',
    comments_count: 0,
    show_on_home: 1,
    display_order: 18,
    is_active: 1,
  },
  {
    ref_no: 'NPC/INT/2026-22',
    title: 'Interview: NPC Registrar on Digital Registration and Pharmacy Workforce Planning',
    category: 'Exclusive Interview',
    authority: 'Nepal Pharmacy Council (NPC)',
    publish_date: 'December 18, 2026',
    urgent: 0,
    image: '/images/news-interview.jpg',
    excerpt: 'The NPC Registrar outlines plans for digital licensing, examination security, and a live registry of pharmacy professionals.',
    full_content: `In an interview with Nepal Pharma Times, the Registrar of the Nepal Pharmacy Council (NPC) discussed the shift toward digital registration, examination reforms, and long-term workforce planning.

## Key priorities outlined
- Online submission and verification of licensing and renewal documents.
- Strengthening examination security and candidate support systems.
- Expanding continuing professional development for practicing pharmacists.
- Building a live database of registered professionals by province and sector.

The Registrar said the Council is also working with academic institutions to align internship standards with evolving hospital and industry needs.`,
    author: 'B. K. Sharma',
    comments_count: 0,
    show_on_home: 1,
    display_order: 19,
    is_active: 1,
  },
  {
    ref_no: 'DDA/QA/2026-126',
    title: 'Kathmandu Hosts South Asian Summit on Pharmaceutical Quality Assurance',
    category: 'Workshops & Events',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 19, 2026',
    urgent: 0,
    image: '/images/news-workshop.jpg',
    excerpt: 'Quality leaders from five countries are meeting in Kathmandu to discuss data integrity, nitrosamine risk, and GMP inspection readiness.',
    full_content: `Quality assurance leaders from Nepal, India, Bangladesh, Sri Lanka, and Bhutan are meeting in Kathmandu for a two-day regional summit on pharmaceutical laboratory and manufacturing quality.

## Summit agenda
- Data integrity and audit trail review in quality control laboratories.
- Nitrosamine risk assessment and nitrosamine testing strategies.
- Validation of analytical methods for complex formulations.
- Mutual recognition of laboratory testing and inspection practices.

The event includes technical workshops on chromatography troubleshooting, deviation investigations, and WHO-GMP inspection readiness.`,
    author: 'NPT Events Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 20,
    is_active: 1,
  },
  {
    ref_no: 'DDA/COLD/2083-12',
    title: 'DDA Issues Cold-Chain Transport Guidelines for Insulin and Biological Products',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 20, 2026',
    urgent: 0,
    image: '/images/news-price-cap.jpg',
    excerpt: 'New guidance covers validated packaging, continuous temperature logging, and excursion procedures for temperature-sensitive medicines.',
    full_content: `The Department of Drug Administration (DDA) has issued guidance for the transport and last-mile delivery of insulin, vaccines, and other temperature-sensitive biological products.

## Cold-chain requirements
- Validated temperature-controlled packaging with qualified coolant packs.
- Continuous temperature logging from dispatch to delivery.
- Written procedures for handling excursions and notifying consignees.
- Trained personnel and maintenance records for refrigerated vehicles and storage units.

The guidance applies to manufacturers, importers, distributors, and licensed pharmacies that transport biological medicines.`,
    author: 'Regulatory Affairs Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 21,
    is_active: 1,
  },
  {
    ref_no: 'MOHP/PR/2083-15',
    title: 'Government Caps Prices of 32 Cardiovascular and Antidiabetic Medicines',
    category: 'Pricing & Policy',
    authority: 'Ministry of Health and Population (MoHP)',
    publish_date: 'December 21, 2026',
    urgent: 1,
    image: '/images/news-price-cap.jpg',
    excerpt: 'Maximum retail prices have been fixed for selected cardiovascular and antidiabetic medicines, with a 30-day compliance window.',
    full_content: `The Ministry of Health and Population (MoHP) has fixed maximum retail prices for 32 commonly prescribed cardiovascular and antidiabetic medicines.

## Medicines affected
- Selected strengths of amlodipine, losartan, and telmisartan combinations.
- Metformin, gliclazide, and sitagliptin oral products.
- Selected insulin presentations and cardiovascular injectables.
- Products listed in the updated national price schedule.

Retailers and distributors must update shelf labels and billing systems within 30 days. Monitoring teams will verify compliance at wholesalers, hospitals, and community pharmacies.`,
    author: 'Health Economics Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 22,
    is_active: 1,
  },
  {
    ref_no: 'NML/QC/2026-09',
    title: 'National Medicines Laboratory Validates Rapid Testing Method for Pediatric Liquid Antibiotics',
    category: 'Industry News',
    authority: 'National Medicines Laboratory (NML)',
    publish_date: 'December 22, 2026',
    urgent: 0,
    image: '/images/hero-lab.jpg',
    excerpt: 'The validated screening method speeds up detection of undeclared antimicrobials and impurities in paediatric oral liquids.',
    full_content: `The National Medicines Laboratory (NML) has validated a rapid chromatographic screening method for detecting undeclared antimicrobials and impurities in paediatric liquid dosage forms.

## Laboratory application
- Faster pre-screening of oral suspensions and syrups submitted for quality investigation.
- Improved detection of suspect raw material substitutions.
- Reduced turnaround time for high-priority public health samples.
- Confirmation of suspect results through full pharmacopoeial methods.

NML said the method will support routine market surveillance and post-market testing without replacing confirmatory analysis.`,
    author: 'Quality Science Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 23,
    is_active: 1,
  },
  {
    ref_no: 'NPC/CPE/2026-48',
    title: 'NPC Launches Mandatory CPE Portal for Pharmacist License Renewal',
    category: 'NPC Circulars',
    authority: 'Nepal Pharmacy Council (NPC)',
    publish_date: 'December 23, 2026',
    urgent: 0,
    image: '/images/news-workshop.jpg',
    excerpt: 'The new digital portal tracks continuing pharmacy education credits, certificates, and renewal requirements for registered pharmacists.',
    full_content: `The Nepal Pharmacy Council (NPC) has launched a digital Continuing Pharmacy Education (CPE) portal for license renewal and professional development records.

## Portal functions
- Registration for accredited workshops, seminars, and online courses.
- Automatic credit tracking linked to each pharmacist’s registration number.
- Secure upload of certificates and renewal supporting documents.
- Notifications for CPE deadlines and renewal windows.

The Council said a minimum number of CPE credits will be required for renewal from the next cycle. Pharmacists are advised to verify their profile details before submitting credits.`,
    author: 'NPC Secretariat',
    comments_count: 0,
    show_on_home: 1,
    display_order: 24,
    is_active: 1,
  },
  {
    ref_no: 'DDA/GMP/2026-102',
    title: 'Nepal Expands WHO-GMP Certification to 12 Additional Formulation Units',
    category: 'Industry News',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 24, 2026',
    urgent: 0,
    image: '/images/hero-lab.jpg',
    excerpt: 'Newly certified facilities cover tablets, capsules, oral liquids, and external preparations following a nationwide inspection cycle.',
    full_content: `The Department of Drug Administration (DDA) has issued WHO-GMP compliance certificates to 12 additional formulation units following a nationwide inspection cycle.

## Inspection highlights
- Newly certified sites cover tablets, capsules, oral liquids, and external preparations.
- Audits reviewed HVAC qualification, water systems, batch records, and quality control data.
- Several units upgraded automated packaging and environmental monitoring systems.
- Follow-up surveillance audits are scheduled within six months.

DDA said the expanded certification base strengthens domestic supply reliability and supports exporters pursuing regulated markets.`,
    author: 'Industrial Correspondent',
    comments_count: 0,
    show_on_home: 1,
    display_order: 25,
    is_active: 1,
  },
  {
    ref_no: 'DDA/PV/2083-24',
    title: 'DDA Tightens Pharmacovigilance Reporting Deadlines for Marketing Authorization Holders',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 25, 2026',
    urgent: 0,
    image: '/images/news-price-cap.jpg',
    excerpt: 'Marketing authorization holders must meet shorter timelines for serious adverse reaction reports and periodic safety updates.',
    full_content: `The Department of Drug Administration (DDA) has tightened reporting deadlines for marketing authorization holders submitting adverse drug reaction reports and periodic safety updates.

## Reporting expectations
- Serious adverse reactions must be submitted within the shortened review window.
- Follow-up information should be linked to the original case reference.
- Periodic benefit-risk evaluation reports must include local and international data.
- Product information updates should be proposed where new safety signals emerge.

DDA said timely reporting is essential for evidence-based regulatory action and public safety communication.`,
    author: 'Pharmacovigilance Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 26,
    is_active: 1,
  },
  {
    ref_no: 'MOHP/EDL/2083-04',
    title: 'MoHP Revises National List of Essential Medicines, Adds 18 Formulations',
    category: 'Pricing & Policy',
    authority: 'Ministry of Health and Population (MoHP)',
    publish_date: 'December 26, 2026',
    urgent: 1,
    image: '/images/news-interview.jpg',
    excerpt: 'The revised essential medicines list adds paediatric-friendly and fixed-dose formulations and updates guidance for priority therapies.',
    full_content: `The Ministry of Health and Population (MoHP) has revised the National List of Essential Medicines, adding 18 formulations and updating therapeutic notes for several existing products.

## Key changes
- Additional paediatric-friendly and fixed-dose combination formulations.
- Expanded access to selected cardiovascular, diabetes, and mental health medicines.
- Updated notes on antimicrobial use and prescription requirements.
- Clearer guidance for procurement and reimbursement planning.

The revised list will guide public hospital formularies, procurement agencies, and local manufacturers producing priority medicines for the national market.`,
    author: 'Health Policy Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 27,
    is_active: 1,
  },
  {
    ref_no: 'NPC/EXAM/2083-03',
    title: 'NPC Opens 25th Pharmacist Licensing Examination Registration with Revised Checklist',
    category: 'NPC Circulars',
    authority: 'Nepal Pharmacy Council (NPC)',
    publish_date: 'December 27, 2026',
    urgent: 0,
    image: '/images/hero-lab.jpg',
    excerpt: 'Eligible graduates can now apply for the 25th licensing examination using the updated online form and document checklist.',
    full_content: `The Nepal Pharmacy Council (NPC) has opened registration for the 25th Pharmacist and Assistant Pharmacist Licensing Examination with a revised document checklist.

## Application requirements
- Completed online application and recent photograph.
- Academic transcripts and equivalence certificate where applicable.
- Internship completion record and good conduct declaration.
- Citizenship or identity document and prescribed examination fee.

Candidates should verify all details before the deadline. The Council will publish the examination centre, admit card schedule, and model instructions through its official notice board.`,
    author: 'NPC Exam Board',
    comments_count: 0,
    show_on_home: 1,
    display_order: 28,
    is_active: 1,
  },
  {
    ref_no: 'DDA/SER/2083-07',
    title: 'DDA Mandates 2D DataMatrix Serialization on Secondary Packaging from Magh 2083',
    category: 'DDA Directives',
    authority: 'Department of Drug Administration (DDA)',
    publish_date: 'December 28, 2026',
    urgent: 1,
    image: '/images/news-price-cap.jpg',
    excerpt: 'All registered finished medicines must carry GS1-compliant DataMatrix codes with batch, expiry, and serial data on secondary cartons.',
    full_content: `The Department of Drug Administration (DDA) has mandated GS1-compliant 2D DataMatrix serialization on secondary packaging of all registered finished medicines from Magh 2083.

## Serialization requirements
- Unique product code, batch number, expiry date, and serial identifier on each carton.
- Aggregation data for shipper cartons where required by the supply chain.
- Verification at packaging lines before release to market.
- Retention of serialization records for regulatory traceability.

Manufacturers and importers are expected to complete line upgrades and data-sharing arrangements before the deadline. DDA will phase in market verification through designated inspection teams.`,
    author: 'Regulatory Affairs Desk',
    comments_count: 0,
    show_on_home: 1,
    display_order: 29,
    is_active: 1,
  },
];

export const seedJobs = [
  {
    title: 'Quality Assurance (QA) Officer',
    company: 'Deurali-Janta Remedies Pvt. Ltd. (DJPL)',
    department: 'Quality Assurance',
    location: 'Dhapasi, Kathmandu',
    job_type: 'Full Time',
    salary: 'NPR 45,000 - 60,000 / month',
    experience: '2-4 Years in WHO-GMP plant',
    qualification: 'B.Pharm / M.Pharm with valid NPC registration',
    deadline: 'November 18, 2026',
    openings: 2,
    description: "Deurali-Janta Remedies, one of Nepal's pioneering WHO-GMP certified pharmaceutical manufacturers, is seeking a motivated QA Officer to oversee dossier review, change controls, and regulatory audit compliance.",
    responsibilities: [
      'Review and approve Master Formula Records (MFR) and executed Batch Manufacturing Records (BMR).',
      'Lead investigation of Out of Specification (OOS) and Out of Trend (OOT) analytical reports.',
      'Manage site Change Control procedures, CAPA lifecycle, and deviation management workflows.',
      'Facilitate DDA regulatory audit preparations and internal self-inspection rounds.',
    ],
    requirements: [
      'B.Pharm or M.Pharm degree from a recognized university.',
      'Registered with Nepal Pharmacy Council (NPC).',
      'Thorough understanding of WHO-GMP guidelines, HVAC qualification, and data integrity principles.',
    ],
    show_in_sidebar: 1,
    display_order: 1,
    is_active: 1,
  },
  {
    title: 'Quality Control (QC) Analytical Chemist',
    company: 'Quest Pharmaceuticals Pvt. Ltd.',
    department: 'Quality Control / Analytical',
    location: 'Chhatapipra, Birgunj Corridor, Bara',
    job_type: 'Full Time',
    salary: 'NPR 40,000 - 55,000 / month + Accommodation',
    experience: '1-3 Years in HPLC / Dissolution Testing',
    qualification: 'B.Pharm or M.Sc in Chemistry',
    deadline: 'November 22, 2026',
    openings: 3,
    description: 'Quest Pharmaceuticals, a leader in cardiovascular and neuropsychiatric formulations, invites applications for QC Analytical Chemists proficient in modern instrumental chromatography.',
    responsibilities: [
      'Perform assay and related substances testing on raw materials and finished tablets using HPLC (Waters / Shimadzu).',
      'Execute automated multi-stage dissolution profiling for solid oral dosages.',
      'Conduct accelerated and real-time stability chamber sample pulls and analytical reporting (Zone IVb).',
      'Maintain 21 CFR Part 11 compliant chromatography data systems.',
    ],
    requirements: [
      'B.Pharm or M.Sc Chemistry with valid NPC or professional council credentials.',
      'Demonstrated hands-on competence on HPLC, UV-Vis Spectrophotometer, and Karl Fischer titrator.',
      'Willingness to work in Birgunj manufacturing facility with subsidized company accommodation.',
    ],
    show_in_sidebar: 1,
    display_order: 2,
    is_active: 1,
  },
  {
    title: 'Regulatory Affairs Specialist',
    company: 'Asian Pharmaceuticals Pvt. Ltd.',
    department: 'Regulatory Affairs & Licensing',
    location: 'Corporate Office, Kathmandu / Factory, Rupandehi',
    job_type: 'Full Time',
    salary: 'NPR 55,000 - 75,000 / month',
    experience: '3-5 Years in DDA Dossier Submissions',
    qualification: 'B.Pharm / M.Pharm with DDA regulatory exposure',
    deadline: 'November 25, 2026',
    openings: 1,
    description: 'Asian Pharmaceuticals seeks an experienced Regulatory Affairs Specialist to spearhead product license renewals, new product registrations, and technical gazette submissions with DDA.',
    responsibilities: [
      'Compile CTD/ACTD dossiers for new drug product registrations with the Department of Drug Administration.',
      'Coordinate with R&D and QC to assemble stability data, validation protocols, and batch analysis certificates.',
      'Liaise with DDA officials regarding Drug Advisory Committee (DAC) approvals and packaging label clearance.',
      'Oversee pharmacovigilance adverse reaction reporting and post-marketing surveillance reports.',
    ],
    requirements: [
      'B.Pharm or M.Pharm with at least 3 years in pharmaceutical regulatory affairs in Nepal.',
      'Deep familiarity with Drug Act 2035, Drug Registration Regulations 2038, and DDA circulars.',
      'Exceptional English technical writing and cross-functional communication abilities.',
    ],
    show_in_sidebar: 1,
    display_order: 3,
    is_active: 1,
  },
  {
    title: 'Production Chemist (Solid Orals & Liquids)',
    company: 'National Healthcare Pvt. Ltd.',
    department: 'Manufacturing Operations',
    location: 'Birgunj, Parsa',
    job_type: 'Full Time',
    salary: 'NPR 38,000 - 50,000 / month',
    experience: '1-3 Years in Granulation / Compression',
    qualification: 'B.Pharm with valid NPC registration',
    deadline: 'November 20, 2026',
    openings: 2,
    description: 'National Healthcare, a major exporter and domestic supplier of generic formulations, is recruiting Production Chemists for high-speed tablet compression and liquid syrup processing lines.',
    responsibilities: [
      'Supervise daily batch dispensing, rapid mixer granulation (RMG), fluid bed drying (FBD), and rotary compression.',
      'Ensure online batch manufacturing record entries and reconcile yields across processing stages.',
      'Maintain line clearance, room differential pressures, and particulate hygiene standards in ISO Class 8 corridors.',
      'Train machine operators on GMP hygiene, personal protective equipment, and machine cleaning SOPs.',
    ],
    requirements: [
      'B.Pharm degree from a recognized institution with NPC license.',
      'Strong process orientation, shift-management capability, and mechanical troubleshooting familiarity.',
    ],
    show_in_sidebar: 1,
    display_order: 4,
    is_active: 1,
  },
  {
    title: 'Hospital Clinical Pharmacist',
    company: 'Kathmandu Valley Hospital Network',
    department: 'Inpatient & Clinical Pharmacy',
    location: 'Kathmandu / Lalitpur',
    job_type: 'Full Time',
    salary: 'NPR 42,000 - 58,000 / month',
    experience: '1-2 Years Hospital Dispensing / Clinical Rounds',
    qualification: 'Doctor of Pharmacy (Pharm.D) or B.Pharm with hospital internship',
    deadline: 'November 30, 2026',
    openings: 2,
    description: 'Prominent tertiary-care teaching hospital network in Kathmandu Valley is hiring clinical pharmacists to support bedside medication therapy management and oncology dispensing.',
    responsibilities: [
      'Review physician medication orders for drug-drug interactions, contraindications, and organ clearance adjustments.',
      'Provide discharge medication counseling to cardiology and endocrinology inpatients.',
      'Manage satellite pharmacy stock, emergency crash-cart reconciliations, and narcotic vault security.',
      'Participate in the Hospital Pharmacy and Therapeutic Committee (PTC) antimicrobial stewardship meetings.',
    ],
    requirements: [
      'Pharm.D or B.Pharm with clinical internship from an NPC-accredited university.',
      'Active Pharmacist registration certificate with the Nepal Pharmacy Council.',
    ],
    show_in_sidebar: 1,
    display_order: 5,
    is_active: 1,
  },
  {
    title: 'Microbiologist (Cleanroom Environmental Monitoring)',
    company: 'Nepal Pharmaceuticals Laboratory (NPL) Pvt. Ltd.',
    department: 'Microbiology Section',
    location: 'Birganj, Parsa',
    job_type: 'Full Time',
    salary: 'NPR 35,000 - 48,000 / month',
    experience: '1-3 Years in Pharma Microbiology',
    qualification: 'M.Sc in Microbiology or B.Pharm',
    deadline: 'December 05, 2026',
    openings: 1,
    description: 'NPL, one of the oldest and largest national pharmaceutical manufacturers, seeks an experienced Microbiologist for sterile water testing, microbial limit testing (MLT), and sterility validation.',
    responsibilities: [
      'Perform daily passive air settling plates, active air sampling, and swab testing in cleanroom zones.',
      'Execute bioburden testing, Total Viable Aerobic Count, and pathogen screening (E. coli, Salmonella, P. aeruginosa).',
      'Validate autoclaves and depyrogenation tunnels using biological indicators (Bacillus stearothermophilus).',
      'Maintain culture reference strains, media preparation logs, and growth promotion tests.',
    ],
    requirements: [
      'M.Sc Microbiology or B.Pharm with specialized coursework in pharmaceutical microbiology.',
      'Hands-on expertise in laminar airflow operation, membrane filtration, and cleanroom sanitization protocols.',
    ],
    show_in_sidebar: 0,
    display_order: 6,
    is_active: 1,
  },
];

export const seedStudyMaterials = [
  {
    slug: 'syllabus-diploma',
    tab_label: 'Diploma Syllabus',
    tab_sub: 'CTEVT 3-Year',
    title: 'Diploma in Pharmacy Syllabus (CTEVT)',
    subtitle: 'Council for Technical Education and Vocational Training (CTEVT) - 3-Year Curriculum',
    badge: 'Diploma Level',
    overview: 'The Diploma in Pharmacy curriculum prepares competent pharmacy technicians to work in community pharmacies, hospital pharmacies, drug dispensing centers, and pharmaceutical industries across Nepal. Approved by the Nepal Pharmacy Council (NPC).',
    sections: [
      {
        heading: 'First Year (Foundational Sciences)',
        items: [
          'Physics, Chemistry, and Biology (Zoology & Botany)',
          'Anatomy and Physiology with histology basics',
          'Social Pharmacy & Community Health Promotion',
          'English & Nepali Communication Skills',
        ],
      },
      {
        heading: 'Second Year (Core Pharmaceutical Sciences)',
        items: [
          'Pharmaceutics I (Dosage Form Technology & Dispensing)',
          'Pharmacology & Toxicology I (Systemic Pharmacodynamics)',
          'Pharmaceutical Chemistry I (Inorganic & Organic medicinal agents)',
          'Pharmacognosy (Medicinal Plants of Nepal & crude drug extraction)',
          'Biochemistry & Clinical Pathology',
        ],
      },
      {
        heading: 'Third Year (Applied & Clinical Practice)',
        items: [
          'Pharmaceutics II (Hospital, Clinical & Industrial Pharmacy)',
          'Pharmacology II & Chemotherapeutic Agents',
          'Pharmaceutical Jurisprudence & Drug Regulatory Acts of Nepal',
          'Drug Store Management & Inventory Accounting',
          '3 Months Mandatory Hospital & Community Pharmacy Internship',
        ],
      },
    ],
    downloads: [
      { title: 'CTEVT Diploma in Pharmacy Complete Syllabus PDF', size: '2.4 MB', url: '' },
      { title: 'Nepal Pharmacy Council (NPC) Level 4 Licensing Model Questions', size: '1.1 MB', url: '' },
    ],
    display_order: 1,
  },
  {
    slug: 'syllabus-bachelor',
    tab_label: 'Bachelor (B.Pharm)',
    tab_sub: '4-Year University',
    title: 'Bachelor of Pharmacy (B.Pharm) Syllabus',
    subtitle: 'Comprehensive 4-Year (8 Semesters) University Curriculum (TU, KU, PU, PoU)',
    badge: 'Bachelor Level (B.Pharm)',
    overview: 'Standardized undergraduate curriculum across Nepalese Universities (Tribhuvan University, Kathmandu University, Pokhara University, and Purbanchal University) recognized by the Nepal Pharmacy Council and international regulatory bodies.',
    sections: [
      {
        heading: 'Years 1 & 2: Fundamentals & Drug Action',
        items: [
          'Semester I: Remedial Maths/Biology, Pharmaceutical Chemistry I (Inorganic), Human Anatomy & Physiology I',
          'Semester II: Pharmaceutical Organic Chemistry I, Physical Pharmaceutics I, Biochemistry, Pathophysiology',
          'Semester III: Pharmaceutical Microbiology, Pharmaceutical Engineering, Physical Pharmaceutics II',
          'Semester IV: Medicinal Chemistry I, Pharmacology I (General & ANS), Pharmacognosy & Phytochemistry I',
        ],
      },
      {
        heading: 'Years 3 & 4: Advanced Formulations & Clinical Practice',
        items: [
          'Semester V: Medicinal Chemistry II, Pharmacology II (CNS, CVS, Renal), Industrial Pharmacy I',
          'Semester VI: Medicinal Chemistry III, Pharmacology III (Chemotherapy), Biopharmaceutics & Pharmacokinetics',
          'Semester VII: Instrumental Methods of Chemical Analysis (HPLC, UV-Vis, GC), Pharmacy Practice & Jurisprudence, Novel Drug Delivery Systems',
          'Semester VIII: Biostatistics & Research Methodology, Social & Preventive Pharmacy, Hospital Internship & Project Defense',
        ],
      },
    ],
    downloads: [
      { title: 'TU Institute of Medicine (IOM) B.Pharm Syllabus', size: '3.2 MB', url: '' },
      { title: 'KU Department of Pharmacy 4-Year B.Pharm Scheme', size: '2.8 MB', url: '' },
      { title: 'Pokhara University (PoU) B.Pharm Academic Regulations', size: '2.1 MB', url: '' },
    ],
    display_order: 2,
  },
  {
    slug: 'medicine-info',
    tab_label: 'Medicine Informations',
    tab_sub: 'Formulary & Drugs',
    title: 'Medicine Informations & Nepalese Formulary',
    subtitle: 'National Medicines List, Standard Treatment Guidelines & Clinical Monograph Desk',
    badge: 'Clinical Drug Resource',
    overview: 'Official clinical repository incorporating the National List of Essential Medicines Nepal (7th Revision), Department of Drug Administration (DDA) approved monographs, OTC classification, and pharmacovigilance bulletins.',
    sections: [
      {
        heading: 'National Essential Medicines Classification',
        items: [
          'Category A (Free Health Services): 98 essential medications provided free at primary health centers & district hospitals.',
          'Cardiovascular & Antihypertensive Agents: Amlodipine, Losartan, Enalapril, Atenolol dosage guidelines.',
          'Anti-infectives & Antimicrobial Stewardship: Reserve, Watch, and Access (AWaRe) guidelines for antibiotic prescribing in Nepal.',
          'Endocrine & Metabolic: Metformin, Glimepiride, Human Insulins handling and cold storage protocols.',
        ],
      },
      {
        heading: 'Adverse Drug Reaction (ADR) Reporting (DDA Vigiflow)',
        items: [
          'National Pharmacovigilance Center, DDA Bijulibazar, Kathmandu reporting protocol.',
          'Yellow form reporting criteria for unexpected drug reactions and suspected counterfeit lots.',
          'Proper storage guidelines for tropical temperature zones (Zone IVb: 30°C / 75% RH) in Nepal.',
        ],
      },
    ],
    downloads: [
      { title: 'DDA National List of Essential Medicines (7th Revision)', size: '4.1 MB', url: '' },
      { title: 'Standard Treatment Guidelines for District Hospitals Nepal', size: '5.6 MB', url: '' },
    ],
    display_order: 3,
  },
  {
    slug: 'jurisprudence',
    tab_label: 'Jurisprudence (Acts)',
    tab_sub: 'Laws & DDA Codes',
    title: 'Pharmaceutical Jurisprudence & Acts in Nepal',
    subtitle: 'Statutory Acts, Regulations, Good Manufacturing Guidelines & NPC Codes of Conduct',
    badge: 'Legal & Regulatory',
    overview: 'Compilation of statutes and regulatory enactments that govern the manufacturing, import, export, quality testing, sales, and professional dispensing of pharmaceuticals in the Federal Democratic Republic of Nepal.',
    sections: [
      {
        heading: 'Primary Acts & Regulations',
        items: [
          'Drug Act 2035 (1978 A.D.): Fundamental legislation defining drug categories, licensing, prohibition of adulteration, and penalties.',
          'Drug Registration Regulation 2038 (1981 A.D.): Criteria for commercial manufacturing licensing and product marketing authorization.',
          'Drug Standard Regulation 2043 (1986 A.D.): Establishment of National Medicines Laboratory (NML) testing protocols.',
          'National Drug Policy 2051 (1995 A.D.): Objectives of achieving self-reliance in life-saving drugs and rational drug use.',
        ],
      },
      {
        heading: 'Professional Council & Good Practices',
        items: [
          'Nepal Pharmacy Council Act 2057 (2000 A.D.): Professional pharmacist registration, code of conduct, and disciplinary actions.',
          'Good Manufacturing Practice (GMP) Guidelines Nepal (DDA 2026 update based on WHO TRS 986).',
          'Good Pharmacy Practice (GPP) Codes for Community and Hospital Pharmacies.',
        ],
      },
    ],
    downloads: [
      { title: 'Drug Act 2035 (Original Nepali Gazette & English Translation)', size: '1.9 MB', url: '' },
      { title: 'Nepal Pharmacy Council Act 2057 & Code of Ethics', size: '1.4 MB', url: '' },
      { title: 'DDA GMP Certification Guidelines 2026', size: '2.7 MB', url: '' },
    ],
    display_order: 4,
  },
  {
    slug: 'colleges',
    tab_label: 'Pharmacy Colleges',
    tab_sub: 'Accredited Institutes',
    title: 'Accredited Pharmacy Colleges in Nepal',
    subtitle: 'Directory of Institutions offering B.Pharm, M.Pharm, Pharm.D and Diploma in Nepal',
    badge: 'Academic Directory',
    overview: 'Comprehensive directory of educational institutions recognized by the Nepal Pharmacy Council (NPC) and affiliated with national universities and CTEVT.',
    sections: [
      {
        heading: 'Tribhuvan University (TU) Affiliated Institutions',
        items: [
          'Institute of Medicine (IOM), Maharajgunj Medical Campus, Kathmandu (B.Pharm, M.Pharm)',
          'National Model College for Advanced Learning (NMCAL), Lalitpur (B.Pharm, M.Pharm)',
          'Manmohan Memorial Institute of Health Sciences, Sohte, Kathmandu (B.Pharm, M.Pharm)',
          'Universal College of Medical Sciences (UCMS), Bhairahawa, Rupandehi (B.Pharm)',
          'Chitwan Medical College (CMC), Bharatpur, Chitwan (B.Pharm, M.Pharm)',
        ],
      },
      {
        heading: 'Kathmandu University (KU)',
        items: [
          'Department of Pharmacy, School of Science, KU Main Campus, Dhulikhel, Kavre (B.Pharm, M.Pharm in Industrial & Clinical, Pharm.D post-baccalaureate)',
        ],
      },
      {
        heading: 'Pokhara University (PoU) Affiliated Institutions',
        items: [
          'School of Health and Allied Sciences, PoU Central Campus, Dhungepatan, Pokhara',
          'Nobel College, Sinamangal, Kathmandu (B.Pharm)',
          'Hope International College, Satdobato, Lalitpur (B.Pharm)',
          'Pokhara Engineering & Health Science College, Pokhara (B.Pharm)',
          'CiST College, New Baneshwor, Kathmandu (B.Pharm, M.Pharm)',
        ],
      },
      {
        heading: 'Purbanchal University & CTEVT Colleges',
        items: [
          'Purbanchal University School of Health Sciences, Gothgaun, Morang',
          'Asian College for Advance Studies, Lalitpur',
          'Kantipur Academy of Health Science, Tinkune, Kathmandu',
          'Over 65 CTEVT-affiliated polytechnics offering 3-Year Diploma in Pharmacy across all 7 Provinces.',
        ],
      },
    ],
    downloads: [
      { title: 'NPC Official List of Recognized Pharmacy Colleges 2026', size: '1.5 MB', url: '' },
    ],
    display_order: 5,
  },
];

export const seedColleges = [
  {
    name: 'Institute of Medicine (IOM), Maharajgunj Medical Campus',
    university: 'Tribhuvan University (TU)',
    college_type: 'Constituent Medical Campus',
    location: 'Maharajgunj, Kathmandu, Bagmati Province',
    established: '1972 (Pharmacy Program: 2000)',
    degrees: ['B.Pharm (4 Years)', 'M.Pharm in Clinical Pharmacy (2 Years)', 'Ph.D'],
    intake_seats: '30 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council (NPC) & Medical Education Commission (MEC)',
    highlights: 'The premier and oldest public health institution in Nepal, attached to Tribhuvan University Teaching Hospital (TUTH). Top ranking in national MEC common entrance.',
    display_order: 1,
    is_active: 1,
  },
  {
    name: 'Department of Pharmacy, School of Science, Kathmandu University',
    university: 'Kathmandu University (KU)',
    college_type: 'Autonomous University Campus',
    location: 'Dhulikhel, Kavrepalanchok, Bagmati Province',
    established: '1994',
    degrees: ['B.Pharm (4 Years)', 'M.Pharm in Industrial Pharmacy', 'M.Pharm in Clinical Pharmacy', 'Pharm.D (Post-Baccalaureate)', 'Ph.D'],
    intake_seats: '60 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council (NPC) & International Pharmacy Associations',
    highlights: 'Pioneered modern degree-level pharmacy education in Nepal in 1994. World-class analytical instrument labs (HPLC, FTIR, GC-MS) and vibrant R&D collaborations.',
    display_order: 2,
    is_active: 1,
  },
  {
    name: 'School of Health and Allied Sciences, Pokhara University',
    university: 'Pokhara University (PoU)',
    college_type: 'Constituent Campus',
    location: 'Dhungepatan, Pokhara, Gandaki Province',
    established: '2001',
    degrees: ['B.Pharm (4 Years)', 'M.Pharm in Natural Product Chemistry', 'M.Pharm in Clinical Pharmacy'],
    intake_seats: '40 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council (NPC)',
    highlights: 'Leading center for natural medicinal plant research in western Nepal with direct access to Himalayan botanical diversity and active phytochemistry laboratories.',
    display_order: 3,
    is_active: 1,
  },
  {
    name: 'Manmohan Memorial Institute of Health Sciences (MMIHS)',
    university: 'Tribhuvan University (TU Affiliated)',
    college_type: 'Community Health Institution',
    location: 'Sohte, Solteemode, Kathmandu',
    established: '2007',
    degrees: ['B.Pharm (4 Years)', 'M.Pharm (2 Years)'],
    intake_seats: '40 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council & TU',
    highlights: 'Equipped with specialized pharmaceutical formulation pilot plant, medicinal chemistry labs, and attached teaching hospital for clinical clerkships.',
    display_order: 4,
    is_active: 1,
  },
  {
    name: 'Chitwan Medical College (CMC)',
    university: 'Tribhuvan University (TU Affiliated)',
    college_type: 'Private Medical College',
    location: 'Bharatpur, Chitwan, Bagmati Province',
    established: '2006',
    degrees: ['B.Pharm (4 Years)', 'M.Pharm in Clinical Pharmacy'],
    intake_seats: '40 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council',
    highlights: "Located at the heart of Nepal's pharmaceutical manufacturing and healthcare corridor in Chitwan. 750-bed teaching hospital provides rich inpatient clinical experience.",
    display_order: 5,
    is_active: 1,
  },
  {
    name: 'Universal College of Medical Sciences (UCMS)',
    university: 'Tribhuvan University (TU Affiliated)',
    college_type: 'Private Medical College',
    location: 'Ranigaon, Bhairahawa, Rupandehi, Lumbini Province',
    established: '1998',
    degrees: ['B.Pharm (4 Years)'],
    intake_seats: '40 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council',
    highlights: 'Strategic location near the Bhairahawa industrial zone. Close internship integration with domestic pharmaceutical manufacturing facilities in Rupandehi and Nawalparasi.',
    display_order: 6,
    is_active: 1,
  },
  {
    name: 'Nobel College',
    university: 'Pokhara University (PoU Affiliated)',
    college_type: 'Private Health College',
    location: 'Sinamangal, Kathmandu',
    established: '2001',
    degrees: ['B.Pharm (4 Years)'],
    intake_seats: '40 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council',
    highlights: 'Consistent top academic results in Pokhara University board examinations, active student research publication cell, and dedicated machine room facilities.',
    display_order: 7,
    is_active: 1,
  },
  {
    name: 'National Model College for Advanced Learning (NMCAL)',
    university: 'Tribhuvan University (TU Affiliated)',
    college_type: 'Private College',
    location: 'Naya Bato, Ring Road, Lalitpur',
    established: '2003',
    degrees: ['B.Pharm (4 Years)', 'M.Pharm in Clinical Pharmacy'],
    intake_seats: '40 Seats (B.Pharm)',
    recognition: 'Recognized by Nepal Pharmacy Council',
    highlights: 'Strong academic focus on industrial pharmaceutics, hospital clinical rotations at Patan Hospital and Bir Hospital, and active alumni across domestic pharma units.',
    display_order: 8,
    is_active: 1,
  },
];

export const seedSiteContents = {
  general: {
    siteName: 'Nepal Pharma Times',
    logoUrl: '/Nepal Pharma Times Logo.png',
    footerTagline: "Trusted journalism on Nepal's pharmaceutical sector — from regulatory gazettes to industry milestones.",
    footerAddress: 'Bijulibazar, Kathmandu, Nepal',
    footerEmail: 'info@nepalpharmatimes.com.np',
    footerPhone: '+977-1-4567890',
    footerSearchPlaceholder: 'Search...',
    copyrightText: '© 2026 Nepal Pharma Times. All rights reserved.',
    headerSocials: {
      facebook: 'https://facebook.com',
      tiktok: 'https://tiktok.com',
      youtube: 'https://youtube.com',
    },
    footerSocials: {
      facebook: 'https://facebook.com',
      youtube: 'https://youtube.com',
      linkedin: 'https://linkedin.com',
      x: 'https://twitter.com',
    },
  },
  home: {
    tickerLabel: 'Notice',
    servicesHeading: 'Essential Portals & Academic Services',
    hubCards: [
      { id: 'hub-1', icon: 'newspaper', title: 'News & Notice', desc: 'DDA price caps, circulars, NPC licensing announcements.', color: 'teal', actionType: 'page', target: 'News & Notice' },
      { id: 'hub-2', icon: 'graduation-cap', title: 'Diploma Syllabus', desc: 'CTEVT 3-Year Pharmacy curriculum and licensing guides.', color: 'teal', actionType: 'study', target: 'syllabus-diploma' },
      { id: 'hub-3', icon: 'book-open', title: 'Bachelor (B.Pharm)', desc: '4-Year 8-semester curriculum across TU, KU, PoU, and PU.', color: 'teal', actionType: 'study', target: 'syllabus-bachelor' },
      { id: 'hub-4', icon: 'pill', title: 'Medicine Informations', desc: 'National Essential Drugs List, Formulary, dosing & ADR.', color: 'green', actionType: 'study', target: 'medicine-info' },
      { id: 'hub-5', icon: 'scale', title: 'Jurisprudence', desc: 'Drug Act 2035, Drug Registration Regulation 2038, WHO-GMP.', color: 'indigo', actionType: 'study', target: 'jurisprudence' },
      { id: 'hub-6', icon: 'building', title: 'Pharmacy Colleges', desc: 'Accredited university campuses (IOM TU, KU, PoU) & CTEVT.', color: 'green', actionType: 'study', target: 'colleges' },
      { id: 'hub-7', icon: 'briefcase', title: 'Job Vacancy', desc: 'QA/QC, Production, Clinical Pharmacist & Regulatory openings.', color: 'amber', actionType: 'page', target: 'Job Vacancy' },
      { id: 'hub-8', icon: 'info', title: 'About Pharma Times', desc: 'Editorial mission, governance, history of pharmacy regulation.', color: 'teal', actionType: 'page', target: 'About' },
    ],
    updatesCol1Title: 'DDA & NPC Updates',
    updatesCol1Button: 'View All Updates',
    updatesCol1ArchiveTitle: 'All DDA & NPC Official Directives',
    updatesCol1ArchiveDesc: 'Comprehensive archive of regulatory circulars, blacklisted formulations, GMP audit schedules, and pricing notifications from Department of Drug Administration.',
    updatesCol2Title: 'Local Mfg. Spotlight',
    updatesCol2Button: 'View All Spotlight',
    updatesCol2ArchiveTitle: 'Local Manufacturing Spotlight Archive',
    updatesCol2ArchiveDesc: "In-depth profiles of Nepal's top pharmaceutical formulation units, cleanroom retrofitting progress, API backward integration, and quality assurance innovations.",
    updatesCol3Title: 'Research Papers',
    updatesCol3Button: 'View All Papers',
    researchSectionTitle: 'Research Papers',
    careerBoardTitle: 'Career Board',
    careerBoardSubtitle: 'Pharma jobs & global announcements',
    careerBoardButton: 'See All Jobs',
    categoryOrder: [
      'Pricing & Policy',
      'DDA Directives',
      'NPC Circulars',
      'Industry News',
      'Workshops & Events',
      'Exclusive Interview',
    ],
  },
  pages: {
    newsBadge: 'Official Press & Gazette Desk',
    newsTitle: 'News & Regulatory Notices',
    newsDescription: 'Verified regulatory circulars from the Department of Drug Administration (DDA), Nepal Pharmacy Council (NPC), Ministry of Health and Population (MoHP), and pharmaceutical industry developments.',
    newsSearchPlaceholder: 'Search by title, category, or authority...',
    studyBadge: 'Academic & Curriculum Repository',
    studyTitle: 'Pharmaceutical Study Materials',
    studyDescription: 'Official CTEVT and University curricula, National Drug Formulary monographs, pharmaceutical statutory acts (Drug Act 2035), and accredited pharmacy college directories across Nepal.',
    jobsBadge: 'Nepal Pharma Career Portal',
    jobsTitle: 'Pharmaceutical Career Openings',
    jobsDescription: 'Verified employment vacancies in WHO-GMP manufacturing plants, analytical testing laboratories, regulatory documentation cells, and clinical hospital pharmacies across Nepal.',
    jobsSearchPlaceholder: 'Search by role (QA/QC), company, city...',
    blogBadge: 'Editorial Perspectives & Deep Dives',
    blogTitle: 'Nepal Pharma Times Blog',
    blogDescription: 'In-depth commentary, career guidance for pharmacy students, regulatory analysis, and perspectives from Nepal’s pharmaceutical leaders.',
  },
  about: {
    portalName: 'Nepal Pharma Times',
    established: '2023',
    headquarters: 'Babarmahal / Bijulibazar (Pharma Regulatory Corridor), Kathmandu, Nepal',
    registration: 'Department of Information and Broadcasting (DOIB) & Ministry of Health and Population media register',
    heroBadge: 'Independent Pharmaceutical Journalism & Academic Portal',
    heroTitle: 'About Nepal Pharma Times',
    heroSubtitle: 'Nepal’s premier authoritative portal dedicated to pharmaceutical journalism, DDA regulatory tracking, academic syllabi dissemination, and industry career empowerment.',
    heroTags: ['Independent journalism', 'DDA & NPC tracking', 'Student-first resources'],
    quickFactLabels: {
      established: 'Established',
      headquarters: 'Headquarters',
      registration: 'Media Registration',
    },
    founderSpotlightLabel: 'Founder Spotlight',
    facebookButtonLabel: 'Connect on Facebook',
    instagramButtonLabel: 'Connect on Instagram',
    missionSectionTitle: 'Our Mission',
    visionSectionTitle: 'Our Vision',
    mission: "To serve as the definitive, credible, independent digital journalism and academic repository for Nepal's pharmaceutical sector, bridging regulatory oversight, technical innovations, professional education, and career development.",
    vision: 'An informed, self-reliant, quality-assured Nepalese healthcare ecosystem where every stakeholder—from student pharmacists to manufacturing leaders—has access to timely, factual, transparent intelligence.',
    founder: {
      name: 'Kaushal Kumar Yadav',
      role: 'Founder, Nepal Pharma Times',
      location: 'Ramdhuni-7, Sunsari, Nepal',
      phone: '+977 9825388045',
      phoneHref: 'tel:+9779825388045',
      email: '',
      facebook: 'https://web.facebook.com/KaushalEdiyar',
      instagram: '',
      initials: 'KKY',
      photoUrl: '/uploads/images/1798376120831-683249-maroon-suit-studio-portrait.png',
      quote: 'Building a bridge between pharmaceutical knowledge and the people who need it.',
      missionEyebrow: 'The person behind the mission',
      missionHeading: "A voice for Nepal's pharmaceutical community",
      bio: [
        "Kaushal Kumar Yadav is the founder of Nepal Pharma Times, a platform built to make Nepal's pharmaceutical sector easier to understand, follow, and participate in. His vision is simple: accurate regulatory news, academic resources, and career opportunities should be within reach of every pharmacy student, professional, and concerned citizen.",
        'From Ramdhuni-7 in Sunsari, Kaushal leads Nepal Pharma Times with a focus on independent journalism, timely DDA and NPC updates, and practical knowledge for the next generation of Nepali pharmacists. He believes that an informed pharmaceutical community is essential to safer medicines, stronger institutions, and better public health.',
      ],
      focus: [
        'Independent pharma journalism',
        'DDA & NPC updates',
        'Student-first knowledge',
      ],
    },
    pillarsSectionTitle: 'Four Foundational Pillars',
    corePillars: [
      {
        title: 'Regulatory Vigilance',
        desc: 'Instantaneous, verified reporting on circulars, gazettes, pricing mandates, and GMP inspection guidelines from the Department of Drug Administration (DDA) and Nepal Pharmacy Council (NPC).',
      },
      {
        title: 'Academic & Professional Excellence',
        desc: 'Centralized study materials, CTEVT Diploma and University B.Pharm curricula, model licensing test archives, and jurisprudence documents to support pharmacy students nationwide.',
      },
      {
        title: 'Domestic Industry Spotlight',
        desc: "Documenting Nepal's pharmaceutical manufacturing journey—advancements in automated blister packaging, cleanroom HVAC technology, backward API integration, and self-reliance.",
      },
      {
        title: 'Pharma Career Board',
        desc: 'Verified job listings connecting licensed pharmacists and analytical chemists with leading manufacturers, hospital networks, and research laboratories across all provinces.',
      },
    ],
    milestonesSectionTitle: 'Milestones in Nepalese Pharmaceutical Regulation & Education',
    milestonesIntro: 'A chronological factual progression of laws, councils, and academic institutions shaping pharmacy in Nepal.',
    historicalMilestones: [
      { year: '1972 (2029 B.S.)', event: 'Institute of Medicine (IOM) established under Tribhuvan University; foundational Certificate in Pharmacy program initiated.' },
      { year: '1978 (2035 B.S.)', event: 'Enactment of the landmark Drug Act 2035 (औषधी ऐन २०३५), the fundamental statutory framework governing pharmaceuticals in Nepal.' },
      { year: '1979 (2036 B.S.)', event: 'Establishment of the Department of Drug Administration (DDA) and National Medicines Laboratory (NML) under the Ministry of Health.' },
      { year: '1994 (2051 B.S.)', event: "Kathmandu University pioneers Nepal's first 4-Year Bachelor of Pharmacy (B.Pharm) degree program in Dhulikhel." },
      { year: '1995 (2051 B.S.)', event: 'Promulgation of the National Drug Policy 1995 with the historic objective of achieving self-reliance in essential finished medications.' },
      { year: '2000 (2057 B.S.)', event: 'Nepal Pharmacy Council Act 2057 enacted by parliament, establishing statutory registration and licensing exams for pharmacists.' },
      { year: '2007 (2064 B.S.)', event: 'Adoption of the National GMP Guidelines Nepal aligned with WHO Technical Report Series (TRS) standards.' },
      { year: '2026 (Present)', event: 'Over 80 domestic formulation facilities achieve 55%+ national market share in essential medicines, progressing toward full digital serialization.' },
    ],
    governanceSectionTitle: 'Editorial Governance & Integrity Standards',
    editorialGovernance: [
      { name: 'Senior Advisory Panel', role: 'Comprising veteran registered pharmacists, retired DDA chief drug inspectors, and university professors of pharmaceutics.' },
      { name: 'Editorial Integrity', role: '100% adherence to the Journalistic Code of Ethics, unbiased reporting free from commercial pharmaceutical endorsements.' },
      { name: 'Fact-Verification Protocol', role: 'All regulatory circulars and pricing mandates are authenticated directly against official gazettes before publication.' },
    ],
    contactInfo: {
      deskTitle: 'Editorial Secretariat',
      deskDescription: "Located in the heart of Kathmandu's pharmaceutical and regulatory district, connecting directly with DDA, NPC, and APPON.",
      address: 'Nepal Pharma Times Editorial Secretariat, Babarmahal-Bijulibazar Link, Kathmandu, Nepal',
      phone: '+977-1-4782910 / 4785420',
      email: 'editorial@nepalpharmatimes.com.np',
      regulatoryDesk: 'regulatory@nepalpharmatimes.com.np',
      careersDesk: 'careers@nepalpharmatimes.com.np',
      hours: 'Sunday – Friday: 9:00 AM – 5:30 PM (NPT)',
      deskFooterBadge: 'Department of Drug Administration Accredited Journalistic Desk',
      formTitle: 'Submit Press Release or Inquiry',
      formSubtitle: 'Have a gazette update, research publication, job listing, or inquiry for our editorial board?',
      infoLabels: {
        address: 'Physical Address',
        phone: 'Phone Hotline',
        emails: 'Official Emails',
        generalEmail: 'General',
        regulatoryEmail: 'Regulatory Desk',
        hours: 'Working Hours',
      },
      form: {
        nameLabel: 'Full Name *',
        emailLabel: 'Email Address *',
        organizationLabel: 'Institution / Industry',
        categoryLabel: 'Inquiry Category',
        messageLabel: 'Message or Press Release Summary *',
        namePlaceholder: 'Dr. / Pharmacist / Chemist',
        emailPlaceholder: 'name@organization.com.np',
        organizationPlaceholder: 'e.g. DDA, TU, Quest Pharma',
        messagePlaceholder: 'Provide detailed information, circular reference numbers, or message...',
        submitButtonText: 'Send to Editorial Desk',
        sendingButtonText: 'Sending...',
        inquiryOptions: [
          { value: 'Editorial Inquiry', label: 'Editorial & News Submission' },
          { value: 'Regulatory Gazette', label: 'Regulatory Notice / Circular' },
          { value: 'Study Materials', label: 'Academic Syllabus Submission' },
          { value: 'Career Listing', label: 'Post Job Vacancy' },
          { value: 'Other', label: 'General Inquiry' },
        ],
        successTitle: 'Message Received',
        successMessage: 'Thank you for contacting Nepal Pharma Times. Our regulatory and editorial desk will review your submission.',
        errorMessage: 'Could not send your message right now. Please try again.',
      },
    },
  },
  postDetail: {
    directivesHeading: 'Key Strategic Directives & Industry Impact',
    directivesBody: 'According to senior officials and pharmaceutical scientists participating in the evaluation, the primary objective is establishing transparent manufacturing standards aligned with international WHO-GMP requirements. This protocol ensures that pharmaceutical formulations produced in Nepal meet rigorous dissolution testing and bio-equivalence criteria.',
    calloutTitle: 'Official Gazette Notice Summary',
    calloutBody: 'All authorized retail outlets, community dispensaries, and hospital pharmacies are instructed to verify batch compliance numbers and report any non-conforming lots directly through the official DDA DAMIS monitoring system.',
    roadmapHeading: 'Implementation Roadmap for Healthcare Stakeholders',
    roadmapItems: [
      'Mandatory serialization with 2D data-matrix codes on all secondary packaging cartons.',
      'Routine testing for active pharmaceutical ingredient (API) assay percentages across random retail samples.',
      'Continuing professional development seminars organized by the Nepal Pharmacy Council for community dispensers.',
      'Digital tracking of essential medicine reserves to prevent shortages in remote district hospitals.',
    ],
    closingNote: 'Nepal Pharma Times will continue to monitor compliance updates from the regulatory desk and publish annexures as soon as they are gazetted by the Ministry of Health and Population.',
    trendingTags: ['DDA Guidelines', 'Price Cap 50 Medicines', 'QA/QC Jobs', 'Bioequivalence', 'Nepal Pharmacy Council', 'CTEVT Diploma', 'WHO-GMP'],
  },
  adBanners: createDefaultAdBanners(),
};

export const seedBlogs = [
  {
    title: 'How WHO-GMP Modernization Is Transforming Domestic Pharma in Nepal',
    slug: 'who-gmp-modernization-domestic-pharma-nepal',
    category: 'Industry Insights',
    author: 'Kaushal Kumar Yadav',
    author_role: 'Founder & Editor-in-Chief',
    publish_date: 'October 22, 2026',
    read_time: '6 min read',
    cover_image: '/images/hero-lab.jpg',
    excerpt: 'From HVAC cleanroom retrofits to electronic batch manufacturing records, Nepalese formulation units are raising quality benchmarks for self-reliance.',
    content: `Nepal's domestic pharmaceutical manufacturing sector has entered a decisive phase of quality modernization. Over the past five years, leading formulation plants in Birgunj, Kathmandu Valley, Rupandehi, and Chitwan have invested heavily in Grade A/B cleanroom HVAC systems, purified water loops, and computerized laboratory data integrity.

## Why Electronic Batch Records Matter
Historically, paper-based batch manufacturing records (BMR) created bottlenecks during regulatory audits by the Department of Drug Administration (DDA). With the 2026 directive encouraging validated electronic batch records, QA teams can trace every raw material lot, in-process weight check, and environmental monitoring log in real time.

## What This Means for Young Pharmacists
For B.Pharm and D.Pharm graduates, modernization creates high-value career pathways in Quality Assurance, Analytical Method Validation (HPLC/GC-MS), and Regulatory Affairs. Plants are actively seeking NPC-registered pharmacists who understand ICH Q7, Q8, and Q10 quality risk management principles.

## Looking Ahead
Achieving 60%+ national self-reliance in essential medicines requires consistent policy support alongside rigorous compliance. Nepal Pharma Times will continue documenting these milestones across every province.`,
    tags: ['WHO-GMP', 'Domestic Pharma', 'Quality Assurance', 'DDA'],
    is_featured: 1,
    is_published: 1,
    display_order: 1,
  },
  {
    title: 'Preparing for the Nepal Pharmacy Council (NPC) Licensing Exam: A Practical Roadmap',
    slug: 'preparing-for-npc-licensing-exam-roadmap',
    category: 'Student & Career Guide',
    author: 'Editorial Academic Desk',
    author_role: 'Pharmacy Education Team',
    publish_date: 'October 14, 2026',
    read_time: '7 min read',
    cover_image: '/images/news-workshop.jpg',
    excerpt: 'A structured subject-by-subject study plan covering Pharmaceutics, Pharmacology, Pharmaceutical Chemistry, and Drug Act 2035 for D.Pharm & B.Pharm candidates.',
    content: `Clearing the Nepal Pharmacy Council (NPC) registration examination is the gateway to practicing legally as a registered pharmacist or assistant pharmacist in Nepal.

## High-Yield Subject Breakdown
- **Pharmaceutics & Biopharmaceutics:** Focus on dosage form calculations, isotonicity, stability, and sterile preparation standards.
- **Pharmacology & Pharmacotherapy:** Master autonomic drugs, antimicrobials, cardiovascular agents, and essential adverse drug reaction (ADR) profiles.
- **Pharmaceutical Jurisprudence:** Thoroughly revise the Drug Act 2035 (औषधी ऐन २०३५), Drug Registration Regulation 2038, and narcotic/psychotropic scheduling rules.

## Smart Practice Strategy
Instead of passive reading, solve timed MCQs daily and review rationale for every incorrect option. Use the official Study Materials repository on Nepal Pharma Times to download CTEVT and University syllabi alongside Jurisprudence codes.`,
    tags: ['NPC Exam', 'B.Pharm', 'D.Pharm', 'Study Guide'],
    is_featured: 0,
    is_published: 1,
    display_order: 2,
  },
  {
    title: 'Community Pharmacists as Frontline Antimicrobial Stewardship Champions',
    slug: 'community-pharmacists-antimicrobial-stewardship',
    category: 'Clinical & Public Health',
    author: 'Dr. S. Adhikari',
    author_role: 'Clinical Pharmacy Contributor',
    publish_date: 'October 04, 2026',
    read_time: '5 min read',
    cover_image: '/images/news-price-cap.jpg',
    excerpt: 'Why dispensing antibiotics strictly against valid prescriptions and counseling patients on full-course adherence is vital to curbing AMR in Nepal.',
    content: `Antimicrobial resistance (AMR) poses one of the most urgent public health challenges across South Asia. In Nepal, community pharmacies are often the first point of healthcare contact for families in both urban centers and rural municipalities.

## Ending Over-the-Counter Antibiotic Dispensing
Under DDA regulations, systemic antibiotics fall strictly under prescription-only categories. Community pharmacists play a decisive role by educating patients on why viral upper respiratory infections do not respond to broad-spectrum antibiotics.

## Counseling & Pharmacovigilance
Every dispensing encounter is an opportunity to verify dose, duration, drug-food interactions, and encourage reporting of adverse drug reactions through national pharmacovigilance centers.`,
    tags: ['Clinical Pharmacy', 'AMR', 'Community Pharmacy', 'Public Health'],
    is_featured: 0,
    is_published: 1,
    display_order: 3,
  },
  {
    title: 'DDA Fast-Tracks Digital Drug Registration: What Manufacturers Need to Know',
    slug: 'dda-digital-drug-registration-manufacturers-guide',
    category: 'Regulatory Analysis',
    author: 'Kaushal Kumar Yadav',
    author_role: 'Founder & Editor-in-Chief',
    publish_date: 'November 02, 2026',
    read_time: '6 min read',
    cover_image: '/images/news-interview.jpg',
    excerpt: 'The Department of Drug Administration is moving registration workflows online. Here is how manufacturers can prepare dossiers, timelines, and compliance checks.',
    content: `<h2>A new era for drug registration</h2><p>Nepal&rsquo;s Department of Drug Administration (DDA) is accelerating its shift to digital submission and review of drug registration dossiers. Manufacturers that prepare structured electronic files now will avoid costly delays later.</p><h2>What changes for manufacturers</h2><ul><li>Standardized electronic dossier formats for new product applications</li><li>Faster query resolution through tracked online communication</li><li>Clear audit trails for regulatory correspondence and approvals</li></ul><h2>Practical preparation checklist</h2><p>Companies should verify that their regulatory affairs teams maintain up-to-date product quality review data, site master files, and validated stability protocols. Investing early in document management systems reduces rework and keeps submissions inspection-ready.</p><blockquote>Digital registration is not only an IT upgrade; it is a quality culture upgrade.</blockquote>`,
    tags: ['DDA', 'Drug Registration', 'Digital Governance', 'Regulatory Affairs'],
    is_featured: 0,
    is_published: 1,
    display_order: 4,
  },
  {
    title: "Inside Nepal's First Good Manufacturing Practice Bootcamp for Pharmacy Students",
    slug: 'gmp-bootcamp-pharmacy-students-nepal',
    category: 'Student & Career Guide',
    author: 'Editorial Academic Desk',
    author_role: 'Pharmacy Education Team',
    publish_date: 'November 08, 2026',
    read_time: '5 min read',
    cover_image: '/images/news-workshop.jpg',
    excerpt: 'A hands-on workshop brought pharmacy students into cleanrooms and QA labs to learn how GMP systems work in real production environments.',
    content: `<h2>Learning GMP beyond textbooks</h2><p>Pharmacy students from Kathmandu and Pokhara recently completed a practical Good Manufacturing Practice bootcamp hosted with local formulation manufacturers. Participants observed cleanroom entry protocols, environmental monitoring, and batch record review.</p><h2>Skills employers want to see</h2><ul><li>Understanding of cleanroom classifications and airflow principles</li><li>Familiarity with deviation, CAPA, and change-control workflows</li><li>Confidence in reading and verifying batch manufacturing records</li></ul><h2>Why early exposure matters</h2><p>Students who enter the workforce with awareness of GMP documentation and quality risk management adapt faster to plant roles. Universities are increasingly encouraged to partner with industry for structured internship rotations.</p>`,
    tags: ['GMP', 'Pharmacy Students', 'Internship', 'Training'],
    is_featured: 0,
    is_published: 1,
    display_order: 5,
  },
  {
    title: 'Cold-Chain Pharmacovigilance: Protecting Vaccine Potency Across Hill Districts',
    slug: 'cold-chain-pharmacovigilance-hill-districts-nepal',
    category: 'Clinical & Public Health',
    author: 'Dr. S. Adhikari',
    author_role: 'Clinical Pharmacy Contributor',
    publish_date: 'November 12, 2026',
    read_time: '7 min read',
    cover_image: '/images/news-price-cap.jpg',
    excerpt: 'Maintaining vaccine potency in remote municipalities requires reliable cold-chain monitoring, trained staff, and rapid reporting of temperature excursions.',
    content: `<h2>The last-mile cold chain</h2><p>Vaccines lose potency when exposed to heat or freezing stress, yet remote health posts in Nepal&rsquo;s hill districts face rugged terrain and unstable power. Reliable temperature tracking from central stores to outreach clinics is essential.</p><h2>Red flags to document immediately</h2><ul><li>Temperature logger readings outside the recommended range</li><li>Damaged vaccine vial monitors or leaking coolant packs</li><li>Unplanned outage duration and estimated exposure time</li></ul><h2>Role of the pharmacy professional</h2><p>Pharmacy professionals can lead cold-chain audits, train health workers on shake tests and VVM interpretation, and ensure adverse events following immunization are reported through established surveillance channels.</p>`,
    tags: ['Vaccines', 'Cold Chain', 'Public Health', 'Pharmacovigilance'],
    is_featured: 0,
    is_published: 1,
    display_order: 6,
  },
  {
    title: 'Understanding the Drug Act 2035: Key Provisions Every Pharmacy Graduate Should Revise',
    slug: 'drug-act-2035-key-provisions-pharmacy-graduates',
    category: 'Regulatory Analysis',
    author: 'Adv. Sabina Shrestha',
    author_role: 'Pharmaceutical Jurisprudence Contributor',
    publish_date: 'November 16, 2026',
    read_time: '8 min read',
    cover_image: '/images/news-price-cap.jpg',
    excerpt: 'A clear revision guide to the Drug Act 2035, covering licensing, import-export controls, sale restrictions, and penalties for pharmacy graduates.',
    content: `<h2>Why the Drug Act matters</h2><p>The Drug Act 2035 remains the foundation of pharmaceutical law in Nepal. For graduates preparing for licensing examinations and professional practice, its provisions connect directly to daily pharmacy decisions.</p><h2>Core areas to revise</h2><ul><li>Licensing requirements for manufacturing, import, and retail sale</li><li>Prohibited acts involving substandard, spurious, or misbranded medicines</li><li>Record-keeping obligations and prescription-only medicine controls</li><li>Penalties, inspection powers, and appeal mechanisms</li></ul><h2>Exam strategy</h2><p>Link each legal section to a practical pharmacy scenario. When you can explain who may sell a medicine, what records are required, and which authority enforces the rule, jurisprudence becomes far easier to remember.</p>`,
    tags: ['Drug Act 2035', 'Jurisprudence', 'Licensing', 'NPC Exam'],
    is_featured: 0,
    is_published: 1,
    display_order: 7,
  },
  {
    title: "Why Bioequivalence Studies Are Becoming Nepal's Next Regulatory Frontier",
    slug: 'bioequivalence-studies-nepal-regulatory-frontier',
    category: 'Quality & GMP',
    author: 'Dr. Ramesh Bhattarai',
    author_role: 'Pharmaceutical Quality Consultant',
    publish_date: 'November 20, 2026',
    read_time: '6 min read',
    cover_image: '/images/hero-lab.jpg',
    excerpt: 'As Nepal expands local production, bioequivalence and bioavailability data will play a bigger role in demonstrating therapeutic equivalence and global competitiveness.',
    content: `<h2>Moving beyond quality control</h2><p>Regulators and procurement agencies increasingly expect evidence that a generic product performs comparably to its reference formulation. Bioequivalence studies bridge pharmaceutical quality and clinical performance.</p><h2>What a strong BA/BE package includes</h2><ul><li>Adequate study design, validated analytical methods, and GCP oversight</li><li>Clear pharmacokinetic endpoints and statistical analysis plans</li><li>Ethical approval and transparent reporting of results</li></ul><h2>Opportunities for Nepal</h2><p>Building local BA/BE capacity can support export ambitions and reduce dependence on foreign study centers. Partnerships between universities, CROs, and manufacturers will be critical to develop trained clinical pharmacology talent.</p>`,
    tags: ['Bioequivalence', 'BA/BE', 'DDA', 'Quality'],
    is_featured: 0,
    is_published: 1,
    display_order: 8,
  },
  {
    title: 'Antibiotic Stewardship in Hospital Pharmacies: Lessons from Tertiary Care Centers',
    slug: 'antibiotic-stewardship-hospital-pharmacies-nepal',
    category: 'Clinical & Public Health',
    author: 'Dr. S. Adhikari',
    author_role: 'Clinical Pharmacy Contributor',
    publish_date: 'November 24, 2026',
    read_time: '6 min read',
    cover_image: '/images/news-interview.jpg',
    excerpt: 'Hospital pharmacists are proving that structured antimicrobial review, de-escalation, and prescriber feedback can improve patient outcomes and curb resistance.',
    content: `<h2>From dispensing to stewardship</h2><p>Antimicrobial stewardship committees are becoming a standard feature of well-run hospitals in Nepal. Pharmacists bring critical insight into dose optimization, allergy verification, and duration of therapy.</p><h2>Practical interventions that work</h2><ul><li>Reviewing culture reports before continuing broad-spectrum antibiotics</li><li>Promoting timely intravenous-to-oral switches when clinically appropriate</li><li>Tracking defined daily doses and resistance patterns by ward</li></ul><h2>Building a multidisciplinary team</h2><p>Stewardship succeeds when pharmacists, physicians, microbiologists, and nurses share responsibility. Regular audit-and-feedback meetings turn prescribing data into actionable improvements.</p>`,
    tags: ['AMR', 'Hospital Pharmacy', 'Stewardship', 'Clinical Practice'],
    is_featured: 0,
    is_published: 1,
    display_order: 9,
  },
  {
    title: 'From Classroom to Cleanroom: A Career Roadmap for B.Pharm Graduates',
    slug: 'classroom-to-cleanroom-career-roadmap-bpharm',
    category: 'Student & Career Guide',
    author: 'Editorial Academic Desk',
    author_role: 'Pharmacy Education Team',
    publish_date: 'November 28, 2026',
    read_time: '5 min read',
    cover_image: '/images/news-workshop.jpg',
    excerpt: 'A step-by-step roadmap for turning a B.Pharm degree into a successful career in manufacturing, quality assurance, regulatory affairs, or clinical practice.',
    content: `<h2>Start with self-assessment</h2><p>B.Pharm graduates have diverse strengths, from analytical laboratory work to patient counseling and documentation. Identifying your strongest areas early helps you target internships and entry-level roles.</p><h2>Four pathways worth exploring</h2><ul><li><strong>Quality Assurance:</strong> batch review, supplier qualification, and GMP audits</li><li><strong>Regulatory Affairs:</strong> dossier preparation, lifecycle variations, and compliance strategy</li><li><strong>Production:</strong> cleanroom operations, process validation, and capacity planning</li><li><strong>Clinical Pharmacy:</strong> medication review and hospital stewardship programs</li></ul><h2>Build visible proof of skill</h2><p>Short courses, voluntary audits, and structured internships give recruiters evidence beyond marksheets. Keep a portfolio of projects, presentations, and practical exposure to stand out.</p>`,
    tags: ['Career', 'B.Pharm', 'GMP', 'Internship'],
    is_featured: 0,
    is_published: 1,
    display_order: 10,
  },
  {
    title: 'Essential Medicines Pricing: How the 50-Medicine Price Cap Affects Pharmacies',
    slug: 'essential-medicines-price-cap-impact-nepal-pharmacies',
    category: 'Regulatory Analysis',
    author: 'Nisha Gurung',
    author_role: 'Health Policy Analyst',
    publish_date: 'December 02, 2026',
    read_time: '7 min read',
    cover_image: '/images/news-price-cap.jpg',
    excerpt: 'The government price ceiling on 50 essential medicines aims to protect patients, while pharmacies must adjust stock planning, labeling, and billing practices.',
    content: `<h2>What the price cap covers</h2><p>The price ceiling applies to selected essential medicines used for common infections, chronic diseases, and cardiovascular conditions. Retailers must display approved prices and avoid charging above the ceiling.</p><h2>Operational implications for pharmacies</h2><ul><li>Update billing systems and shelf labels promptly</li><li>Review supplier invoices to avoid purchasing above cap-adjusted margins</li><li>Communicate availability and alternatives transparently to patients</li></ul><h2>Looking beyond price</h2><p>Affordability is only one pillar of access. Sustainable supply, rational use, and quality assurance must accompany price controls to improve health outcomes.</p>`,
    tags: ['Price Cap', 'Health Policy', 'Essential Medicines', 'Pharmacy Practice'],
    is_featured: 0,
    is_published: 1,
    display_order: 11,
  },
  {
    title: 'Pharmacovigilance Reporting Made Simple: A Guide for Community Pharmacists',
    slug: 'pharmacovigilance-reporting-guide-community-pharmacists',
    category: 'Clinical & Public Health',
    author: 'Dr. Anjali Karki',
    author_role: 'Clinical Research Pharmacist',
    publish_date: 'December 05, 2026',
    read_time: '4 min read',
    cover_image: '/images/hero-lab.jpg',
    excerpt: 'Suspected adverse drug reactions are underreported in Nepal. A simple, structured reporting habit at the pharmacy counter can improve medicine safety for everyone.',
    content: `<h2>What counts as an adverse drug reaction</h2><p>Any noxious, unintended response to a medicine at normal doses should be considered for reporting. This includes rashes, gastrointestinal upset, unexpected bleeding, and suspected treatment failure.</p><h2>Information to capture at the counter</h2><ul><li>Patient details and contact information</li><li>Medicine name, strength, dose, route, and dates of use</li><li>Description and timing of the suspected reaction</li><li>Concomitant medicines and relevant medical history</li></ul><h2>Making reporting routine</h2><p>Keep a short adverse-event log beside the dispensing counter and submit suspected cases through the national pharmacovigilance program. Even incomplete reports can be valuable when followed up by trained reviewers.</p>`,
    tags: ['Pharmacovigilance', 'ADR', 'Community Pharmacy', 'Patient Safety'],
    is_featured: 0,
    is_published: 1,
    display_order: 12,
  },
  {
    title: 'Herbal Medicines in Nepal: Balancing Traditional Knowledge with Modern Quality Control',
    slug: 'herbal-medicines-nepal-quality-control-balance',
    category: 'Quality & GMP',
    author: 'Dr. Ramesh Bhattarai',
    author_role: 'Pharmaceutical Quality Consultant',
    publish_date: 'December 08, 2026',
    read_time: '6 min read',
    cover_image: '/images/news-interview.jpg',
    excerpt: 'Nepal is rich in medicinal plants and traditional formulations. Standardization, identity testing, and contamination controls are key to building trust.',
    content: `<h2>Valuing traditional medicine</h2><p>Ayurvedic and herbal products are widely used across Nepal, yet quality varies significantly between manufacturers. Modern quality control does not replace traditional knowledge; it helps protect it.</p><h2>Essential tests for herbal raw materials</h2><ul><li>Macroscopic and microscopic authentication of plant material</li><li>Limit tests for heavy metals, pesticide residues, and microbial load</li><li>Assay of marker compounds and evaluation of stability</li></ul><h2>Building a credible industry</h2><p>Clear labeling, proper licensing, and traceable sourcing can help Nepalese herbal products reach wider regional markets while safeguarding public health.</p>`,
    tags: ['Herbal Medicine', 'Quality Control', 'Traditional Medicine', 'Standardization'],
    is_featured: 0,
    is_published: 1,
    display_order: 13,
  },
  {
    title: "What Nepal's Pharmacy Students Should Know About Clinical Trial Regulations",
    slug: 'clinical-trial-regulations-guide-pharmacy-students-nepal',
    category: 'Regulatory Analysis',
    author: 'Adv. Sabina Shrestha',
    author_role: 'Pharmaceutical Jurisprudence Contributor',
    publish_date: 'December 11, 2026',
    read_time: '5 min read',
    cover_image: '/images/news-workshop.jpg',
    excerpt: 'Clinical trials require ethical approval, regulatory clearance, informed consent, and rigorous safety reporting. Here is a practical overview for students.',
    content: `<h2>The regulatory framework</h2><p>Clinical research in Nepal is governed by national ethical guidelines and the Department of Drug Administration. Investigators must secure ethics committee approval and regulatory authorization before enrolling participants.</p><h2>Core protections for participants</h2><ul><li>Voluntary informed consent in a language the participant understands</li><li>Clear procedures for managing and reporting serious adverse events</li><li>Confidentiality and secure handling of trial data</li></ul><h2>Why pharmacy students should care</h2><p>Pharmacists are increasingly involved in investigational product management, blinding, accountability logs, and adherence monitoring. Understanding regulations early opens doors to clinical research careers.</p>`,
    tags: ['Clinical Trials', 'NHRC', 'Ethics', 'Regulation'],
    is_featured: 0,
    is_published: 1,
    display_order: 14,
  },
  {
    title: 'Mastering Pharmaceutical Calculations: Ten High-Yield Exam Problems Explained',
    slug: 'pharmaceutical-calculations-exam-problems-nepal',
    category: 'Student & Career Guide',
    author: 'Editorial Academic Desk',
    author_role: 'Pharmacy Education Team',
    publish_date: 'December 14, 2026',
    read_time: '8 min read',
    cover_image: '/images/news-workshop.jpg',
    excerpt: 'Dilution, isotonicity, infusion rates, and pediatric dosing are recurring exam topics. Work through the logic behind ten classic calculation problems.',
    content: `<h2>Build a reliable calculation habit</h2><p>Most pharmaceutical calculation errors happen because units are mixed or the question is read too quickly. Write down the known values, convert to consistent units, and estimate the expected answer before calculating.</p><h2>High-yield problem families</h2><ul><li>Concentration and dilution using C1V1 = C2V2</li><li>Alligation and mixing of two strengths</li><li>Isotonicity adjustments with sodium chloride equivalents</li><li>Drip rates and infusion duration calculations</li><li>Pediatric dose calculations based on body weight or surface area</li></ul><h2>Avoiding common traps</h2><p>Check whether percentages are w/v, w/w, or v/v, and watch for questions that ask for the amount of active ingredient rather than the final volume. Practice ten problems daily and review every mistake.</p>`,
    tags: ['Pharmaceutical Calculations', 'NPC Exam', 'Study Guide', 'B.Pharm'],
    is_featured: 0,
    is_published: 1,
    display_order: 15,
  },
  {
    title: 'Building a Resilient Supply Chain for Rural Health Posts and Primary Care Centers',
    slug: 'resilient-supply-chain-rural-health-posts-nepal',
    category: 'Industry Insights',
    author: 'Nisha Gurung',
    author_role: 'Health Policy Analyst',
    publish_date: 'December 17, 2026',
    read_time: '6 min read',
    cover_image: '/images/news-price-cap.jpg',
    excerpt: 'Stockouts at rural health facilities undermine trust in primary care. Better demand forecasting, buffer stocks, and local transport planning can make supply chains resilient.',
    content: `<h2>Why rural stockouts persist</h2><p>Health posts in remote municipalities often rely on periodic replenishment from district stores. Seasonal road disruptions, poor visibility of consumption data, and fragmented reporting contribute to avoidable shortages.</p><h2>Practical improvements</h2><ul><li>Use consumption-based forecasting instead of fixed quotas alone</li><li>Set minimum buffer levels for lifesaving and seasonal medicines</li><li>Coordinate emergency transport with local government and community groups</li></ul><h2>The role of digital visibility</h2><p>Simple mobile reporting can give district pharmacists near-real-time stock positions. When data reaches decision-makers quickly, transfers between facilities can prevent stockouts before patients are turned away.</p>`,
    tags: ['Supply Chain', 'Primary Health', 'Public Health', 'Logistics'],
    is_featured: 0,
    is_published: 1,
    display_order: 16,
  },
  {
    title: 'Medical Device Regulation in Nepal: What Pharmacy Professionals Need to Watch',
    slug: 'medical-device-regulation-nepal-pharmacy-professionals',
    category: 'Regulatory Analysis',
    author: 'Kaushal Kumar Yadav',
    author_role: 'Founder & Editor-in-Chief',
    publish_date: 'December 20, 2026',
    read_time: '5 min read',
    cover_image: '/images/hero-lab.jpg',
    excerpt: 'From syringes and IV sets to diagnostic kits, medical devices are increasingly part of pharmacy practice. Regulatory clarity is expanding alongside the market.',
    content: `<h2>A growing regulatory focus</h2><p>Medical devices and diagnostics are essential to modern healthcare, and Nepal&rsquo;s regulator is strengthening oversight of their registration, import, and post-market surveillance.</p><h2>What pharmacy teams should verify</h2><ul><li>Valid registration and import documentation for stocked devices</li><li>Sterility, storage conditions, and expiry labeling</li><li>Instructions for use and reporting channels for device malfunctions</li></ul><h2>Preparing for the future</h2><p>As classification rules evolve, pharmacy professionals should build familiarity with basic device risk categories and traceability requirements. Clear documentation protects patients and strengthens pharmacy credibility.</p>`,
    tags: ['Medical Devices', 'DDA', 'Regulation', 'Patient Safety'],
    is_featured: 0,
    is_published: 1,
    display_order: 17,
  },
  {
    title: 'The Rise of Digital Prescriptions: Opportunities and Safeguards for Pharmacy Practice',
    slug: 'digital-prescriptions-opportunities-safeguards-pharmacy-nepal',
    category: 'Industry Insights',
    author: 'Dr. Anjali Karki',
    author_role: 'Clinical Research Pharmacist',
    publish_date: 'December 23, 2026',
    read_time: '5 min read',
    cover_image: '/images/news-interview.jpg',
    excerpt: 'Digital prescriptions can reduce transcription errors and improve continuity of care, but privacy, verification, and patient consent must be designed in from the start.',
    content: `<h2>Why digital prescriptions are gaining ground</h2><p>Hospitals and clinics are increasingly issuing prescriptions electronically. Legible orders, structured dosing, and easier medicine history retrieval can reduce medication errors and streamline dispensing.</p><h2>Safeguards pharmacies should expect</h2><ul><li>Verification of prescriber identity and authorization</li><li>Secure storage and access controls for patient information</li><li>Clear workflows for corrections, cancellations, and clarifications</li><li>Fallback procedures when systems or connectivity fail</li></ul><h2>Toward safer dispensing</h2><p>Digital tools should support, not replace, professional judgment. Pharmacists must still screen for interactions, confirm allergies, and counsel patients on safe medicine use.</p>`,
    tags: ['Digital Health', 'Prescriptions', 'Pharmacy Practice', 'Health Technology'],
    is_featured: 0,
    is_published: 1,
    display_order: 18,
  },
];

