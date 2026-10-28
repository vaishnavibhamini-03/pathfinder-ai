/**
 * LIFEPath AI — Canonical Skill Catalog & Dictionary
 *
 * Provides a standardized collection of canonical occupational skills,
 * categories, descriptions, and multi-lingual synonym patterns (English & Telugu).
 */

import type { CanonicalSkillDefinition, SkillCategory } from "@/types/skills";

export const CANONICAL_SKILL_CATALOG: CanonicalSkillDefinition[] = [
  // -------------------------------------------------------------------------
  // 1. Technical & Digital Skills
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-dig-01",
    canonical_name: "Computer Literacy & Office Applications",
    canonical_name_te: "కంప్యూటర్ పరిజ్ఞానం & ఆఫీస్ అప్లికేషన్స్",
    category: "technical_digital",
    description: "Ability to operate personal computers, word processors, spreadsheets, and basic productivity software.",
    description_te: "కంప్యూటర్లు, ఎంఎస్ ఆఫీస్, వర్డ్, ఎక్సెల్ మరియు ప్రాథమిక సాఫ్ట్‌వేర్ ఉపయోగించే సామర్థ్యం.",
    synonyms_en: [
      "computer",
      "computer use",
      "computer literacy",
      "ms office",
      "excel",
      "word",
      "powerpoint",
      "spreadsheet",
      "pc operation",
      "operating computers",
    ],
    synonyms_te: ["కంప్యూటర్", "కంప్యూటర్ వాడకం", "ఎంఎస్ ఆఫీస్", "ఎక్సెల్", "సిస్టమ్ వాడటం"],
  },
  {
    skill_id: "sk-dig-02",
    canonical_name: "Smartphone & Digital Citizen Services",
    canonical_name_te: "స్మార్ట్‌ఫోన్ & డిజిటల్ పౌర సేవలు",
    category: "technical_digital",
    description: "Proficiency in mobile devices, digital payments, internet browsing, and online government/citizen portals.",
    description_te: "స్మార్ట్‌ఫోన్, ఆన్‌లైన్ చెల్లింపులు (యూపీఐ), ఇంటర్నెట్ మరియు ప్రభుత్వ డిజిటల్ సేవల వాడకం.",
    synonyms_en: [
      "smartphone",
      "mobile use",
      "online payments",
      "upi",
      "digital payments",
      "internet browsing",
      "online portals",
    ],
    synonyms_te: ["స్మార్ట్‌ఫోన్", "మొబైల్ వాడకం", "ఆన్‌లైన్ చెల్లింపులు", "ఇంటర్నెట్"],
  },
  {
    skill_id: "sk-dig-03",
    canonical_name: "Software Programming & Coding",
    canonical_name_te: "సాఫ్ట్‌వేర్ ప్రోగ్రామింగ్ & కోడింగ్",
    category: "technical_digital",
    description: "Writing, testing, and maintaining software code using modern programming languages and frameworks.",
    description_te: "కంప్యూటర్ ప్రోగ్రామింగ్ లాంగ్వేజ్‌లు మరియు కోడింగ్ ద్వారా సాఫ్ట్‌వేర్ అభివృద్ధి చేయడం.",
    synonyms_en: [
      "coding",
      "programming",
      "software development",
      "python",
      "java",
      "javascript",
      "web development",
      "html",
      "css",
      "software engineer",
    ],
    synonyms_te: ["కోడింగ్", "ప్రోగ్రామింగ్", "సాఫ్ట్‌వేర్", "వెబ్ డెవలప్‌మెంట్"],
  },

  // -------------------------------------------------------------------------
  // 2. Agriculture & Allied Activities
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-agr-01",
    canonical_name: "Crop Care & Cultivation",
    canonical_name_te: "పంటల పెంపకం & సాగు నిర్వహణ",
    category: "agriculture_allied",
    description: "Techniques for soil preparation, crop lifecycle monitoring, pest management, and crop harvesting.",
    description_te: "నేల తయారీ, పంటల సాగు, చీడపీడల నివారణ మరియు పంట కోత నిర్వహణ.",
    synonyms_en: [
      "farming",
      "crop care",
      "cultivation",
      "agriculture",
      "growing crops",
      "paddy farming",
      "harvesting",
      "farm work",
      "help on farm",
      "field work",
    ],
    synonyms_te: ["వ్యవసాయం", "పంటల సాగు", "పొలం పని", "చేను పని", "వరి సాగు"],
  },
  {
    skill_id: "sk-agr-02",
    canonical_name: "Irrigation & Water Management",
    canonical_name_te: "నీటి పారుదల & జల నిర్వహణ",
    category: "agriculture_allied",
    description: "Planning and operating agricultural water delivery, including drip, sprinkler, and canal irrigation.",
    description_te: "బిందు సేద్యం, స్ప్రింక్లర్లు మరియు కాల్వల ద్వారా పొలాలకు సమర్థవంతమైన నీటి పారుదల నిర్వహణ.",
    synonyms_en: [
      "irrigation",
      "watering crops",
      "drip irrigation",
      "water supply",
      "field watering",
      "canal irrigation",
      "borewell watering",
    ],
    synonyms_te: ["నీటి పారుదల", "నీరు పెట్టడం", "డ్రిప్ ఇరిగేషన్", "పొలానికి నీరు"],
  },
  {
    skill_id: "sk-agr-03",
    canonical_name: "Seed Sowing & Treatment",
    canonical_name_te: "విత్తనాల ఎంపిక & విత్తడం",
    category: "agriculture_allied",
    description: "Selection of quality seeds, pre-sowing treatments, nursery raising, and controlled transplantation.",
    description_te: "నాణ్యమైన విత్తనాల ఎంపిక, విత్తన శుద్ధి మరియు సరైన పద్ధతిలో విత్తనాలు నాటడం.",
    synonyms_en: [
      "seeds",
      "sowing seeds",
      "seed sowing",
      "seed treatment",
      "planting seeds",
      "nursery raising",
      "transplantation",
    ],
    synonyms_te: ["విత్తనాలు వేయడం", "విత్తనాలు", "విత్తన శుద్ధి", "మొక్కలు నాటడం"],
  },
  {
    skill_id: "sk-agr-04",
    canonical_name: "Agricultural Machinery & Tractor Operation",
    canonical_name_te: "వ్యవసాయ యంత్రాలు & ట్రాక్టర్ నిర్వహణ",
    category: "agriculture_allied",
    description: "Operating and basic maintenance of tractors, rotavators, power tillers, and motorized agricultural equipment.",
    description_te: "ట్రాక్టర్లు, రోటవేటర్లు మరియు ఇతర వ్యవసాయ యంత్రాలను నడపడం మరియు ప్రాథమిక నిర్వహణ.",
    synonyms_en: [
      "tractor",
      "tractor operation",
      "tractor driving",
      "farming equipment",
      "power tiller",
      "harvester",
      "farm machinery",
      "operating tractor",
    ],
    synonyms_te: ["ట్రాక్టర్ నడపడం", "ట్రాక్టర్", "వ్యవసాయ యంత్రాలు", "టిల్లర్"],
  },
  {
    skill_id: "sk-agr-05",
    canonical_name: "Animal Husbandry & Dairy Management",
    canonical_name_te: "పాడి పరిశ్రమ & పశుపోషణ",
    category: "agriculture_allied",
    description: "Caring for cattle and livestock, milking, fodder preparation, livestock shelter maintenance, and dairy operations.",
    description_te: "పశువుల పోషణ, పాలు పితకడం, దాణా తయారీ మరియు పాడి పరిశ్రమ నిర్వహణ.",
    synonyms_en: [
      "dairy",
      "animal husbandry",
      "cattle care",
      "livestock",
      "milking",
      "cow rearing",
      "buffalo care",
      "poultry",
      "goat farming",
    ],
    synonyms_te: ["పాడి పరిశ్రమ", "పశుపోషణ", "పాలు పితకడం", "గొర్రెల పెంపకం", "కోళ్ల పెంపకం"],
  },

  // -------------------------------------------------------------------------
  // 3. Trade & Practical Skills
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-trd-01",
    canonical_name: "Electrical Wiring & Maintenance",
    canonical_name_te: "ఎలక్ట్రికల్ వైరింగ్ & నిర్వహణ",
    category: "trade_practical",
    description: "Installing, troubleshooting, and repairing residential and commercial electrical wiring, switches, and fixtures.",
    description_te: "ఇళ్లలో మరియు దుకాణాల్లో విద్యుత్ వైరింగ్, స్విచ్ బోర్డులు మరియు ఉపకరణాల మరమ్మతులు చేయడం.",
    synonyms_en: [
      "electrician",
      "electrical wiring",
      "house wiring",
      "electrical repair",
      "circuit repair",
      "switchboard installation",
      "electricals",
    ],
    synonyms_te: ["ఎలక్ట్రికల్ వైరింగ్", "ఎలక్ట్రీషియన్", "కరెంట్ పని", "వైరింగ్", "ఎలక్ట్రికల్ రిపేర్"],
  },
  {
    skill_id: "sk-trd-02",
    canonical_name: "Motor Rewinding & Pump Repair",
    canonical_name_te: "మోటార్ రీవైండింగ్ & పంప్ మరమ్మతు",
    category: "trade_practical",
    description: "Diagnosing motor coil faults, rewinding armature and stators, and servicing agricultural/domestic water pumps.",
    description_te: "విద్యుత్ మోటార్ల కాయిల్స్ రీవైండింగ్, పంపుల ఫిట్టింగ్ మరియు మోటార్ మరమ్మతులు చేయడం.",
    synonyms_en: [
      "motor rewinding",
      "pump repair",
      "submersible repair",
      "motor repair",
      "coil rewinding",
      "borewell motor",
    ],
    synonyms_te: ["మోటార్ రీవైండింగ్", "మోటార్ రిపేర్", "పంప్ రిపేర్", "బోర్ మోటార్"],
  },
  {
    skill_id: "sk-trd-03",
    canonical_name: "Mobile Phone Hardware Repair",
    canonical_name_te: "మొబైల్ ఫోన్ హార్డ్‌వేర్ మరమ్మతు",
    category: "trade_practical",
    description: "Replacing screens, repairing charging ports, soldering micro-components, and diagnosing smartphone faults.",
    description_te: "స్మార్ట్‌ఫోన్ల స్క్రీన్లు మార్చడం, ఛార్జింగ్ పోర్టులు మరియు హార్డ్‌వేర్ భాగాలను రిపేర్ చేయడం.",
    synonyms_en: [
      "mobile repair",
      "repair mobile phones",
      "phone repair",
      "mobile phone service",
      "screen replacement",
      "phone hardware",
    ],
    synonyms_te: ["మొబైల్ రిపేర్", "ఫోన్ రిపేర్", "మొబైల్ సర్వీసింగ్"],
  },
  {
    skill_id: "sk-trd-04",
    canonical_name: "Plumbing & Pipe Installation",
    canonical_name_te: "ప్లంబింగ్ & పైప్ ఫిట్టింగ్",
    category: "trade_practical",
    description: "Installing PVC/CPVC pipe networks, fixing leakage, fitting sanitaryware, and clearing blockages.",
    description_te: "నీటి పైపుల అమరిక, లీకేజీల నివారణ, శానిటరీ ఫిట్టింగ్స్ మరియు ప్లంబింగ్ పనులు.",
    synonyms_en: ["plumber", "plumbing", "pipe repair", "sanitary fitting", "water leakage fixing", "pipe fitting"],
    synonyms_te: ["ప్లంబింగ్", "ప్లంబర్", "పైప్ ఫిట్టింగ్", "నీటి పైపుల పని"],
  },
  {
    skill_id: "sk-trd-05",
    canonical_name: "Automotive Driving & Vehicle Maintenance",
    canonical_name_te: "వాహన డ్రైవింగ్ & నిర్వహణ",
    category: "trade_practical",
    description: "Safe operation of light/heavy motor vehicles, adhering to traffic regulations, and performing basic vehicle checks.",
    description_te: "రహదారి నిబంధనల ప్రకారం కార్లు, ఆటోలు లేదా ట్రక్కులను సురక్షితంగా నడపడం మరియు వాహన నిర్వహణ.",
    synonyms_en: [
      "driving",
      "driver",
      "two wheeler repair",
      "bike repair",
      "motorcycle repair",
      "car driving",
      "auto driving",
      "commercial driver",
      "vehicle maintenance",
      "four wheeler driving",
    ],
    synonyms_te: [
      "డ్రైవింగ్",
      "ద్విచక్ర వాహన మరమ్మతు",
      "బైక్ రిపేర్",
      "మోటార్ సైకిల్ రిపేర్",
      "డ్రైవర్",
      "కారు నడపడం",
      "వాహనం నడపడం",
      "ఆటో డ్రైవింగ్",
    ],
  },
  {
    skill_id: "sk-trd-06",
    canonical_name: "Carpentry & Woodworking",
    canonical_name_te: "వడ్రంగి పని & చెక్క నిర్మాణాలు",
    category: "trade_practical",
    description: "Measuring, cutting, assembling, and repairing timber structures, furniture, doors, and window frames.",
    description_te: "చెక్క కొలతలు, కటింగ్, ఫర్నిచర్ తయారీ, తలుపులు మరియు కిటికీల అమరిక పనులు.",
    synonyms_en: ["carpenter", "carpentry", "wood work", "furniture making", "timber work"],
    synonyms_te: ["వడ్రంగి", "చెక్క పని", "ఫర్నిచర్ తయారీ"],
  },
  {
    skill_id: "sk-trd-07",
    canonical_name: "Welding & Metal Fabrication",
    canonical_name_te: "వెల్డింగ్ & లోహ నిర్మాణాలు",
    category: "trade_practical",
    description: "Joining steel and iron components using arc, gas, or TIG/MIG welding techniques for gates, grills, and structural works.",
    description_te: "ఆర్క్ లేదా గ్యాస్ వెల్డింగ్ ద్వారా ఇనుప గేట్లు, గ్రిల్స్ మరియు లోహ వస్తువులను తయారు చేయడం.",
    synonyms_en: ["welder", "welding", "metal fabrication", "arc welding", "grill work"],
    synonyms_te: ["వెల్డింగ్", "వెల్డర్", "ఇనుప పని", "ఫ్యాబ్రికేషన్"],
  },

  // -------------------------------------------------------------------------
  // 4. Creative & Craft Skills
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-crt-01",
    canonical_name: "Tailoring & Garment Stitching",
    canonical_name_te: "టైలరింగ్ & వస్త్రాల కుట్టు పని",
    category: "creative_craft",
    description: "Taking measurements, drafting patterns, fabric cutting, and machine stitching of shirts, blouses, and garments.",
    description_te: "కొలతలు తీసుకోవడం, బట్టల కటింగ్ మరియు కుట్టు మెషిన్ ద్వారా వివిధ రకాల దుస్తులు కుట్టడం.",
    synonyms_en: [
      "tailor",
      "tailoring",
      "stitching",
      "stitching clothes",
      "make clothes and stitch blouses",
      "stitch blouses",
      "sewing",
      "sewing machine",
      "dressmaking",
      "garment alteration",
      "fashion stitching",
    ],
    synonyms_te: [
      "టైలరింగ్",
      "కుట్టు పని",
      "కుట్టు మిషన్",
      "కుట్టు మెషిన్",
      "బట్టలు కుట్టడం",
      "రవికెలు కుట్టడం",
      "దుస్తులు కుట్టడం",
    ],
  },
  {
    skill_id: "sk-crt-02",
    canonical_name: "Handloom Weaving & Textile Craft",
    canonical_name_te: "చేనేత మగ్గం & వస్త్ర నైపుణ్యం",
    category: "creative_craft",
    description: "Operating traditional and shuttle handlooms, yarn sizing, warping, and weaving intricate textile patterns.",
    description_te: "చేనేత మగ్గం నడపడం, నూలు అమరిక, చీరలు మరియు వస్త్రాల నేత పని.",
    synonyms_en: ["handloom", "weaving", "loom operation", "saree weaving", "textile weaving", "cotton weaving"],
    synonyms_te: ["చేనేత", "మగ్గం పని", "నేత పని", "చేనేత వస్త్రాలు"],
  },
  {
    skill_id: "sk-crt-03",
    canonical_name: "Pottery & Clay Artisanry",
    canonical_name_te: "కుండల తయారీ & మట్టి కళ",
    category: "creative_craft",
    description: "Preparing clay, throwing on traditional potters' wheels, shaping terracotta items, and kiln firing.",
    description_te: "మట్టిని సిద్ధం చేయడం, చక్రంపై కుండలు మరియు మట్టి పాత్రలను తయారు చేయడం, బట్టీలో కాల్చడం.",
    synonyms_en: ["pottery", "clay pots", "potter", "clay craft", "terracotta making", "ceramic craft"],
    synonyms_te: ["కుండల తయారీ", "కుమ్మరి పని", "మట్టి పాత్రలు"],
  },

  // -------------------------------------------------------------------------
  // 5. Business & Entrepreneurship
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-bus-01",
    canonical_name: "Retail Shop & Store Management",
    canonical_name_te: "రిటైల్ దుకాణ నిర్వహణ",
    category: "business_entrepreneurship",
    description: "Managing inventory, stock displays, pricing, supplier orders, and counter cash operations in retail establishments.",
    description_te: "దుకాణంలో సరుకుల నిల్వ, ప్రదర్శన, ధరల నిర్ణయం, కొనుగోళ్లు మరియు రోజువారీ దుకాణ నిర్వహణ.",
    synonyms_en: [
      "shop management",
      "retail shop",
      "storekeeper",
      "store management",
      "running a shop",
      "counter sales",
      "kirana store",
    ],
    synonyms_te: ["దుకాణ నిర్వహణ", "కిరాణా దుకాణం", "షాపు నిర్వహణ", "స్టోర్ నిర్వహణ"],
  },
  {
    skill_id: "sk-bus-02",
    canonical_name: "Accounting & Financial Bookkeeping",
    canonical_name_te: "అకౌంటింగ్ & ఆర్థిక లెక్కల నిర్వహణ",
    category: "business_entrepreneurship",
    description: "Maintaining financial records, billing, cash books, ledger reconciliation, and tax/invoice handling via tools like Tally.",
    description_te: "ఖాతా పుస్తకాలు, బిల్లింగ్, లెక్కలు రాయడం మరియు టాలీ వంటి సాఫ్ట్‌వేర్ ద్వారా ఆర్థిక లావాదేవీల నిర్వహణ.",
    synonyms_en: [
      "accounting",
      "bookkeeping",
      "tally",
      "ledger",
      "accounts",
      "billing",
      "financial records",
      "gst filing",
    ],
    synonyms_te: ["అకౌంటింగ్", "టాలీ", "లెక్కలు రాయడం", "ఖాతాలు", "ఆర్థిక లెక్కలు"],
  },
  {
    skill_id: "sk-bus-03",
    canonical_name: "Small Business Planning & Self-Employment",
    canonical_name_te: "స్వయం ఉపాధి & చిన్న వ్యాపార ప్రణాళిక",
    category: "business_entrepreneurship",
    description: "Setting up micro-enterprises, managing operational costs, assessing local market demand, and customer retention.",
    description_te: "చిన్న వ్యాపారాన్ని ప్రారంభించడం, స్థానిక మార్కెట్ అవసరాలను గుర్తించడం మరియు స్వయం ఉపాధి నిర్వహణ.",
    synonyms_en: [
      "small business",
      "self employment",
      "own business",
      "entrepreneurship",
      "start business",
      "business planning",
      "start my own shop",
    ],
    synonyms_te: ["స్వయం ఉపాధి", "స్వంత వ్యాపారం", "చిన్న వ్యాపారం", "వ్యాపార ప్రణాళిక"],
  },

  // -------------------------------------------------------------------------
  // 6. Communication & Customer Service
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-com-01",
    canonical_name: "Customer Communication & Product Guidance",
    canonical_name_te: "కస్టమర్ సంభాషణ & ఉత్పత్తుల వివరణ",
    category: "communication_service",
    description: "Engaging clients politely, explaining product features and benefits, resolving inquiries, and facilitating purchases.",
    description_te: "వినియోగదారులతో మర్యాదగా మాట్లాడటం, వస్తువుల వివరాలు తెలియజేయడం మరియు సందేహాలను పరిష్కరించడం.",
    synonyms_en: [
      "customer communication",
      "talk to customers",
      "explain products",
      "talk to customers and explain products",
      "customer service",
      "client support",
      "sales counter",
      "helping customers",
    ],
    synonyms_te: ["కస్టమర్ సంభాషణ", "వినియోగదారులతో మాట్లాడటం", "వస్తువులు వివరించడం", "కస్టమర్ సర్వీస్"],
  },

  // -------------------------------------------------------------------------
  // 7. Administrative & Data-Handling Skills
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-adm-01",
    canonical_name: "Data Entry & Digital Documentation",
    canonical_name_te: "డేటా ఎంట్రీ & డిజిటల్ డాక్యుమెంటేషన్",
    category: "administrative_data",
    description: "Accurately typing numerical and text data into spreadsheets, databases, and enterprise forms with verification.",
    description_te: "కంప్యూటర్‌లో సమాచారాన్ని ఖచ్చితత్వంతో నమోదు చేయడం, టైపింగ్ మరియు రికార్డులను భద్రపరచడం.",
    synonyms_en: [
      "data entry",
      "enter information",
      "enter information into a computer",
      "typing data",
      "data clerk",
      "records entry",
      "form filling",
    ],
    synonyms_te: ["డేటా ఎంట్రీ", "సమాచారం నమోదు", "టైపింగ్", "రికార్డుల నిర్వహణ"],
  },

  // -------------------------------------------------------------------------
  // 8. Other Occupational Skills
  // -------------------------------------------------------------------------
  {
    skill_id: "sk-oth-01",
    canonical_name: "Commercial Cooking & Food Preparation",
    canonical_name_te: "వంట తయారీ & క్యాటరింగ్ నైపుణ్యం",
    category: "other_occupational",
    description: "Hygiene standards, ingredient preparation, regional recipe cooking, and catering for domestic and commercial events.",
    description_te: "పరిశుభ్రత ప్రమాణాలు, వంటలు తయారు చేయడం, హోటల్ మరియు క్యాటరింగ్ సేవల నిర్వహణ.",
    synonyms_en: ["cooking", "chef", "food preparation", "catering", "hotel cook", "culinary"],
    synonyms_te: ["వంట చేయడం", "వంట మనిషి", "క్యాటరింగ్", "భోజనాల తయారీ"],
  },
  {
    skill_id: "sk-oth-02",
    canonical_name: "Patient Care & Healthcare Assistance",
    canonical_name_te: "రోగుల సంరక్షణ & ఆరోగ్య సహాయం",
    category: "other_occupational",
    description: "Assisting patients with mobility, monitoring basic vitals, medicine reminders, and clinical hygiene support.",
    description_te: "రోగులకు సహాయం చేయడం, మందుల సమయాలు గుర్తుచేయడం మరియు ఆసుపత్రి సహాయక సేవలు.",
    synonyms_en: ["patient care", "nursing assistance", "healthcare support", "bedside assistance", "clinic helper"],
    synonyms_te: ["రోగుల సంరక్షణ", "ఆసుపత్రి సహాయం", "పేషెంట్ కేర్"],
  },
];

/**
 * Helper to retrieve canonical skill definition by skill_id
 */
export function getCanonicalSkillById(skillId: string): CanonicalSkillDefinition | undefined {
  return CANONICAL_SKILL_CATALOG.find((s) => s.skill_id === skillId);
}

/**
 * Helper to get all categories
 */
export const SKILL_CATEGORIES: SkillCategory[] = [
  "technical_digital",
  "agriculture_allied",
  "trade_practical",
  "business_entrepreneurship",
  "communication_service",
  "administrative_data",
  "creative_craft",
  "other_occupational",
];

/**
 * Helper to retrieve all canonical skills belonging to a category
 */
export function findSkillsByCategory(category: SkillCategory): CanonicalSkillDefinition[] {
  return CANONICAL_SKILL_CATALOG.filter((s) => s.category === category);
}

