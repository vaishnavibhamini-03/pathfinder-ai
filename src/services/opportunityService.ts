/**
 * LIFEPath AI — Local Livelihood Opportunities Service (Module 12)
 *
 * Implements opportunity ranking, official portal search generators,
 * verified government scheme repositories, voice intent parsing, and
 * bookmark persistence for local skilling & livelihood discovery.
 *
 * All external sources are strictly verified government/statutory portals:
 * - National Career Service (NCS): https://www.ncs.gov.in/
 * - Skill India Digital Hub: https://www.skillindiadigital.gov.in/
 * - Apprenticeship India: https://www.apprenticeshipindia.gov.in/
 * - National Qualifications Register (NQR): https://www.nqr.gov.in/qualifications-search
 * - PM Vishwakarma: https://pmvishwakarma.gov.in/
 * - PMEGP / KVIC: https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp
 * - Agri-Clinics (AC&ABC): https://www.agriclinics.net/
 * - APSSDC: https://apssdc.in/
 * - TASK Telangana: https://www.task.telangana.gov.in/
 */

import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { trackAnalyticsEvent } from "./adminService";
import type { Language } from "@/translations";
import type { LivelihoodPathway } from "@/types/skillGaps";
import type { MappedSkillRecord } from "@/types/skills";
import type { StudentProfile } from "./profileService";
import type { StructuredAssessmentProfile } from "./adaptiveAssessmentService";
import type {
  OpportunityCategory,
  OpportunityItem,
  OpportunitySearchFilters,
  OpportunityVoiceQuery,
  OpportunityWorkType,
  UserOpportunityBookmark,
} from "@/types/opportunities";

const BOOKMARKS_STORAGE_PREFIX = "lifepath-saved-opportunities-";
const inMemoryBookmarkStore = new Map<string, string>();

// ---------------------------------------------------------------------------
// Verified Repository of Authentic Government Programmes, Centres & Schemes
// ---------------------------------------------------------------------------

export const VERIFIED_OPPORTUNITIES: OpportunityItem[] = [
  // 1. Jobs & Entry-Level Employment (National Career Service)
  {
    id: "opp-ncs-job-portal",
    title: "National Career Service (NCS) — Active Local Vacancies Search",
    title_te: "నేషనల్ కెరీర్ సర్వీస్ (NCS) — స్థానిక ఉద్యోగ ఖాళీల శోధన",
    provider: "Ministry of Labour and Employment, Govt. of India",
    provider_te: "కార్మిక & ఉపాధి మంత్రిత్వ శాఖ, భారత ప్రభుత్వం",
    category: "jobs",
    sector: "All Sectors",
    sector_te: "అన్ని రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "Pan-India & State Employment Exchanges",
    location_display_te: "భారతదేశం అంతటా & రాష్ట్ర ఉపాధి కార్యాలయాలు",
    work_type: "wage",
    eligibility: "10th pass, 12th pass, ITI, Diploma, and Graduates",
    eligibility_te: "10వ తరగతి, ఇంటర్, ITI, డిప్లొమా మరియు డిగ్రీ",
    source_name: "National Career Service (NCS)",
    source_url: "https://www.ncs.gov.in/",
    verification_type: "portal_search",
    last_checked: "2026-10-15",
    is_verified: true,
    description:
      "Official Government of India employment portal linking jobseekers with verified private and public sector employers across districts.",
    description_te:
      "ప్రభుత్వ మరియు ప్రైవేట్ రంగాలలో ధృవీకరించబడిన ఉద్యోగాల కోసం భారత ప్రభుత్వ అధికారిక ఉపాధి పోర్టల్.",
    portal_search_guidance:
      "Search by your district, select your highest qualification, and apply directly without paying any recruitment charges.",
    portal_search_guidance_te:
      "మీ జిల్లాను ఎంచుకొని, మీ విద్యార్హత ఆధారంగా నమోదు చేసుకోండి. ఎలాంటి రిక్రూట్‌మెంట్ రుసుములు చెల్లించాల్సిన అవసరం లేదు.",
  },
  {
    id: "opp-apssdc-job-portal",
    title: "APSSDC Job Melas & Placement Drives",
    title_te: "APSSDC ఉద్యోగ మేళాలు & ప్లేస్‌మెంట్ డ్రైవ్‌లు",
    provider: "Andhra Pradesh State Skill Development Corporation",
    provider_te: "ఆంధ్రప్రదేశ్ రాష్ట్ర నైపుణ్యాభివృద్ధి సంస్థ",
    category: "jobs",
    pathway_id: "pw-trd-01",
    sector: "Trade & Practical",
    sector_te: "వృత్తి & సాంకేతిక రంగాలు",
    location: { state: "Andhra Pradesh", is_pan_india: false },
    location_display: "All Districts, Andhra Pradesh",
    location_display_te: "అన్ని జిల్లాలు, ఆంధ్రప్రదేశ్",
    work_type: "wage",
    eligibility: "Open to technical, non-technical, and entry-level candidates",
    eligibility_te: "సాంకేతిక మరియు సాధారణ విద్యార్థులకు అవకాశం",
    source_name: "APSSDC Placement Portal",
    source_url: "https://apssdc.in/",
    verification_type: "verified_programme",
    last_checked: "2026-10-18",
    is_verified: true,
    description:
      "Regular district-level recruitment drives organized by APSSDC connecting skilled youth to registered manufacturing, retail, and tech employers.",
    description_te:
      "ఆంధ్రప్రదేశ్‌లోని అన్ని జిల్లాలలో క్రమం తప్పకుండా నిర్వహించే అధికారిక ఉద్యోగ మేళాలు.",
  },

  // 2. Apprenticeships & Internships (Apprenticeship India)
  {
    id: "opp-naps-apprenticeship",
    title: "National Apprenticeship Promotion Scheme (NAPS) Registry",
    title_te: "నేషనల్ అప్రెంటిస్‌షిప్ ప్రమోషన్ స్కీమ్ (NAPS)",
    provider: "Ministry of Skill Development and Entrepreneurship (MSDE)",
    provider_te: "నైపుణ్యాభివృద్ధి & వ్యవస్థాపకత మంత్రిత్వ శాఖ",
    category: "apprenticeships",
    pathway_id: "pw-trd-01",
    sector: "Trade & Engineering",
    sector_te: "సాంకేతిక & ఇంజనీరింగ్ రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "Pan-India (Designated & Optional Trades)",
    location_display_te: "భారతదేశం అంతటా (వివిధ ట్రేడ్‌లు)",
    work_type: "apprenticeship",
    stipend_or_salary: "₹7,000 to ₹12,000 / month (Govt. subsidized stipend)",
    stipend_or_salary_te: "నెలకు ₹7,000 నుండి ₹12,000 (ప్రభుత్వ ఉపకార వేతనం)",
    eligibility: "Minimum 5th/8th/10th pass depending on selected trade",
    eligibility_te: "ఎంచుకున్న ట్రేడ్‌ను బట్టి 8వ/10వ తరగతి ఉత్తీర్ణత",
    source_name: "Apprenticeship India (NAPS)",
    source_url: "https://www.apprenticeshipindia.gov.in/",
    verification_type: "portal_search",
    last_checked: "2026-10-20",
    is_verified: true,
    description:
      "Govt-backed on-the-job training in industrial establishments with mandatory monthly stipend and National Apprenticeship Certificate (NAC).",
    description_te:
      "పరిశ్రమలలో నేరుగా ఆచరణాత్మక శిక్షణ, నెలవారీ ఉపకార వేతనం మరియు జాతీయ అప్రెంటిస్‌షిప్ సర్టిఫికేట్ (NAC).",
    portal_search_guidance:
      "Register with your Aadhaar, search for your trade (e.g. Electrician, Tailor, Welder), and apply directly to nearby verified industry establishments.",
    portal_search_guidance_te:
      "మీ ఆధార్‌తో నమోదు చేసుకొని, మీ ట్రేడ్ ఎంచుకొని స్థానిక పరిశ్రమల్లో దరఖాస్తు చేసుకోండి.",
  },
  {
    id: "opp-task-telangana-internships",
    title: "TASK Telangana — Industry Skilling & Internship Drives",
    title_te: "TASK తెలంగాణ — పరిశ్రమ నైపుణ్యాలు & ఇంటర్న్‌షిప్ డ్రైవ్‌లు",
    provider: "Telangana Academy for Skill and Knowledge (TASK)",
    provider_te: "తెలంగాణ అకాడమీ ఫర్ స్కిల్ అండ్ నాలెడ్జ్ (TASK)",
    category: "apprenticeships",
    pathway_id: "pw-srv-01",
    sector: "Services & Technology",
    sector_te: "సేవలు & సాంకేతికత",
    location: { state: "Telangana", is_pan_india: false },
    location_display: "Hyderabad & District Centres, Telangana",
    location_display_te: "హైదరాబాద్ & జిల్లా కేంద్రాలు, తెలంగాణ",
    work_type: "apprenticeship",
    eligibility: "Polytechnic, ITI, Degree and Engineering students in Telangana",
    eligibility_te: "తెలంగాణలోని పాలిటెక్నిక్, ITI, డిగ్రీ విద్యార్థులు",
    source_name: "TASK Telangana Portal",
    source_url: "https://www.task.telangana.gov.in/",
    verification_type: "verified_programme",
    last_checked: "2026-10-18",
    is_verified: true,
    description:
      "Government-subsidized skilling and experiential learning partnerships placing youth into corporate internships and service roles.",
    description_te:
      "తెలంగాణ ప్రభుత్వ సహకారంతో విద్యార్థులకు కార్పొరేట్ సంస్థల్లో ఇంటర్న్‌షిప్‌లు మరియు నైపుణ్య శిక్షణ.",
  },

  // 3. Skill Development Courses & Training Centres
  {
    id: "opp-siddh-pmkvy-centres",
    title: "Skill India Digital Hub — Pradhan Mantri Kaushal Kendra (PMKK)",
    title_te: "స్కిల్ ఇండియా డిజిటల్ హబ్ — ప్రధాన మంత్రి కౌశల్ కేంద్రాలు (PMKK)",
    provider: "National Skill Development Corporation (NSDC)",
    provider_te: "నేషనల్ స్కిల్ డెవలప్‌మెంట్ కార్పొరేషన్ (NSDC)",
    category: "training_centres",
    pathway_id: "pw-crt-01",
    sector: "Apparel, Electrical, Agriculture & Multi-Sector",
    sector_te: "దుస్తుల తయారీ, ఎలక్ట్రికల్, వ్యవసాయం & ఇతర రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "All Districts across India",
    location_display_te: "భారతదేశంలోని అన్ని జిల్లాలు",
    work_type: "training",
    stipend_or_salary: "Free training under PMKVY 4.0 + assessment support",
    stipend_or_salary_te: "ఉచిత శిక్షణ + అసెస్‌మెంట్ మద్దతు",
    eligibility: "Indian citizen aged 15-45 seeking NSQF-aligned job qualification",
    eligibility_te: "15-45 సంవత్సరాల మధ్య వయస్సు గల భారతీయ పౌరులు",
    source_name: "Skill India Digital Hub",
    source_url: "https://www.skillindiadigital.gov.in/",
    verification_type: "portal_search",
    last_checked: "2026-10-22",
    is_verified: true,
    description:
      "State-of-the-art training centres equipped with standard equipment for NSQF certified job roles with zero candidate fee.",
    description_te:
      "అన్ని జిల్లాల్లో ఆధునిక పరికరాలతో కూడిన అధీకృత ఉచిత శిక్షణా కేంద్రాలు.",
    portal_search_guidance:
      "Search for 'Training Centres' in Skill India Digital, filter by your state/district, and view operational PMKK centres with current batch schedules.",
    portal_search_guidance_te:
      "స్కిల్ ఇండియా డిజిటల్ పోర్టల్‌లో మీ రాష్ట్రాన్ని, జిల్లాను ఎంచుకొని అందుబాటులో ఉన్న బ్యాచ్‌లను చూడండి.",
  },
  {
    id: "opp-nqr-qualification-search",
    title: "National Qualifications Register (NQR) — Accredited Awarding Bodies",
    title_te: "నేషనల్ క్వాలిఫికేషన్స్ రిజిస్టర్ (NQR) — గుర్తింపు పొందిన సంస్థల శోధన",
    provider: "NCVET, Ministry of Skill Development",
    provider_te: "NCVET, నైపుణ్యాభివృద్ధి మంత్రిత్వ శాఖ",
    category: "training_centres",
    sector: "All NSQF Sectors",
    sector_te: "అన్ని NSQF రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "National Directory of Accredited Awarding Bodies",
    location_display_te: "గుర్తింపు పొందిన సంస్థల జాతీయ డైరెక్టరీ",
    work_type: "training",
    source_name: "National Qualifications Register (NQR)",
    source_url: "https://www.nqr.gov.in/qualifications-search",
    verification_type: "portal_search",
    last_checked: "2026-10-15",
    is_verified: true,
    description:
      "Official public directory of verified national vocational qualifications, standard curricula, and accredited awarding bodies. (Educational reference, not a vacancy feed).",
    description_te:
      "జాతీయ వృత్తి విద్యా అర్హతలు మరియు అధీకృత పరీక్షా సంస్థల అధికారిక డైరెక్టరీ (ఇది సమాచార రిజిస్టర్ మాత్రమే, ఉద్యోగ ప్రకటన కాదు).",
  },

  // 4. Self-Employment & Entrepreneurship Resources
  {
    id: "opp-pmegp-subsidy",
    title: "Prime Minister's Employment Generation Programme (PMEGP)",
    title_te: "ప్రధాన మంత్రి ఉపాధి కల్పన కార్యక్రమం (PMEGP)",
    provider: "Khadi and Village Industries Commission (KVIC) / MSME",
    provider_te: "ఖాదీ & గ్రామీణ పరిశ్రమల కమిషన్ (KVIC) / MSME",
    category: "entrepreneurship",
    pathway_id: "pw-crt-01",
    sector: "Manufacturing & Services",
    sector_te: "ఉత్పత్తి & సేవా రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "Pan-India through Nationalized Banks & DICs",
    location_display_te: "భారతదేశం అంతటా బ్యాంకులు మరియు DIC ల ద్వారా",
    work_type: "self_employment",
    stipend_or_salary: "15% to 35% Govt. Margin Money Subsidy (up to ₹50 Lakhs project cost)",
    stipend_or_salary_te: "15% నుండి 35% వరకు ప్రభుత్వ రాయితీ (ప్రాజెక్ట్ ఖర్చు గరిష్టంగా ₹50 లక్షలు)",
    eligibility: "Any individual above 18 years; minimum 8th pass for projects above ₹10 Lakhs",
    eligibility_te: "18 ఏళ్లు పైబడిన పౌరులు; ₹10 లక్షల పైబడిన ప్రాజెక్టులకు 8వ తరగతి ఉత్తీర్ణత",
    source_name: "PMEGP e-Portal (KVIC)",
    source_url: "https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp",
    verification_type: "verified_programme",
    last_checked: "2026-10-20",
    is_verified: true,
    description:
      "Credit-linked subsidy programme to generate self-employment ventures in tailoring, agro-processing, electrical repairs, and artisanal production.",
    description_te:
      "టైలరింగ్, వ్యవసాయ ఉత్పత్తుల ప్రాసెసింగ్, ఎలక్ట్రికల్ మరమ్మతులు మరియు చిన్న వ్యాపారాల స్థాపన కోసం ప్రభుత్వ సబ్సిడీ రుణాలు.",
  },
  {
    id: "opp-pm-vishwakarma",
    title: "PM Vishwakarma Scheme — Artisans & Traditional Trades Support",
    title_te: "పిఎం విశ్వకర్మ పథకం — చేతివృత్తులు & సంప్రదాయ కళాకారుల మద్దతు",
    provider: "Ministry of Micro, Small and Medium Enterprises",
    provider_te: "సూక్ష్మ, చిన్న & మధ్య తరహా పరిశ్రమల మంత్రిత్వ శాఖ",
    category: "entrepreneurship",
    pathway_id: "pw-crt-01",
    sector: "Traditional Crafts & Trades (18 Trades)",
    sector_te: "సాంప్రదాయ చేతివృత్తులు (18 వృత్తులు)",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "All Gram Panchayats & Urban Local Bodies across India",
    location_display_te: "దేశంలోని అన్ని గ్రామ పంచాయతీలు మరియు పట్టణాలు",
    work_type: "self_employment",
    stipend_or_salary: "₹15,000 Toolkit Incentive + ₹500/day training stipend + collateral-free loan at 5%",
    stipend_or_salary_te: "₹15,000 టూల్‌కిట్ ప్రోత్సాహకం + రోజుకు ₹500 శిక్షణా స్టైపెండ్ + 5% వడ్డీకి పూచీకత్తు లేని రుణం",
    eligibility: "Artisans/craftspersons working with hands and tools in one of 18 trades (Tailor, Carpenter, Mason, etc.)",
    eligibility_te: "చేతివృత్తులు చేసే కళాకారులు (దర్జీ, వడ్రంగి, మేస్త్రీ మరియు ఇతర 18 వృత్తులు)",
    source_name: "PM Vishwakarma Portal",
    source_url: "https://pmvishwakarma.gov.in/",
    verification_type: "verified_programme",
    last_checked: "2026-10-21",
    is_verified: true,
    description:
      "Comprehensive end-to-end support for traditional artisans including skill upgradation, modern toolkit e-vouchers, concessional credit, and market linkages.",
    description_te:
      "సాంప్రదాయ వృత్తిదారులకు ఉచిత ఆధునిక పనిముట్లు, శిక్షణ సమయంలో స్టైపెండ్ మరియు తక్కువ వడ్డీ రుణాలు అందించే పథకం.",
  },

  // 5. Agriculture & Traditional Livelihood Resources
  {
    id: "opp-acabc-agriclinics",
    title: "Agri-Clinics and Agri-Business Centres (AC&ABC) Scheme",
    title_te: "అగ్రి-క్లినిక్స్ మరియు అగ్రి-బిజినెస్ సెంటర్స్ (AC&ABC) పథకం",
    provider: "MANAGE, Ministry of Agriculture & Farmers Welfare",
    provider_te: "MANAGE, వ్యవసాయ & రైతు సంక్షేమ మంత్రిత్వ శాఖ",
    category: "agriculture_traditional",
    pathway_id: "pw-agri-01",
    sector: "Agriculture & Allied",
    sector_te: "వ్యవసాయం & అనుబంధ రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "Pan-India Training Institutes & Regional Centres",
    location_display_te: "భారతదేశం అంతటా శిక్షణా సంస్థలు",
    work_type: "self_employment",
    stipend_or_salary: "36% to 44% Composite Subsidy on Agricultural Enterprise Loans",
    stipend_or_salary_te: "వ్యవసాయ వ్యాపార రుణాలపై 36% నుండి 44% సబ్సిడీ",
    eligibility: "Graduates, Diploma holders, or 10+2 with agriculture/biology background",
    eligibility_te: "వ్యవసాయం లేదా సైన్స్ విభాగంలో విద్యార్హత కలిగిన వారు",
    source_name: "National AC&ABC Portal (MANAGE)",
    source_url: "https://www.agriclinics.net/",
    verification_type: "verified_programme",
    last_checked: "2026-10-16",
    is_verified: true,
    description:
      "45 days residential entrepreneurship training followed by bank loan facilitation for setting up soil testing, organic fertilizer, and farm equipment hire centres.",
    description_te:
      "నేల పరీక్ష కేంద్రాలు, సేంద్రీయ ఎరువుల కేంద్రాలు మరియు వ్యవసాయ పరికరాల కేంద్రాల స్థాపన కోసం 45 రోజుల ఉచిత శిక్షణ మరియు బ్యాంక్ రుణాలు.",
  },
  {
    id: "opp-vikaspedia-agri-schemes",
    title: "Vikaspedia Agriculture Schemes Directory & Kisan Portal",
    title_te: "వికాస్‌పీడియా వ్యవసాయ పథకాల డైరెక్టరీ & కిసాన్ పోర్టల్",
    provider: "Ministry of Electronics and Information Technology (MeitY)",
    provider_te: "ఎలక్ట్రానిక్స్ & ఇన్ఫర్మేషన్ టెక్నాలజీ మంత్రిత్వ శాఖ (MeitY)",
    category: "agriculture_traditional",
    pathway_id: "pw-agri-01",
    sector: "Agriculture & Allied",
    sector_te: "వ్యవసాయం & అనుబంధ రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "Multilingual National Information Portal",
    location_display_te: "బహుభాషా జాతీయ సమాచార పోర్టల్",
    work_type: "self_employment",
    source_name: "Vikaspedia Agriculture",
    source_url: "https://vikaspedia.in/agriculture",
    verification_type: "portal_search",
    last_checked: "2026-10-15",
    is_verified: true,
    description:
      "Comprehensive multilingual repository of central and state government agricultural subsidies, seed distributions, micro-irrigation grants, and MSP centers.",
    description_te:
      "కేంద్ర, రాష్ట్ర ప్రభుత్వాల వ్యవసాయ సబ్సిడీలు, బిందు సేద్యం రాయితీలు మరియు సేంద్రీయ వ్యవసాయ మార్గదర్శకాల సమాహారం.",
  },

  // 6. Government Employment, Skilling & Livelihood Schemes
  {
    id: "opp-eshram-worker-registry",
    title: "e-Shram Portal — National Database of Unorganised Workers",
    title_te: "ఇ-శ్రమ్ పోర్టల్ — అసంఘటిత కార్మికుల జాతీయ రిజిస్ట్రీ",
    provider: "Ministry of Labour and Employment, Govt. of India",
    provider_te: "కార్మిక & ఉపాధి మంత్రిత్వ శాఖ, భారత ప్రభుత్వం",
    category: "government_schemes",
    sector: "All Unorganised Sectors",
    sector_te: "అన్ని అసంఘటిత రంగాలు",
    location: { state: "Pan-India", is_pan_india: true },
    location_display: "Online & Common Service Centres (CSC)",
    location_display_te: "ఆన్‌లైన్ & మీసేవ / CSC కేంద్రాలు",
    work_type: "hybrid",
    stipend_or_salary: "Accidental Insurance cover (PMSBY) + Social Security Access",
    stipend_or_salary_te: "ప్రమాద బీమా రక్షణ + ప్రభుత్వ సంక్షేమ పథకాలు",
    eligibility: "Unorganised workers aged 16-59 (agriculture, construction, tailoring, etc.)",
    eligibility_te: "16-59 ఏళ్ల మధ్య గల అసంఘటిత రంగ కార్మికులు",
    source_name: "e-Shram Portal",
    source_url: "https://eshram.gov.in/",
    verification_type: "verified_programme",
    last_checked: "2026-10-20",
    is_verified: true,
    description:
      "Universal Account Number (UAN) for informal workers connecting them to central social security benefits, skilling vouchers, and emergency welfare relief.",
    description_te:
      "కార్మికులకు 12 అంకెల UAN కార్డ్ మరియు ప్రభుత్వ సామాజిక భద్రతా పథకాల అనుసంధానం.",
  },

  // 7. Career Guidance Centres & Job Fairs
  {
    id: "opp-mcc-hyderabad",
    title: "Model Career Centre (MCC) — Hyderabad & Telangana Regions",
    title_te: "మోడల్ కెరీర్ సెంటర్ (MCC) — హైదరాబాద్ & తెలంగాణ",
    provider: "National Career Service / Directorate of Employment",
    provider_te: "నేషనల్ కెరీర్ సర్వీస్ / ఉపాధి డైరెక్టరేట్",
    category: "career_centres",
    sector: "Career Guidance & Job Matching",
    sector_te: "కెరీర్ మార్గదర్శకత్వం & ఉద్యోగ మేళాలు",
    location: { state: "Telangana", district: "Hyderabad", city: "Hyderabad", is_pan_india: false },
    location_display: "RTC X Roads / Musheerabad, Hyderabad, Telangana",
    location_display_te: "RTC క్రాస్ రోడ్స్, ముషీరాబాద్, హైదరాబాద్",
    work_type: "wage",
    eligibility: "Free walk-in career counselling and mock interviews for any jobseeker",
    eligibility_te: "ఉద్యోగార్ధులందరికీ ఉచిత కౌన్సెలింగ్ మరియు మార్గదర్శకత్వం",
    source_name: "NCS Model Career Centre",
    source_url: "https://www.ncs.gov.in/",
    verification_type: "career_centre",
    last_checked: "2026-10-18",
    is_verified: true,
    description:
      "Physical career guidance hub offering free aptitude assessment, resume formatting, local job fair schedules, and apprentice registration support.",
    description_te:
      "ఉచిత కెరీర్ కౌన్సెలింగ్, రెజ్యూమ్ తయారీ మరియు స్థానిక జాబ్ ఫేర్ సమాచారాన్ని అందించే అధికారిక కేంద్రం.",
  },
  {
    id: "opp-mcc-visakhapatnam",
    title: "Model Career Centre (MCC) — Visakhapatnam & Coastal AP",
    title_te: "మోడల్ కెరీర్ సెంటర్ (MCC) — విశాఖపట్నం & కోస్తా ఆంధ్ర",
    provider: "District Employment Exchange, Govt. of Andhra Pradesh",
    provider_te: "జిల్లా ఉపాధి కార్యాలయం, ఆంధ్రప్రదేశ్ ప్రభుత్వం",
    category: "career_centres",
    sector: "Career Guidance & Job Matching",
    sector_te: "కెరీర్ మార్గదర్శకత్వం & ఉద్యోగ మేళాలు",
    location: { state: "Andhra Pradesh", district: "Visakhapatnam", city: "Visakhapatnam", is_pan_india: false },
    location_display: "Collectorate Complex, Visakhapatnam, Andhra Pradesh",
    location_display_te: "కలెక్టరేట్ కాంప్లెక్స్, విశాఖపట్నం, ఆంధ్రప్రదేశ్",
    work_type: "wage",
    eligibility: "Open to all jobseekers; registration through Aadhaar/NCS ID",
    eligibility_te: "ఆధార్ లేదా NCS ID తో ఉచిత నమోదు",
    source_name: "NCS Model Career Centre",
    source_url: "https://www.ncs.gov.in/",
    verification_type: "career_centre",
    last_checked: "2026-10-18",
    is_verified: true,
    description:
      "District Employment Exchange modernised into an NCS Model Career Centre providing industrial job fair schedules, counselling, and vocational guidance.",
    description_te:
      "విశాఖపట్నం జిల్లా ఉపాధి కార్యాలయం — నిరుద్యోగ యువతకు ఉచిత మార్గదర్శకత్వం మరియు పరిశ్రమల జాబ్ మేళాలు.",
  },
  {
    id: "opp-mcc-vijayawada",
    title: "District Employment Exchange & Model Career Centre — Vijayawada / Guntur",
    title_te: "జిల్లా ఉపాధి కార్యాలయం & మోడల్ కెరీర్ సెంటర్ — విజయవాడ / గుంటూరు",
    provider: "Department of Employment and Training, Andhra Pradesh",
    provider_te: "ఉపాధి & శిక్షణా విభాగం, ఆంధ్రప్రదేశ్",
    category: "career_centres",
    sector: "Career Guidance & Job Matching",
    sector_te: "కెరీర్ మార్గదర్శకత్వం & ఉద్యోగ మేళాలు",
    location: { state: "Andhra Pradesh", district: "NTR / Krishna / Guntur", city: "Vijayawada", is_pan_india: false },
    location_display: "Auto Nagar, Vijayawada, Andhra Pradesh",
    location_display_te: "ఆటో నగర్, విజయవాడ, ఆంధ్రప్రదేశ్",
    work_type: "wage",
    eligibility: "Open to all candidates seeking vocational skilling or jobs",
    eligibility_te: "వృత్తి నైపుణ్యాలు లేదా ఉద్యోగాల కోసం చూస్తున్న అభ్యర్థులందరికీ",
    source_name: "NCS Model Career Centre",
    source_url: "https://www.ncs.gov.in/",
    verification_type: "career_centre",
    last_checked: "2026-10-18",
    is_verified: true,
    description:
      "Physical centre conducting weekly placement interviews with local industrial units and trade associations.",
    description_te:
      "స్థానిక పరిశ్రమలు మరియు వ్యాపార సంస్థలతో ప్రతి వారం ఉద్యోగ ఇంటర్వ్యూలు నిర్వహించే కేంద్రం.",
  },
];

// ---------------------------------------------------------------------------
// Personalization and Search Filtering Engine
// ---------------------------------------------------------------------------

export function getPersonalizedOpportunities(params: {
  profile?: StudentProfile | null;
  assessmentProfile?: StructuredAssessmentProfile | null;
  userSkills?: MappedSkillRecord[];
  pathway?: LivelihoodPathway | null;
  filters: OpportunitySearchFilters;
  bookmarkedIds?: Set<string>;
  language: Language;
}): OpportunityItem[] {
  const {
    profile,
    assessmentProfile,
    userSkills = [],
    pathway,
    filters,
    bookmarkedIds = new Set(),
    language,
  } = params;

  const isTe = language === "te";

  // Derive preferred user location from inputs or assessment profile
  const userRegion =
    (filters.locationQuery || "").trim() ||
    assessmentProfile?.locationPreferences?.preferredRegion?.trim() ||
    "";

  const userRegionLower = userRegion.toLowerCase();
  const keywordLower = (filters.keyword || "").trim().toLowerCase();

  // Telemetry: record search category and location (without PII)
  try {
    void trackAnalyticsEvent({
      event_name: "opportunity_search_performed",
      category: filters.category,
      location: userRegion || undefined,
    });
  } catch {}

  // Filter raw catalog
  const filtered = VERIFIED_OPPORTUNITIES.filter((item) => {
    // 1. Bookmark filter
    if (filters.onlyBookmarked && !bookmarkedIds.has(item.id)) {
      return false;
    }

    // 2. Category filter
    if (filters.category !== "all" && item.category !== filters.category) {
      return false;
    }

    // 3. Work type filter
    if (filters.workType !== "all") {
      if (item.work_type !== filters.workType && item.work_type !== "hybrid") {
        return false;
      }
    }

    // 4. Pathway filter (if user filtered by specific pathway)
    if (filters.pathwayId !== "all" && item.pathway_id) {
      if (item.pathway_id !== filters.pathwayId) {
        // If item is specifically tied to another pathway, exclude
        return false;
      }
    }

    // 5. Keyword search
    if (keywordLower) {
      const matchKeyword =
        item.title.toLowerCase().includes(keywordLower) ||
        item.title_te.toLowerCase().includes(keywordLower) ||
        item.provider.toLowerCase().includes(keywordLower) ||
        item.sector.toLowerCase().includes(keywordLower) ||
        item.description.toLowerCase().includes(keywordLower) ||
        item.location_display.toLowerCase().includes(keywordLower);
      if (!matchKeyword) return false;
    }

    // 6. Location filter
    if (userRegionLower) {
      const itemLocationStr = `${item.location.state} ${item.location.district || ""} ${item.location.city || ""}`.toLowerCase();
      const isPanIndia = Boolean(item.location.is_pan_india);

      // Matches if Pan-India or if state/district/city substring matches
      const matchesLocation =
        isPanIndia ||
        itemLocationStr.includes(userRegionLower) ||
        userRegionLower.includes(item.location.state.toLowerCase()) ||
        (item.location.district && userRegionLower.includes(item.location.district.toLowerCase())) ||
        (item.location.city && userRegionLower.includes(item.location.city.toLowerCase()));

      if (!matchesLocation) return false;
    }

    return true;
  });

  // Score & Rank results by personalized relevance
  const scored = filtered.map((item) => {
    let score = 0;
    const reasons: string[] = [];
    const reasonsTe: string[] = [];

    // Pathway match bonus
    if (pathway && item.pathway_id === pathway.pathway_id) {
      score += 50;
      reasons.push(`Directly aligned with your selected pathway in ${pathway.title}`);
      reasonsTe.push(`మీరు ఎంచుకున్న '${pathway.title_te}' మార్గానికి నేరుగా సరిపోలుతుంది`);
    } else if (pathway && item.sector.toLowerCase().includes(pathway.sector.toLowerCase())) {
      score += 30;
      reasons.push(`Matches your target sector (${pathway.sector})`);
      reasonsTe.push(`మీ లక్ష్య రంగం (${pathway.sector_te}) తో సరిపోలుతుంది`);
    }

    // Location match bonus (district/city exact match gets higher priority than pan-India)
    if (userRegionLower) {
      const isCityOrDist =
        (item.location.district && userRegionLower.includes(item.location.district.toLowerCase())) ||
        (item.location.city && userRegionLower.includes(item.location.city.toLowerCase()));
      if (isCityOrDist) {
        score += 40;
        reasons.push(`Located directly in or near your preferred area (${userRegion})`);
        reasonsTe.push(`మీ ప్రాధాన్య ప్రాంతానికి (${userRegion}) దగ్గరలో ఉంది`);
      } else if (item.location.state.toLowerCase().includes(userRegionLower)) {
        score += 20;
        reasons.push(`Operational across your state (${item.location.state})`);
        reasonsTe.push(`మీ రాష్ట్రంలో అందుబాటులో ఉంది (${item.location.state})`);
      }
    }

    // Work type alignment bonus
    const prefWork = profile?.employment_preference || assessmentProfile?.careerGoals?.pathway;
    if (prefWork) {
      if (prefWork === "self" && item.work_type === "self_employment") {
        score += 25;
        reasons.push("Supports your stated preference for self-employment / enterprise");
        reasonsTe.push("స్వయం ఉపాధి లేదా వ్యాపార ప్రాధాన్యతకు మద్దతు ఇస్తుంది");
      } else if (prefWork === "wage" && (item.work_type === "wage" || item.work_type === "apprenticeship")) {
        score += 25;
        reasons.push("Matches your interest in wage employment or paid apprenticeship");
        reasonsTe.push("ఉద్యోగం లేదా వేతనంతో కూడిన అప్రెంటిస్‌షిప్ ప్రాధాన్యతకు సరిపోతుంది");
      }
    }

    // Skill match bonus
    const confirmedSkillNames = userSkills
      .filter((s) => s.confirmation_status === "confirmed")
      .map((s) => s.canonical_name.toLowerCase());
    if (item.required_skills?.some((rs) => confirmedSkillNames.includes(rs.toLowerCase()))) {
      score += 15;
      reasons.push("Utilizes skills you have already demonstrated in your profile");
      reasonsTe.push("మీరు ఇప్పటికే ధృవీకరించిన నైపుణ్యాలను ఉపయోగించుకుంటుంది");
    }

    const relevanceReason =
      reasons.length > 0
        ? reasons.join(" • ")
        : "Verified public opportunity open to all eligible citizens.";
    const relevanceReasonTe =
      reasonsTe.length > 0
        ? reasonsTe.join(" • ")
        : "అర్హులైన పౌరులందరికీ అందుబాటులో ఉన్న ధృవీకరించబడిన ప్రభుత్వ అవకాశం.";

    return {
      item: {
        ...item,
        relevance_reason: relevanceReason,
        relevance_reason_te: relevanceReasonTe,
      },
      score,
    };
  });

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  return scored.map((s) => s.item);
}

// ---------------------------------------------------------------------------
// Natural Language Voice Query Intent Parser
// ---------------------------------------------------------------------------

export function parseVoiceOpportunityIntent(
  query: string,
  currentLanguage: Language
): OpportunityVoiceQuery {
  const q = query.trim().toLowerCase();

  let detectedCategory: OpportunityCategory | undefined;
  let detectedWorkType: OpportunityWorkType | undefined;
  let detectedLocation: string | undefined;
  let detectedPathwayId: string | undefined;

  // 1. Category Detection (Bilingual English & Telugu keywords)
  if (
    q.includes("apprentice") ||
    q.includes("internship") ||
    q.includes("naps") ||
    q.includes("అప్రెంటిస్") ||
    q.includes("ఇంటర్న్‌షిప్")
  ) {
    detectedCategory = "apprenticeships";
    detectedWorkType = "apprenticeship";
  } else if (
    q.includes("training") ||
    q.includes("course") ||
    q.includes("centre") ||
    q.includes("center") ||
    q.includes("pmkk") ||
    q.includes("pmkvy") ||
    q.includes("శిక్షణ") ||
    q.includes("కోర్సు")
  ) {
    detectedCategory = "training_centres";
    detectedWorkType = "training";
  } else if (
    q.includes("self-employment") ||
    q.includes("self employment") ||
    q.includes("business") ||
    q.includes("entrepreneur") ||
    q.includes("pmegp") ||
    q.includes("vishwakarma") ||
    q.includes("loan") ||
    q.includes("subsidy") ||
    q.includes("స్వయం ఉపాధి") ||
    q.includes("వ్యాపార") ||
    q.includes("రుణం")
  ) {
    detectedCategory = "entrepreneurship";
    detectedWorkType = "self_employment";
  } else if (
    q.includes("agri") ||
    q.includes("farm") ||
    q.includes("crop") ||
    q.includes("organic") ||
    q.includes("వ్యవసాయ") ||
    q.includes("పంట") ||
    q.includes("సేద్యం")
  ) {
    detectedCategory = "agriculture_traditional";
  } else if (
    q.includes("scheme") ||
    q.includes("yojana") ||
    q.includes("eshram") ||
    q.includes("welfare") ||
    q.includes("పథకం") ||
    q.includes("సంక్షేమ")
  ) {
    detectedCategory = "government_schemes";
  } else if (
    q.includes("guidance") ||
    q.includes("mcc") ||
    q.includes("job fair") ||
    q.includes("counselling") ||
    q.includes("మార్Routeదర్శక") ||
    q.includes("మేళా")
  ) {
    detectedCategory = "career_centres";
  } else if (
    q.includes("job") ||
    q.includes("vacancy") ||
    q.includes("work") ||
    q.includes("placement") ||
    q.includes("ఉద్యోగ") ||
    q.includes("ఖాళీ")
  ) {
    detectedCategory = "jobs";
    detectedWorkType = "wage";
  }

  // 2. Pathway Detection
  if (q.includes("farm") || q.includes("agri") || q.includes("వ్యవసాయ")) {
    detectedPathwayId = "pw-agri-01";
  } else if (q.includes("electric") || q.includes("solar") || q.includes("విద్యుత్")) {
    detectedPathwayId = "pw-trd-01";
  } else if (q.includes("tailor") || q.includes("garment") || q.includes("stitching") || q.includes("కుట్టు") || q.includes("దర్జీ")) {
    detectedPathwayId = "pw-crt-01";
  } else if (q.includes("digital") || q.includes("computer") || q.includes("office") || q.includes("కంప్యూటర్")) {
    detectedPathwayId = "pw-srv-01";
  }

  // 3. Location Detection (Known regional districts / cities)
  const knownLocations = [
    "hyderabad",
    "visakhapatnam",
    "vizag",
    "vijayawada",
    "guntur",
    "warangal",
    "tirupati",
    "andhra pradesh",
    "telangana",
  ];
  for (const loc of knownLocations) {
    if (q.includes(loc)) {
      detectedLocation = loc.charAt(0).toUpperCase() + loc.slice(1);
      break;
    }
  }

  // 4. Feedback Generation
  let feedbackEn = "Filtering opportunities based on your voice request.";
  let feedbackTe = "మీ వాయిస్ అభ్యర్థన ఆధారంగా ఉపాధి అవకాశాలను ఫిల్టర్ చేస్తున్నాము.";

  if (detectedCategory === "apprenticeships") {
    feedbackEn = "Showing verified apprenticeships from Apprenticeship India (NAPS). Official portal search is ready.";
    feedbackTe = "అప్రెంటిస్‌షిప్ ఇండియా (NAPS) నుండి ధృవీకరించబడిన అప్రెంటిస్‌షిప్‌లను చూపుతున్నాము.";
  } else if (detectedCategory === "training_centres") {
    feedbackEn = "Displaying certified training centres and PMKVY centres for your location.";
    feedbackTe = "మీ ప్రాంతం కోసం గుర్తింపు పొందిన శిక్షణా కేంద్రాలు మరియు PMKVY కేంద్రాలను చూపుతున్నాము.";
  } else if (detectedCategory === "entrepreneurship") {
    feedbackEn = "Showing self-employment schemes, toolkits, and PMEGP/Vishwakarma subsidies.";
    feedbackTe = "స్వయం ఉపాధి పథకాలు, టూల్‌కిట్ గ్రాంట్లు మరియు PMEGP సబ్సిడీలను చూపుతున్నాము.";
  } else if (detectedCategory === "jobs") {
    feedbackEn = "Showing entry-level employment and direct vacancy search on National Career Service.";
    feedbackTe = "నేషనల్ కెరీర్ సర్వీస్ ద్వారా ప్రారంభ స్థాయి ఉద్యోగ శోధనను చూపుతున్నాము.";
  }

  return {
    rawText: query,
    detectedCategory,
    detectedPathwayId,
    detectedLocation,
    detectedWorkType,
    feedbackEn,
    feedbackTe,
  };
}

// ---------------------------------------------------------------------------
// User Opportunity Bookmarks & Persistence
// ---------------------------------------------------------------------------

function getLocalBookmarks(userId: string): Set<string> {
  const key = `${BOOKMARKS_STORAGE_PREFIX}${userId}`;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(key);
      if (raw) return new Set(JSON.parse(raw));
    }
    if (typeof globalThis !== "undefined" && (globalThis as any).localStorage) {
      const raw = (globalThis as any).localStorage.getItem(key);
      if (raw) return new Set(JSON.parse(raw));
    }
  } catch {}
  const inMem = inMemoryBookmarkStore.get(key);
  return inMem ? new Set(JSON.parse(inMem)) : new Set();
}

function setLocalBookmarks(userId: string, bookmarks: Set<string>): boolean {
  const key = `${BOOKMARKS_STORAGE_PREFIX}${userId}`;
  const serialized = JSON.stringify(Array.from(bookmarks));
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, serialized);
    }
    if (typeof globalThis !== "undefined" && (globalThis as any).localStorage) {
      (globalThis as any).localStorage.setItem(key, serialized);
    }
  } catch {}
  inMemoryBookmarkStore.set(key, serialized);
  return true;
}

export async function loadUserBookmarks(userId: string): Promise<Set<string>> {
  if (!userId) return new Set();

  const localSet = getLocalBookmarks(userId);

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("user_saved_opportunities" as any)
        .select("opportunity_id")
        .eq("user_id", userId);

      if (!error && data && Array.isArray(data)) {
        const merged = new Set(localSet);
        data.forEach((row: any) => {
          if (row.opportunity_id) merged.add(row.opportunity_id);
        });
        setLocalBookmarks(userId, merged);
        return merged;
      }
    } catch {
      // PostgREST 404 or table not yet migrated -> fall back to local store
    }
  }

  return localSet;
}

export async function toggleOpportunityBookmark(params: {
  userId: string;
  opportunityId: string;
}): Promise<{ bookmarked: boolean }> {
  const { userId, opportunityId } = params;
  if (!userId || !opportunityId) return { bookmarked: false };

  const current = getLocalBookmarks(userId);
  const isBookmarked = current.has(opportunityId);

  if (isBookmarked) {
    current.delete(opportunityId);
  } else {
    current.add(opportunityId);
  }
  setLocalBookmarks(userId, current);

  // Sync to Supabase in background if available
  if (isSupabaseConfigured()) {
    try {
      if (isBookmarked) {
        await supabase
          .from("user_saved_opportunities" as any)
          .delete()
          .match({ user_id: userId, opportunity_id: opportunityId });
      } else {
        await supabase.from("user_saved_opportunities" as any).insert({
          user_id: userId,
          opportunity_id: opportunityId,
          created_at: new Date().toISOString(),
        });
      }
    } catch {
      // Silent catch; local store maintains persistence
    }
  }

  return { bookmarked: !isBookmarked };
}

// ---------------------------------------------------------------------------
// Supabase Database Migration SQL Generator
// ---------------------------------------------------------------------------

export function getUserSavedOpportunitiesMigrationSql(): string {
  return `
-- =========================================================================
-- LIFEPath AI: Module 12 Saved Opportunities Schema & RLS Policies
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.user_saved_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_id TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT user_saved_opportunities_unique UNIQUE (user_id, opportunity_id)
);

CREATE INDEX IF NOT EXISTS idx_user_saved_opportunities_user 
  ON public.user_saved_opportunities(user_id);

ALTER TABLE public.user_saved_opportunities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own saved opportunities"
  ON public.user_saved_opportunities FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own saved opportunities"
  ON public.user_saved_opportunities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own saved opportunities"
  ON public.user_saved_opportunities FOR DELETE
  USING (auth.uid() = user_id);
`;
}
