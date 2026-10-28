/**
 * LIFEPath AI — Adaptive Conversational Assessment Service
 *
 * Implements a transparent, rule-based conversational dialogue engine
 * with natural language intent detection, adaptive follow-ups, and
 * structured livelihood profile extraction.
 *
 * Follows the conversational cycle:
 * Understand → Check completeness → Clarify if needed → Ask a relevant follow-up → Continue.
 *
 * NOTE: As specified, this engine operates as a reliable, transparent
 * rule-based conversational counselor fallback (no mock AI claims, no hallucinated NSQF codes).
 */

import type { Language } from "@/translations";

export type AssessmentAreaId =
  | "education"
  | "skills"
  | "workExperience"
  | "traditionalOccupation"
  | "currentLivelihood"
  | "interests"
  | "careerGoals"
  | "locationPreferences"
  | "trainingConstraints";

export type AssessmentFieldStatus = "known" | "unknown" | "needs_clarification";

export interface StructuredAssessmentProfile {
  education: {
    level: string;
    fieldOrCert: string;
    rawText: string;
    status: AssessmentFieldStatus;
  };
  skills: {
    practicalSkills: string[];
    technicalSkills: string[];
    toolsOrEquipment: string[];
    rawText: string;
    status: AssessmentFieldStatus;
  };
  workExperience: {
    hasExperience: boolean | null; // null if unknown, false if never worked, true if worked
    roles: string[];
    tasks: string[];
    duration: string;
    rawText: string;
    status: AssessmentFieldStatus;
  };
  traditionalOccupation: {
    practiced: boolean | null;
    occupationName: string;
    practicalKnowledge: string[];
    rawText: string;
    status: AssessmentFieldStatus;
  };
  currentLivelihood: {
    statusText: string;
    rawText: string;
    status: AssessmentFieldStatus;
  };
  interests: {
    preferredActivities: string[];
    industries: string[];
    rawText: string;
    status: AssessmentFieldStatus;
  };
  careerGoals: {
    pathway: "wage" | "self" | "both" | "undecided" | "";
    ambition: string;
    rawText: string;
    status: AssessmentFieldStatus;
  };
  locationPreferences: {
    preferredRegion: string;
    workEnvironment: string;
    willingnessToRelocate: string;
    rawText: string;
    status: AssessmentFieldStatus;
  };
  trainingConstraints: {
    preferredMode: string;
    availableTime: string;
    mobilityOrConstraints: string;
    rawText: string;
    status: AssessmentFieldStatus;
  };
}

export interface AdaptiveMessage {
  id: string;
  sender: "assistant" | "user";
  textEn: string;
  textTe: string;
  areaId?: AssessmentAreaId;
  isFollowUp?: boolean;
  isClarification?: boolean;
  isRepetition?: boolean;
  isSummary?: boolean;
  timestamp: string;
}

export interface AreaDefinition {
  id: AssessmentAreaId;
  index: number;
  titleEn: string;
  titleTe: string;
  baseQuestionEn: string;
  baseQuestionTe: string;
  simpleExplanationEn: string;
  simpleExplanationTe: string;
  quickReplies?: { en: string; te: string }[];
}

export const ASSESSMENT_AREAS: AreaDefinition[] = [
  {
    id: "education",
    index: 0,
    titleEn: "Education & Qualifications",
    titleTe: "విద్యార్హతలు",
    baseQuestionEn: "What is your highest level of education or qualification?",
    baseQuestionTe: "మీ అత్యున్నత విద్యార్హత లేదా చదువు ఏమిటి?",
    simpleExplanationEn:
      "I'm asking about your schooling or college. For example, did you complete 10th class, Intermediate, ITI, a diploma, a graduation degree, or non-formal schooling?",
    simpleExplanationTe:
      "మీ పాఠశాల లేదా కళాశాల చదువు గురించి అడుగుతున్నాను. ఉదాహరణకు, మీరు 10వ తరగతి, ఇంటర్మీడియట్, ITI, డిప్లొమా, డిగ్రీ లేదా అనధికారిక విద్య పూర్తి చేశారా?",
    quickReplies: [
      { en: "10th Class (SSC)", te: "10వ తరగతి (SSC)" },
      { en: "12th / Intermediate", te: "ఇంటర్మీడియట్" },
      { en: "ITI / Vocational", te: "ITI / వృత్తి విద్యా కోర్సు" },
      { en: "Polytechnic Diploma", te: "పాలిటెక్నిక్ డిప్లొమా" },
      { en: "Bachelor's Degree", te: "డిగ్రీ (గ్రాడ్యుయేషన్)" },
      { en: "Primary / Non-formal", te: "ప్రాథమిక / అనధికారిక విద్య" },
    ],
  },
  {
    id: "skills",
    index: 1,
    titleEn: "Existing Skills",
    titleTe: "ప్రస్తుత నైపుణ్యాలు",
    baseQuestionEn: "What skills or abilities do you currently have? You can mention technical, practical, or everyday skills.",
    baseQuestionTe: "ప్రస్తుతం మీకు ఏ నైపుణ్యాలు లేదా సామర్థ్యాలు ఉన్నాయి? సాంకేతిక, ఆచరణాత్మక లేదా రోజువారీ నైపుణ్యాలను చెప్పవచ్చు.",
    simpleExplanationEn:
      "Think of things you are good at or have practiced. For example: operating smartphones or computers, vehicle driving, cooking, sewing/tailoring, electrical repairs, or communicating with people.",
    simpleExplanationTe:
      "మీరు చేయగలిగే పనుల గురించి ఆలోచించండి. ఉదాహరణకు: స్మార్ట్‌ఫోన్ లేదా కంప్యూటర్ వాడటం, వాహనం నడపడం, వంట, బట్టలు కుట్టడం, ఎలక్ట్రికల్ మరమ్మతులు లేదా కస్టమర్లతో మాట్లాడటం.",
    quickReplies: [
      { en: "Smartphone & Computer use", te: "స్మార్ట్‌ఫోన్ & కంప్యూటర్ వాడకం" },
      { en: "Tailoring & Stitching", te: "టైలరింగ్ & కుట్టు పని" },
      { en: "Electrical / Mechanical repair", te: "ఎలక్ట్రికల్ / మెకానికల్ రిపేర్" },
      { en: "Driving & Vehicle maintenance", te: "డ్రైవింగ్ & వాహన నిర్వహణ" },
      { en: "Customer service & Sales", te: "కస్టమర్ సర్వీస్ & అమ్మకాలు" },
    ],
  },
  {
    id: "workExperience",
    index: 2,
    titleEn: "Work Experience",
    titleTe: "పని అనుభవం",
    baseQuestionEn: "Have you done any work before? Please describe your past jobs or tasks.",
    baseQuestionTe: "మీరు ఇంతకు ముందు ఏదైనా పని చేశారా? మీ గత పనుల గురించి వివరించండి.",
    simpleExplanationEn:
      "Have you worked in a shop, company, field, workshop, or at home for earnings? Even part-time, seasonal, or short jobs count.",
    simpleExplanationTe:
      "మీరు ఎక్కడైనా దుకాణం, కంపెనీ, వర్క్‌షాప్, ఫీల్డ్ లేదా ఇంటి వద్ద సంపాదన కోసం పని చేశారా? పార్ట్-టైమ్ లేదా స్వల్పకాలిక పని అయినా చెప్పవచ్చు.",
    quickReplies: [
      { en: "I have worked in a shop / company", te: "నేను దుకాణం / కంపెనీలో పనిచేశాను" },
      { en: "I do freelance / informal work", te: "అనధికారిక / స్వతంత్ర పనులు చేశాను" },
      { en: "I have never worked before", te: "ఇంతవరకు ఎక్కడా పని చేయలేదు" },
    ],
  },
  {
    id: "traditionalOccupation",
    index: 3,
    titleEn: "Traditional & Informal Occupation",
    titleTe: "సాంప్రదాయ లేదా కుటుంబ వృత్తి",
    baseQuestionEn: "Do you or your family practice any traditional, informal, or home-based trade, such as farming, weaving, handicrafts, or local services?",
    baseQuestionTe: "మీరు లేదా మీ కుటుంబం వ్యవసాయం, చేనేత, హస్తకళలు, కుటీర పరిశ్రమ లేదా స్థానిక సేవల వంటి సాంప్రదాయ లేదా అనధికారిక వృత్తులు ఏవైనా చేస్తున్నారా?",
    simpleExplanationEn:
      "This means occupations practiced at home or in your community, such as agriculture, dairy/livestock, pottery, carpentry, masonry, or running a family stall. These provide very valuable hands-on skills.",
    simpleExplanationTe:
      "ఇందులో వ్యవసాయం, పాడి పరిశ్రమ, చేనేత, కుండల తయారీ, వడ్రంగి, మేస్త్రీ పని లేదా కుటుంబ దుకాణం వంటి పనులు ఉంటాయి. ఇవి చాలా విలువైన ఆచరణాత్మక నైపుణ్యాలను నేర్పుతాయి.",
    quickReplies: [
      { en: "Farming & Agriculture", te: "వ్యవసాయం & పొలం పనులు" },
      { en: "Animal husbandry / Dairy", te: "పాడి పరిశ్రమ / పశుపోషణ" },
      { en: "Handicrafts / Weaving", te: "హస్తకళలు / చేనేత" },
      { en: "Carpentry / Construction", te: "వడ్రంగి / భవన నిర్మాణం" },
      { en: "No traditional occupation", te: "సాంప్రదాయ వృత్తులేమీ లేవు" },
    ],
  },
  {
    id: "currentLivelihood",
    index: 4,
    titleEn: "Current Livelihood Status",
    titleTe: "ప్రస్తుత జీవనోపాధి పరిస్థితి",
    baseQuestionEn: "What is your current livelihood status? Are you currently employed, self-employed, assisting family, or actively seeking work?",
    baseQuestionTe: "ప్రస్తుతం మీ జీవనోపాధి పరిస్థితి ఏమిటి? మీరు ఉద్యోగంలో ఉన్నారా, స్వయం ఉపాధిలో ఉన్నారా, కుటుంబానికి సహాయం చేస్తున్నారా, లేదా పని కోసం చూస్తున్నారా?",
    simpleExplanationEn:
      "Tell me how your days are spent right now: are you earning through a job or business, studying full-time, looking for fresh opportunities, or handling family responsibilities?",
    simpleExplanationTe:
      "ప్రస్తుతం మీరు సమయాన్ని ఎలా గడుపుతున్నారో చెప్పండి: ఉద్యోగం లేదా వ్యాపారం ద్వారా సంపాదిస్తున్నారా, చదువుకుంటున్నారా, కొత్త అవకాశాల కోసం చూస్తున్నారా, లేదా ఇంటి పనుల్లో ఉన్నారా?",
    quickReplies: [
      { en: "Seeking fresh work / unemployed", te: "ఉద్యోగం లేదా పని కోసం వెతుకుతున్నాను" },
      { en: "Currently employed (salaried)", te: "ప్రస్తుతం ఉద్యోగం చేస్తున్నాను" },
      { en: "Self-employed / small business", te: "స్వయం ఉపాధి / చిన్న వ్యాపారం" },
      { en: "Student / completing education", te: "విద్యార్థిని / చదువుకుంటున్నాను" },
      { en: "Assisting family livelihood", te: "కుటుంబ పనుల్లో సహాయం చేస్తున్నాను" },
    ],
  },
  {
    id: "interests",
    index: 5,
    titleEn: "Interests & Preferred Activities",
    titleTe: "ఆసక్తులు & ప్రాధాన్యతలు",
    baseQuestionEn: "What kind of activities or subjects interest you most, and what work would you enjoy doing in the future?",
    baseQuestionTe: "మీకు ఏ రకమైన కార్యకలాపాలు లేదా అంశాలు ఎక్కువగా ఆసక్తి కలిగిస్తాయి, భవిష్యత్తులో ఏ రంగంలో పనిచేయడానికి ఇష్టపడతారు?",
    simpleExplanationEn:
      "Think about what you enjoy: working with computers and software, fixing machines, helping customers, creating handmade goods, outdoor nature work, or managing sales.",
    simpleExplanationTe:
      "మీకు ఏది ఉత్సాహం కలిగిస్తుందో ఆలోచించండి: కంప్యూటర్లు, యంత్రాల రిపేర్, కస్టమర్లకు సహాయం చేయడం, చేతితో వస్తువుల తయారీ, వ్యవసాయం లేదా వ్యాపార నిర్వహణ.",
    quickReplies: [
      { en: "Working with computers & tech", te: "కంప్యూటర్లు & సాంకేతికత" },
      { en: "Hands-on tools & repairs", te: "సాధనాలు & మరమ్మతు పనులు" },
      { en: "Healthcare & patient support", te: "ఆరోగ్య సేవలు & సంరక్షణ" },
      { en: "Creative designing & tailoring", te: "సృజనాత్మక డిజైనింగ్ & టైలరింగ్" },
      { en: "Business, finance & sales", te: "వ్యాపారం, ఫైనాన్స్ & అమ్మకాలు" },
    ],
  },
  {
    id: "careerGoals",
    index: 6,
    titleEn: "Career & Livelihood Goals",
    titleTe: "జీవనోపాధి లక్ష్యాలు",
    baseQuestionEn: "What is your primary livelihood goal? Would you prefer wage employment (a salaried job), self-employment (your own enterprise), or both?",
    baseQuestionTe: "మీ ప్రధాన జీవనోపాధి లక్ష్యం ఏమిటి? మీరు వేతన ఉపాధి (జీతం వచ్చే ఉద్యోగం), స్వయం ఉపాధి (స్వంత వ్యాపారం), లేదా రెండింటినీ ఇష్టపడతారా?",
    simpleExplanationEn:
      "Are you looking for a steady monthly paycheck working for an employer, or do you want the freedom of running your own shop or enterprise? Or perhaps both?",
    simpleExplanationTe:
      "మీరు స్థిరమైన నెలవారీ జీతం వచ్చే ఉద్యోగం చేయాలనుకుంటున్నారా, లేదా మీ స్వంత దుకాణం/వ్యాపారం ప్రారంభిస్తూ స్వతంత్రంగా ఉండాలనుకుంటున్నారా?",
    quickReplies: [
      { en: "Wage Employment (Salaried Job)", te: "వేతన ఉపాధి (జీతం వచ్చే ఉద్యోగం)" },
      { en: "Self-Employment (Own Business)", te: "స్వయం ఉపాధి (స్వంత వ్యాపారం)" },
      { en: "Both / Flexible", te: "రెండూ / సౌకర్యవంతమైనది" },
      { en: "Not decided yet", te: "ఇంకా నిర్ణయించుకోలేదు" },
    ],
  },
  {
    id: "locationPreferences",
    index: 7,
    titleEn: "Location & Work Environment",
    titleTe: "ప్రాంతం & పని వాతావరణం",
    baseQuestionEn: "Where do you prefer to work, and would you rather work indoors (desk/office), outdoors, or in a workshop/field setting?",
    baseQuestionTe: "మీరు ఎక్కడ పనిచేయడానికి ఇష్టపడతారు, మరియు ఆఫీస్ లోపల, బయట, లేదా వర్క్‌షాప్/ఫీల్డ్‌లో పనిచేయడానికి ప్రాధాన్యత ఇస్తారా?",
    simpleExplanationEn:
      "Do you need to work near your home district, or can you travel to other towns/cities? And do you prefer sitting at a desk, or an active physical environment?",
    simpleExplanationTe:
      "మీరు మీ స్వంత ఊరు లేదా జిల్లాకు దగ్గరలోనే పనిచేయాలనుకుంటున్నారా, లేదా వేరే నగరాలకు వెళ్లగలరా? అలాగే డెస్క్ పనినా లేక తిరుగుతూ చేసే పనా?",
    quickReplies: [
      { en: "Near my home district (Indoors/Office)", te: "నా స్వంత జిల్లాలోనే (ఆఫీస్ లోపల)" },
      { en: "Near my home district (Hands-on/Field)", te: "నా స్వంత జిల్లాలోనే (ఫీల్డ్/చేతి పని)" },
      { en: "Willing to relocate to town/city", te: "మరో నగరానికి వెళ్ళడానికి సిద్ధం" },
      { en: "Work from home / remote", te: "ఇంటి నుండే పని (వర్క్ ఫ్రమ్ హోమ్)" },
    ],
  },
  {
    id: "trainingConstraints",
    index: 8,
    titleEn: "Training Needs & Availability",
    titleTe: "శిక్షణ అవసరాలు & లభ్యత",
    baseQuestionEn: "Finally, what kind of training would help you achieve your goal, how much time can you dedicate, and are there any mobility or schedule considerations?",
    baseQuestionTe: "చివరగా, మీ లక్ష్యాన్ని చేరుకోవడానికి ఏ విధమైన శిక్షణ సహాయపడుతుంది, ఎంత సమయం కేటాయించగలరు, మరియు ఏదైనా ప్రయాణ లేదా సమయ పరిమితులు ఉన్నాయా?",
    simpleExplanationEn:
      "Would you prefer short practical training (1 to 3 months) or full-time courses? Also let us know if you have daily time constraints or mobility considerations.",
    simpleExplanationTe:
      "మీరు స్వల్పకాలిక ప్రాక్టికల్ ట్రైనింగ్ (1-3 నెలలు) ఇష్టపడతారా లేదా పూర్తి స్థాయి కోర్సా? అలాగే సమయ లేదా ప్రయాణ పరిమితులు ఏవైనా ఉన్నాయా?",
    quickReplies: [
      { en: "Short-term practical course (1-3 months)", te: "స్వల్పకాలిక ప్రాక్టికల్ కోర్సు (1-3 నెలలు)" },
      { en: "Flexible part-time evening/weekend", te: "పార్ట్-టైమ్ సాయంత్రం/వారాంతాల్లో" },
      { en: "Full-time certification course", te: "పూర్తి స్థాయి సర్టిఫికేషన్ కోర్సు" },
      { en: "No physical/mobility constraints", te: "శారీరక పరిమితులేమీ లేవు" },
    ],
  },
];

export function createEmptyStructuredProfile(): StructuredAssessmentProfile {
  return {
    education: { level: "", fieldOrCert: "", rawText: "", status: "unknown" },
    skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
    workExperience: { hasExperience: null, roles: [], tasks: [], duration: "", rawText: "", status: "unknown" },
    traditionalOccupation: { practiced: null, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
    currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
    interests: { preferredActivities: [], industries: [], rawText: "", status: "unknown" },
    careerGoals: { pathway: "", ambition: "", rawText: "", status: "unknown" },
    locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
    trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
  };
}

// ---------------------------------------------------------------------------
// Intent Detection Engine
// ---------------------------------------------------------------------------

export type UserIntent =
  | "repetition"
  | "simplification"
  | "unsure"
  | "no_experience"
  | "affirmation"
  | "edit_request"
  | "substantive_answer";

export function detectUserIntent(text: string): UserIntent {
  const t = text.trim().toLowerCase();

  // 1. Repetition Intent
  const repPatterns = [
    /\b(repeat|say (that )?again|can you repeat|once more|repeat the question|pardon|tell me again|say again)\b/i,
    /(మళ్ళీ|మళ్లీ|మరలా|మరోసారి|మరోమారు|పునరావృతం|మళ్ళి|మల్లి)/i,
  ];
  if (repPatterns.some((p) => p.test(t))) {
    return "repetition";
  }

  // 2. Simplification Intent ("I don't understand", "Explain simply")
  const simpPatterns = [
    /\b(don'?t understand|not understand|dont understand|did not understand|didn'?t understand|what does (that|this|it) mean|explain simply|simple explanation|give (an )?example|simpler|elaborate|clarify|mean by)\b/i,
    /(అర్థం కాలేదు|అర్ధం కాలేదు|అర్థంకాలేదు|సులభంగా|సులువుగా|ఉదాహరణ|వివరించండి|వివరణ|మరింత సులభంగా|అర్థం చేసుకోలేకపోయాను)/i,
  ];
  if (simpPatterns.some((p) => p.test(t))) {
    return "simplification";
  }

  // 3. Unsure / "I don't know" Intent
  const unsurePatterns = [
    /\b(don'?t know|dont know|not sure|no idea|cannot say|can'?t say|hard to say|not certain|i don'?t know)\b/i,
    /(తెలియదు|గుర్తులేదు|చెప్పలేను|ఖచ్చితంగా తెలియదు|ఐడియా లేదు|ఏమీ తెలియదు)/i,
  ];
  if (unsurePatterns.some((p) => p.test(t))) {
    return "unsure";
  }

  // 4. No experience intent
  const noExpPatterns = [
    /\b(never worked|no experience|haven'?t worked|have not worked|no job|fresher|first job|no work experience|zero experience)\b/i,
    /(పని చేయలేదు|అనుభవం లేదు|ఏ పనీ చేయలేదు|ఇంతవరకు పని చేయలేదు|ఎప్పుడూ చేయలేదు|మొదటిసారి|ఎలాంటి అనుభవం లేదు)/i,
  ];
  if (noExpPatterns.some((p) => p.test(t))) {
    return "no_experience";
  }

  // 5. Affirmation / Confirmation (used for summary review)
  const affirmPatterns = [
    /\b(confirm|yes|correct|looks good|fine|okay|all good|submit|done|proceed|looks accurate|perfect|accurate)\b/i,
    /(అవును|సరే|సరిగ్గా ఉంది|నిర్ధారించు|నిర్ధారించండి|బాగుంది|పూర్తి చేయి|సరిపోయింది|సరిగ్గానే ఉంది)/i,
  ];
  if (affirmPatterns.some((p) => p.test(t))) {
    return "affirmation";
  }

  // 6. Edit request (used for summary review)
  const editPatterns = [
    /\b(change|update|correct|instead of|edit|modify|actually|mistake)\b/i,
    /(మార్చండి|సవరించండి|తప్పు|మార్పు|బదులుగా|మార్చు)/i,
  ];
  if (editPatterns.some((p) => p.test(t))) {
    return "edit_request";
  }

  return "substantive_answer";
}

// ---------------------------------------------------------------------------
// Information Extraction & Domain Knowledge Unpacking
// ---------------------------------------------------------------------------

export function extractEducationInfo(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile; needsFollowUp: boolean; followUpQuestion?: { en: string; te: string } | undefined } {
  const t = text.toLowerCase();
  let level = profile.education.level;
  let field = profile.education.fieldOrCert;
  let needsFollowUp = false;
  let followUpQuestion: { en: string; te: string } | undefined;

  if (/\b(10th|ssc|tenth|10 th|పదవ|10వ)\b/i.test(t)) {
    level = "10th Class (SSC)";
  } else if (/\b(12th|inter|intermediate|plus two|12 th|ఇంటర్)\b/i.test(t)) {
    level = "12th / Intermediate";
    if (/\b(mpc|bipc|cec|hec|mec)\b/i.test(t)) {
      field = t.match(/\b(mpc|bipc|cec|hec|mec)\b/i)?.[0].toUpperCase() || "";
    }
  } else if (/\b(iti|vocational|trade|ఐటిఐ)\b/i.test(t)) {
    level = "ITI / Vocational Certificate";
    if (/\b(electrician|fitter|welder|diesel|mechanic|plumber)\b/i.test(t)) {
      field = t.match(/\b(electrician|fitter|welder|diesel|mechanic|plumber)\b/i)?.[0] || "";
    } else {
      needsFollowUp = true;
      followUpQuestion = {
        en: "That's great! Which ITI trade did you study (for example: electrician, fitter, welder, or mechanic)?",
        te: "చాలా మంచిది! ITI లో మీరు ఏ ట్రేడ్ చదివారు (ఉదాహరణకు: ఎలక్ట్రీషియన్, ఫిట్టర్, వెల్డర్, లేదా మెకానిక్)?",
      };
    }
  } else if (/\b(diploma|polytechnic|డిప్లొమా|పాలిటెక్నిక్)\b/i.test(t)) {
    level = "Polytechnic Diploma";
    if (/\b(mechanical|civil|electrical|eee|ece|computer|cse|automobile)\b/i.test(t)) {
      field = t.match(/\b(mechanical|civil|electrical|eee|ece|computer|cse|automobile)\b/i)?.[0] || "";
    } else {
      needsFollowUp = true;
      followUpQuestion = {
        en: "Polytechnic diploma is very practical. What was your branch or specialization?",
        te: "పాలిటెక్నిక్ డిప్లొమా చాలా ఉపయోగకరం. మీ బ్రాంచ్ లేదా స్పెషలైజేషన్ ఏమిటి?",
      };
    }
  } else if (/\b(degree|b\.?tech|b\.?e|b\.?sc|b\.?com|b\.?a|bba|bca|graduate|graduation|డిగ్రీ)\b/i.test(t)) {
    level = "Bachelor's Degree";
    if (/\b(computer|cse|mech|civil|ece|eee|commerce|accounts|arts|science|maths)\b/i.test(t)) {
      field = t.match(/\b(computer|cse|mech|civil|ece|eee|commerce|accounts|arts|science|maths)\b/i)?.[0] || "";
    } else if (!level) {
      needsFollowUp = true;
      followUpQuestion = {
        en: "Good to know! What was your degree subject or specialization (e.g., B.Com, B.Sc, B.Tech, BA)?",
        te: "మంచిది! మీ డిగ్రీ లేదా స్పెషలైజేషన్ ఏమిటి (ఉదాహరణకు: B.Com, B.Sc, B.Tech, BA)?",
      };
    }
  } else if (/\b(primary|5th|7th|8th|non-formal|no formal|స్కూల్|ప్రాథమిక)\b/i.test(t)) {
    level = "Primary / Non-formal schooling";
  } else {
    level = text.trim();
  }

  const updatedProfile: StructuredAssessmentProfile = {
    ...profile,
    education: {
      level: level || text.trim(),
      fieldOrCert: field,
      rawText: text.trim(),
      status: "known",
    },
  };

  return { updatedProfile, needsFollowUp, followUpQuestion };
}

export function extractSkillsInfo(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile; needsFollowUp: boolean; followUpQuestion?: { en: string; te: string } } {
  const t = text.toLowerCase();
  const practical = new Set(profile.skills.practicalSkills);
  const technical = new Set(profile.skills.technicalSkills);
  const tools = new Set(profile.skills.toolsOrEquipment);

  // Farming & agriculture skills
  if (/\b(farm|farming|irrigation|seeds|crops|harvest|paddy|dairy|cattle|tractor|వ్యవసాయం|పొలం|నీటి పారుదల|విత్తనాలు|పంటలు)\b/i.test(t)) {
    practical.add("Agriculture & crop management");
    if (/\b(irrigation|నీటి)\b/i.test(t)) practical.add("Irrigation management");
    if (/\b(seeds|విత్తన)\b/i.test(t)) practical.add("Seed sowing & treatment");
    if (/\b(tractor|equipment|ట్రాక్టర్)\b/i.test(t)) tools.add("Tractor & farm machinery");
  }

  // Tailoring & garments
  if (/\b(tailor|tailoring|stitching|sewing|garment|cutting|dress|కుట్టు|బట్టలు)\b/i.test(t)) {
    practical.add("Tailoring & garment making");
    if (/\b(cutting|pattern)\b/i.test(t)) practical.add("Fabric cutting & patterns");
    tools.add("Sewing machine");
  }

  // Electrical & mechanical
  if (/\b(electric|electrician|wiring|motor|pump|ac|refrigerator|repair|mechanic|ఎలక్ట్రికల్|రిపేర్)\b/i.test(t)) {
    technical.add("Electrical wiring & maintenance");
    if (/\b(motor|pump)\b/i.test(t)) practical.add("Motor & pump maintenance");
    tools.add("Multimeter & hand tools");
  }

  // Driving & automotive
  if (/\b(driv|driver|driving|vehicle|car|auto|bike|డ్రైవింగ్|వాహనం)\b/i.test(t)) {
    practical.add("Driving & basic vehicle maintenance");
    tools.add("Four-wheeler / Two-wheeler");
  }

  // Computer & digital
  if (/\b(computer|laptop|typing|ms office|excel|internet|smartphone|tally|కంప్యూటర్|స్మార్ట్‌ఫోన్)\b/i.test(t)) {
    technical.add("Computer & digital literacy");
    if (/\b(excel|tally|accounts)\b/i.test(t)) technical.add("Tally / MS Excel");
    tools.add("Computer / Smartphone");
  }

  // Sales, cooking, construction
  if (/\b(cook|cooking|chef|hotel|catering|వంట)\b/i.test(t)) practical.add("Cooking & catering");
  if (/\b(sales|retail|counter|customer|shop|దుకాణం|అమ్మకాలు)\b/i.test(t)) practical.add("Retail sales & customer service");
  if (/\b(carpenter|wood|mason|construction|మేస్త్రీ|వడ్రంగి)\b/i.test(t)) practical.add("Carpentry & construction");

  // If user just typed something custom
  if (practical.size === 0 && technical.size === 0) {
    practical.add(text.trim());
  }

  const updatedProfile: StructuredAssessmentProfile = {
    ...profile,
    skills: {
      practicalSkills: Array.from(practical),
      technicalSkills: Array.from(technical),
      toolsOrEquipment: Array.from(tools),
      rawText: text.trim(),
      status: "known",
    },
  };

  return { updatedProfile, needsFollowUp: false };
}

export function extractExperienceInfo(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile; needsFollowUp: boolean; followUpQuestion?: { en: string; te: string } } {
  const t = text.toLowerCase();

  // If user says no experience
  if (detectUserIntent(text) === "no_experience") {
    return {
      updatedProfile: {
        ...profile,
        workExperience: {
          hasExperience: false,
          roles: [],
          tasks: [],
          duration: "none",
          rawText: text.trim(),
          status: "known",
        },
      },
      needsFollowUp: false,
    };
  }

  // Parse duration if stated (e.g. "two years", "2 years", "6 months")
  const durationMatch = text.match(/\b(\d+|one|two|three|four|five|six)\s+(year|years|month|months|సంవత్సర|నెలల)\b/i);
  const duration = durationMatch ? durationMatch[0] : "";

  // Unpack farming / informal work
  const isFarming = /\b(farm|farming|father|field|crops|వ్యవసాయం|పొలం|నాన్న)\b/i.test(t);
  const isTailoring = /\b(tailor|shop|stitching|garment|కుట్టు|దుకాణం)\b/i.test(t);
  const hasSpecificTasks = /\b(irrigation|seeds|tractor|cutting|sales|billing|inventory|delivery|నీటి|విత్తన|డ్రైవింగ్)\b/i.test(t);

  const roles = [...profile.workExperience.roles];
  const tasks = [...profile.workExperience.tasks];

  if (isFarming && !roles.includes("Family Agriculture / Farming")) {
    roles.push("Family Agriculture / Farming");
  }
  if (isTailoring && !roles.includes("Tailoring & Garments")) {
    roles.push("Tailoring & Garments");
  }
  if (!roles.length) {
    roles.push(text.trim());
  }

  // Check if we need follow-up for informal farming/tailoring experience without tasks
  let needsFollowUp = false;
  let followUpQuestion: { en: string; te: string } | undefined;

  if (isFarming && !hasSpecificTasks) {
    needsFollowUp = true;
    followUpQuestion = {
      en: "That's very valuable practical experience! What specific tasks do you usually handle on the farm? (For example: irrigation, seed sowing, tractor operation, harvesting, or selling produce?)",
      te: "అది చాలా విలువైన ఆచరణాత్మక అనుభవం! వ్యవసాయంలో మీరు సాధారణంగా ఏ పనులు చేస్తారు? (ఉదాహరణకు: నీటి పారుదల, విత్తనాలు వేయడం, ట్రాక్టర్ నడపడం, పంట కోత లేదా మార్కెట్లో అమ్మడం?)",
    };
  } else if (isTailoring && !hasSpecificTasks) {
    needsFollowUp = true;
    followUpQuestion = {
      en: "Tailoring is a great skill! What tasks did you perform (like fabric cutting, machine stitching, alterations, or dealing with customers)?",
      te: "టైలరింగ్ చాలా మంచి నైపుణ్యం! అందులో మీరు ఏయే పనులు చేశారు (బట్టల కటింగ్, మెషిన్ కుట్టు, ఆల్టరేషన్స్ లేదా కస్టమర్లతో మాట్లాడటం)?",
    };
  }

  // Extract any skills revealed by this answer into profile.skills as well
  const { updatedProfile: withSkills } = extractSkillsInfo(text, profile);

  const updatedProfile: StructuredAssessmentProfile = {
    ...withSkills,
    workExperience: {
      hasExperience: true,
      roles,
      tasks: hasSpecificTasks ? [...tasks, text.trim()] : tasks,
      duration: duration || profile.workExperience.duration,
      rawText: text.trim(),
      status: needsFollowUp ? "needs_clarification" : "known",
    },
  };

  return { updatedProfile, needsFollowUp, followUpQuestion };
}

export function extractTraditionalOccupation(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile; needsFollowUp: boolean; followUpQuestion?: { en: string; te: string } } {
  const t = text.toLowerCase();
  const isNone = /\b(no|none|not practicing|nothing|don'?t have|లేదు|ఏమీ లేదు|చేయడం లేదు)\b/i.test(t);

  if (isNone) {
    return {
      updatedProfile: {
        ...profile,
        traditionalOccupation: {
          practiced: false,
          occupationName: "None",
          practicalKnowledge: [],
          rawText: text.trim(),
          status: "known",
        },
      },
      needsFollowUp: false,
    };
  }

  let occupationName = text.trim();
  const knowledge: string[] = [];
  let needsFollowUp = false;
  let followUpQuestion: { en: string; te: string } | undefined;

  const isFarming = /\b(farm|farming|agriculture|paddy|dairy|livestock|cattle|father|వ్యవసాయం|పాడి|పశువుల|పొలం|నాన్న)\b/i.test(t);
  const hasSpecificTasks = /\b(irrigation|seeds|crops|tractor|harvest|soil|cutting|loom|నీటి|విత్తన|కోత|ట్రాక్టర్|మగ్గం)\b/i.test(t);

  if (isFarming) {
    occupationName = "Agriculture & Livestock";
    knowledge.push("Crop cultivation", "Animal care", "Soil & water management");
    if (!hasSpecificTasks) {
      needsFollowUp = true;
      followUpQuestion = {
        en: "That's very valuable practical experience! What specific tasks do you usually handle on the farm? (For example: irrigation, seed sowing, operating tractors/equipment, harvesting, or selling produce?)",
        te: "అది చాలా విలువైన ఆచరణాత్మక అనుభవం! వ్యవసాయంలో మీరు సాధారణంగా ఏ పనులు చేస్తారు? (ఉదాహరణకు: నీటి పారుదల, విత్తనాలు వేయడం, ట్రాక్టర్ లేదా పరికరాలు నడపడం, పంట కోత, లేదా మార్కెట్లో అమ్మడం?)",
      };
    }
  } else if (/\b(weav|loom|handloom|cotton|silk|చేనేత|మగ్గం)\b/i.test(t)) {
    occupationName = "Handloom & Weaving";
    knowledge.push("Yarn processing", "Loom operation", "Fabric design");
    if (!hasSpecificTasks) {
      needsFollowUp = true;
      followUpQuestion = {
        en: "Handloom weaving is a wonderful craft! What specific tasks do you handle (e.g. yarn preparation, frame setting, weaving, or dyeing)?",
        te: "చేనేత చాలా గొప్ప వృత్తి! అందులో మీరు ఏయే పనులు చేస్తారు (నూలు సిద్ధం చేయడం, మగ్గం అమరిక, నేత లేదా రంగులు వేయడం)?",
      };
    }
  } else if (/\b(potter|clay|కుండలు|మట్టి)\b/i.test(t)) {
    occupationName = "Pottery & Clay work";
    knowledge.push("Clay preparation", "Wheel shaping", "Kiln firing");
  } else if (/\b(carpent|wood|వడ్రంగి|చెక్క)\b/i.test(t)) {
    occupationName = "Carpentry";
    knowledge.push("Wood cutting", "Joinery", "Furniture making");
  }

  // Also reflect in skills
  const { updatedProfile: withSkills } = extractSkillsInfo(text, profile);

  return {
    updatedProfile: {
      ...withSkills,
      traditionalOccupation: {
        practiced: true,
        occupationName,
        practicalKnowledge: knowledge,
        rawText: text.trim(),
        status: needsFollowUp ? "needs_clarification" : "known",
      },
    },
    needsFollowUp,
    followUpQuestion,
  };
}

export function extractCurrentLivelihood(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile } {
  return {
    updatedProfile: {
      ...profile,
      currentLivelihood: {
        statusText: text.trim(),
        rawText: text.trim(),
        status: "known",
      },
    },
  };
}

export function extractInterestsInfo(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile } {
  const activities: string[] = [];
  const industries: string[] = [];
  const t = text.toLowerCase();

  if (/\b(computer|tech|software|it|కంప్యూటర్|ఐటీ)\b/i.test(t)) {
    activities.push("Computer operations");
    industries.push("Information Technology");
  }
  if (/\b(machine|motor|repair|mechanical|యంత్రాలు|రిపేర్)\b/i.test(t)) {
    activities.push("Equipment repair & maintenance");
    industries.push("Automotive & Manufacturing");
  }
  if (/\b(health|hospital|nursing|patient|వైద్యం|ఆసుపత్రి)\b/i.test(t)) {
    activities.push("Patient care & wellness");
    industries.push("Healthcare");
  }
  if (/\b(tailor|design|fashion|garment|కుట్టు|ఫ్యాషన్)\b/i.test(t)) {
    activities.push("Garment design & tailoring");
    industries.push("Apparel & Textiles");
  }
  if (/\b(business|shop|retail|sales|వ్యాపారం|దుకాణం)\b/i.test(t)) {
    activities.push("Store management & sales");
    industries.push("Retail & Trade");
  }

  if (!activities.length) activities.push(text.trim());

  return {
    updatedProfile: {
      ...profile,
      interests: {
        preferredActivities: activities,
        industries,
        rawText: text.trim(),
        status: "known",
      },
    },
  };
}

export function extractCareerGoals(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile } {
  const t = text.toLowerCase();
  let pathway: "wage" | "self" | "both" | "undecided" = "undecided";

  if (/\b(both|either|two|రెండు|రెండునూ)\b/i.test(t)) {
    pathway = "both";
  } else if (/\b(self|own|business|shop|enterprise|freelance|start|store|స్వయం|స్వంత|వ్యాపారం|దుకాణం)\b/i.test(t)) {
    pathway = "self";
  } else if (/\b(wage|job|salary|company|office|employment|ఉద్యోగం|జీతం)\b/i.test(t)) {
    pathway = "wage";
  }

  return {
    updatedProfile: {
      ...profile,
      careerGoals: {
        pathway,
        ambition: text.trim(),
        rawText: text.trim(),
        status: "known",
      },
    },
  };
}

export function extractLocationPreferences(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile } {
  const t = text.toLowerCase();
  let env = "Flexible";
  if (/\b(indoor|office|desk|లోపల|ఆఫీస్)\b/i.test(t)) env = "Indoors / Office";
  else if (/\b(outdoor|field|open|బయట|ఫీల్డ్)\b/i.test(t)) env = "Outdoors / Field";
  else if (/\b(workshop|factory|hands-on|వర్క్‌షాప్)\b/i.test(t)) env = "Workshop / Physical";

  let travel = "Near hometown";
  if (/\b(relocate|anywhere|other city|travel|మరో నగరం|వెళ్లగలను)\b/i.test(t)) travel = "Willing to relocate";
  else if (/\b(home|remote|ఇంటి నుండే)\b/i.test(t)) travel = "Work from home";

  return {
    updatedProfile: {
      ...profile,
      locationPreferences: {
        preferredRegion: text.trim(),
        workEnvironment: env,
        willingnessToRelocate: travel,
        rawText: text.trim(),
        status: "known",
      },
    },
  };
}

export function extractTrainingConstraints(
  text: string,
  profile: StructuredAssessmentProfile
): { updatedProfile: StructuredAssessmentProfile } {
  return {
    updatedProfile: {
      ...profile,
      trainingConstraints: {
        preferredMode: text.trim(),
        availableTime: text.trim(),
        mobilityOrConstraints: text.trim(),
        rawText: text.trim(),
        status: "known",
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Adaptive Conversation Cycle Coordinator
// ---------------------------------------------------------------------------

export interface ProcessTurnResult {
  nextProfile: StructuredAssessmentProfile;
  assistantMessage: {
    en: string;
    te: string;
    isFollowUp?: boolean;
    isClarification?: boolean;
    isRepetition?: boolean;
    isSummary?: boolean;
  };
  nextAreaIndex: number;
  isReadyForSummary: boolean;
  isCompleted: boolean;
  clarificationCount: number;
}

export function processConversationTurn(params: {
  userInput: string;
  currentAreaIndex: number;
  profile: StructuredAssessmentProfile;
  clarificationCount: number;
  isReviewingSummary: boolean;
  isFollowUpActive: boolean;
}): ProcessTurnResult {
  const {
    userInput,
    currentAreaIndex,
    profile,
    clarificationCount,
    isReviewingSummary,
    isFollowUpActive,
  } = params;

  const intent = detectUserIntent(userInput);
  const currentArea = ASSESSMENT_AREAS[currentAreaIndex];

  // =========================================================================
  // Case A: User is reviewing the summary card before final completion
  // =========================================================================
  if (isReviewingSummary) {
    if (intent === "affirmation" || intent === "substantive_answer" && /^(ok|okay|yes|done|confirm|fine|సరే|అవును)/i.test(userInput.trim())) {
      return {
        nextProfile: profile,
        assistantMessage: {
          en: "Wonderful! Your livelihood profile is completely recorded and ready. You can now explore your NSQF-aligned skill pathways and personalized recommendations.",
          te: "అద్భుతం! మీ జీవనోపాధి ప్రొఫైల్ పూర్తిగా నమోదైంది. ఇప్పుడు మీరు మీ నైపుణ్య మార్గాలు మరియు వ్యక్తిగతీకరించిన సిఫార్సులను అన్వేషించవచ్చు.",
          isSummary: true,
        },
        nextAreaIndex: ASSESSMENT_AREAS.length,
        isReadyForSummary: false,
        isCompleted: true,
        clarificationCount: 0,
      };
    }

    // User wants to edit or provided an edit
    const editLower = userInput.toLowerCase();
    let updatedProfile = { ...profile };
    let fieldEdited = "profile";

    if (/\b(education|study|degree|10th|12th|చదువు|విద్య)\b/i.test(editLower)) {
      const res = extractEducationInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      fieldEdited = "education";
    } else if (/\b(skill|repair|driving|typing|నైపుణ్యం)\b/i.test(editLower)) {
      const res = extractSkillsInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      fieldEdited = "skills";
    } else if (/\b(experience|work|job|పని|అనుభవం)\b/i.test(editLower)) {
      const res = extractExperienceInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      fieldEdited = "work experience";
    } else if (/\b(goal|wage|self|business|లక్ష్యం|వ్యాపారం|ఉద్యోగం)\b/i.test(editLower)) {
      const res = extractCareerGoals(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      fieldEdited = "career goals";
    }

    return {
      nextProfile: updatedProfile,
      assistantMessage: {
        en: `I have updated your ${fieldEdited}. Please review the summary below and click "Confirm" to complete your assessment, or let me know if anything else needs updating.`,
        te: `మీ ${fieldEdited} వివరాలను సవరించాను. దయచేసి క్రింది సారాంశాన్ని సమీక్షించి, పూర్తి చేయడానికి "నిర్ధారించు" క్లిక్ చేయండి.`,
        isSummary: true,
      },
      nextAreaIndex: currentAreaIndex,
      isReadyForSummary: true,
      isCompleted: false,
      clarificationCount: 0,
    };
  }

  // =========================================================================
  // Case B: User asks to repeat the current question
  // =========================================================================
  if (intent === "repetition") {
    const qTextEn = currentArea.baseQuestionEn;
    const qTextTe = currentArea.baseQuestionTe;
    return {
      nextProfile: profile,
      assistantMessage: {
        en: `Sure, let me repeat the question: ${qTextEn}`,
        te: `తప్పకుండా, ప్రశ్నను మళ్లీ చెబుతున్నాను: ${qTextTe}`,
        isRepetition: true,
      },
      nextAreaIndex: currentAreaIndex,
      isReadyForSummary: false,
      isCompleted: false,
      clarificationCount,
    };
  }

  // =========================================================================
  // Case C: User asks for a simpler explanation ("I don't understand")
  // =========================================================================
  if (intent === "simplification") {
    return {
      nextProfile: profile,
      assistantMessage: {
        en: `No problem at all! Let me explain simply: ${currentArea.simpleExplanationEn}`,
        te: `పర్వాలేదండి! సులభంగా వివరిస్తాను: ${currentArea.simpleExplanationTe}`,
        isClarification: true,
      },
      nextAreaIndex: currentAreaIndex,
      isReadyForSummary: false,
      isCompleted: false,
      clarificationCount: clarificationCount + 1,
    };
  }

  // =========================================================================
  // Case D: User is unsure ("I don't know" / "తెలియదు")
  // =========================================================================
  if (intent === "unsure") {
    // If first time asking for this area, offer gentle examples and non-pressuring prompt
    if (clarificationCount < 2) {
      return {
        nextProfile: profile,
        assistantMessage: {
          en: `That's completely okay! Let's think about everyday practical things. ${currentArea.simpleExplanationEn} Feel free to describe whatever comes to mind.`,
          te: `పర్వాలేదండి! రోజువారీ విషయాల గురించి ఆలోచించండి. ${currentArea.simpleExplanationTe} మీకు ఏది గుర్తొస్తే అది నిరభ్యంతరంగా చెప్పవచ్చు.`,
          isClarification: true,
        },
        nextAreaIndex: currentAreaIndex,
        isReadyForSummary: false,
        isCompleted: false,
        clarificationCount: clarificationCount + 1,
      };
    } else {
      // Reached limit of clarification attempts: mark unknown and advance gracefully
      const nextIdx = currentAreaIndex + 1;
      const isDone = nextIdx >= ASSESSMENT_AREAS.length;
      const nextArea = isDone ? null : ASSESSMENT_AREAS[nextIdx];

      return {
        nextProfile: profile,
        assistantMessage: {
          en: `No worries at all! We can explore that together as we go. ${
            nextArea ? `Next, ${nextArea.baseQuestionEn}` : "Let's review what we have gathered so far."
          }`,
          te: `ఏమీ చింతించకండి! మనం ముందుకు సాగే కొద్దీ దీన్ని తెలుసుకోవచ్చు. ${
            nextArea ? `తరువాత, ${nextArea.baseQuestionTe}` : "ఇప్పటివరకు సేకరించిన వివరాలను సమీక్షిద్దాం."
          }`,
        },
        nextAreaIndex: nextIdx,
        isReadyForSummary: isDone,
        isCompleted: false,
        clarificationCount: 0,
      };
    }
  }

  // =========================================================================
  // Case E: Substantive Answer Processing across the 9 Areas
  // =========================================================================
  let updatedProfile = { ...profile };
  let needsFollowUp = false;
  let followUpQuestion: { en: string; te: string } | undefined;

  switch (currentArea.id) {
    case "education": {
      const res = extractEducationInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      needsFollowUp = res.needsFollowUp && !isFollowUpActive;
      followUpQuestion = res.followUpQuestion;
      break;
    }
    case "skills": {
      const res = extractSkillsInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      needsFollowUp = res.needsFollowUp && !isFollowUpActive;
      followUpQuestion = res.followUpQuestion;
      break;
    }
    case "workExperience": {
      const res = extractExperienceInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      needsFollowUp = res.needsFollowUp && !isFollowUpActive;
      followUpQuestion = res.followUpQuestion;
      break;
    }
    case "traditionalOccupation": {
      const res = extractTraditionalOccupation(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      needsFollowUp = res.needsFollowUp && !isFollowUpActive;
      followUpQuestion = res.followUpQuestion;
      break;
    }
    case "currentLivelihood": {
      const res = extractCurrentLivelihood(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      break;
    }
    case "interests": {
      const res = extractInterestsInfo(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      break;
    }
    case "careerGoals": {
      const res = extractCareerGoals(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      break;
    }
    case "locationPreferences": {
      const res = extractLocationPreferences(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      break;
    }
    case "trainingConstraints": {
      const res = extractTrainingConstraints(userInput, updatedProfile);
      updatedProfile = res.updatedProfile;
      break;
    }
  }

  // If a follow-up is needed for this area (e.g., farming tasks or degree subject):
  if (needsFollowUp && followUpQuestion) {
    return {
      nextProfile: updatedProfile,
      assistantMessage: {
        en: followUpQuestion.en,
        te: followUpQuestion.te,
        isFollowUp: true,
      },
      nextAreaIndex: currentAreaIndex, // stay on current area for follow-up
      isReadyForSummary: false,
      isCompleted: false,
      clarificationCount: clarificationCount + 1,
    };
  }

  // Check if any upcoming area was already answered in earlier responses
  let nextIdx = currentAreaIndex + 1;

  // Example: if user already gave details on traditional occupation during work experience
  if (
    nextIdx === 3 && // traditionalOccupation
    updatedProfile.traditionalOccupation.status === "known" &&
    updatedProfile.traditionalOccupation.practiced !== null
  ) {
    // Already know traditional occupation, can acknowledge and skip or ask quick confirmation
    nextIdx++;
  }

  const isDone = nextIdx >= ASSESSMENT_AREAS.length;
  const nextArea = isDone ? null : ASSESSMENT_AREAS[nextIdx];

  // Acknowledgment + Transition
  let ackEn = "Got it, thank you!";
  let ackTe = "సరే, ధన్యవాదాలు!";

  if (currentArea.id === "education") {
    ackEn = `Understood. Education recorded as ${updatedProfile.education.level}.`;
    ackTe = `అర్థమైంది. మీ విద్యార్హత ${updatedProfile.education.level} గా నమోదైంది.`;
  } else if (currentArea.id === "workExperience") {
    if (updatedProfile.workExperience.hasExperience === false) {
      ackEn = "That is completely fine! Everyone starts somewhere. Let's focus on practical abilities and interests.";
      ackTe = "పర్వాలేదండి, ఎటువంటి సమస్య లేదు! ప్రతి ఒక్కరూ ఎక్కడో ఒకచోట ప్రారంభిస్తారు. మీకు నచ్చిన పనులు మరియు ఆసక్తులపై దృష్టి పెడదాం.";
    } else {
      ackEn = `Recorded your work experience.`;
      ackTe = `మీ పని అనుభవాన్ని నమోదు చేసుకున్నాను.`;
    }
  }

  const assistantMessageEn = isDone
    ? `${ackEn} That covers all our key assessment areas! Here is a summary of your profile.`
    : `${ackEn} ${nextArea?.baseQuestionEn}`;

  const assistantMessageTe = isDone
    ? `${ackTe} మన ప్రధాన అంచనా రంగాలు పూర్తయ్యాయి! మీ ప్రొఫైల్ సారాంశం క్రింద ఉంది.`
    : `${ackTe} ${nextArea?.baseQuestionTe}`;

  return {
    nextProfile: updatedProfile,
    assistantMessage: {
      en: assistantMessageEn,
      te: assistantMessageTe,
    },
    nextAreaIndex: nextIdx,
    isReadyForSummary: isDone,
    isCompleted: false,
    clarificationCount: 0,
  };
}

/**
 * Generate human-readable profile summary in English and Telugu
 */
export function generateProfileSummary(profile: StructuredAssessmentProfile, language: Language): {
  title: string;
  items: { label: string; value: string; status: AssessmentFieldStatus }[];
} {
  const isTe = language === "te";
  const missing = isTe ? "ఇంకా అందించలేదు" : "Not provided yet";

  const allSkills = [
    ...profile.skills.practicalSkills,
    ...profile.skills.technicalSkills,
    ...profile.skills.toolsOrEquipment,
  ].filter(Boolean);

  const expText =
    profile.workExperience.hasExperience === false
      ? isTe
        ? "గత పని అనుభవం లేదు (కొత్త అభ్యాసకుడు)"
        : "No previous work experience (Fresh learner)"
      : profile.workExperience.roles.length > 0
      ? `${profile.workExperience.roles.join(", ")}${
          profile.workExperience.duration ? ` (${profile.workExperience.duration})` : ""
        }`
      : profile.workExperience.rawText || missing;

  const tradText =
    profile.traditionalOccupation.practiced === false
      ? isTe
        ? "సాంప్రదాయ వృత్తులేమీ లేవు"
        : "No traditional occupation"
      : profile.traditionalOccupation.occupationName || profile.traditionalOccupation.rawText || missing;

  const careerGoalText =
    profile.careerGoals.pathway === "self"
      ? isTe
        ? "స్వయం ఉపాధి (స్వంత వ్యాపారం)"
        : "Self-Employment (Own Business)"
      : profile.careerGoals.pathway === "wage"
      ? isTe
        ? "వేతన ఉపాధి (జీతం వచ్చే ఉద్యోగం)"
        : "Wage Employment (Salaried Job)"
      : profile.careerGoals.pathway === "both"
      ? isTe
        ? "రెండూ (వేతన మరియు స్వయం ఉపాధి)"
        : "Both (Wage & Self-Employment)"
      : profile.careerGoals.ambition || missing;

  return {
    title: isTe ? "మీ జీవనోపాధి ప్రొఫైల్ సారాంశం" : "Your Livelihood Profile Summary",
    items: [
      {
        label: isTe ? "1. విద్యార్హత" : "1. Education & Qualifications",
        value: profile.education.level
          ? `${profile.education.level}${profile.education.fieldOrCert ? ` - ${profile.education.fieldOrCert}` : ""}`
          : missing,
        status: profile.education.status,
      },
      {
        label: isTe ? "2. నైపుణ్యాలు & సాధనాలు" : "2. Skills & Equipment",
        value: allSkills.length > 0 ? allSkills.join(", ") : missing,
        status: profile.skills.status,
      },
      {
        label: isTe ? "3. పని అనుభవం" : "3. Work Experience",
        value: expText,
        status: profile.workExperience.status,
      },
      {
        label: isTe ? "4. సాంప్రదాయ / కుటుంబ వృత్తి" : "4. Traditional / Family Occupation",
        value: tradText,
        status: profile.traditionalOccupation.status,
      },
      {
        label: isTe ? "5. ప్రస్తుత పరిస్థితి" : "5. Current Livelihood Status",
        value: profile.currentLivelihood.statusText || missing,
        status: profile.currentLivelihood.status,
      },
      {
        label: isTe ? "6. ఆసక్తులు & ఇష్టాలు" : "6. Interests & Activities",
        value: profile.interests.preferredActivities.join(", ") || profile.interests.rawText || missing,
        status: profile.interests.status,
      },
      {
        label: isTe ? "7. జీవనోపాధి లక్ష్యం" : "7. Career & Livelihood Goals",
        value: careerGoalText,
        status: profile.careerGoals.status,
      },
      {
        label: isTe ? "8. ప్రాంతం & పని వాతావరణం" : "8. Location & Work Preferences",
        value: profile.locationPreferences.workEnvironment
          ? `${profile.locationPreferences.workEnvironment} (${profile.locationPreferences.willingnessToRelocate})`
          : profile.locationPreferences.rawText || missing,
        status: profile.locationPreferences.status,
      },
      {
        label: isTe ? "9. శిక్షణ అవసరాలు & లభ్యత" : "9. Training Needs & Constraints",
        value: profile.trainingConstraints.preferredMode || profile.trainingConstraints.rawText || missing,
        status: profile.trainingConstraints.status,
      },
    ],
  };
}
