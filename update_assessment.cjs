const fs = require('fs');

const qStruct = `
export type MultilingualText = {
  en: string;
  te: string;
};

export type AssessmentQuestion = {
  questionId: string;
  text: MultilingualText;
};

export const MOCK_QUESTIONS: AssessmentQuestion[] = [
  { questionId: 'q1', text: { en: 'Welcome! Are you currently studying, working, or looking for opportunities?', te: 'స్వాగతం! మీరు ప్రస్తుతం చదువుతున్నారా, పనిచేస్తున్నారా లేదా అవకాశాల కోసం వెతుకుతున్నారా?' } },
  { questionId: 'q2', text: { en: 'What is your highest level of education?', te: 'మీ అత్యున్నత విద్యార్హత ఏమిటి?' } },
  { questionId: 'q3', text: { en: 'Do you have any specific technical or vocational skills?', te: 'మీకు ఏదైనా నిర్దిష్ట సాంకేతిక లేదా వృత్తిపరమైన నైపుణ్యాలు ఉన్నాయా?' } },
  { questionId: 'q4', text: { en: 'What kind of work or industry interests you the most?', te: 'ఎటువంటి పని లేదా పరిశ్రమపై మీకు ఎక్కువ ఆసక్తి ఉంది?' } },
  { questionId: 'q5', text: { en: 'Are you looking for wage employment, or do you want to start your own business?', te: 'మీరు వేతన ఉపాధి కోసం చూస్తున్నారా లేదా మీ స్వంత వ్యాపారాన్ని ప్రారంభించాలనుకుంటున్నారా?' } },
  { questionId: 'q6', text: { en: 'Have you participated in any traditional family occupation?', te: 'మీరు ఏదైనా సాంప్రదాయ కుటుంబ వృత్తిలో పాల్గొన్నారా?' } },
  { questionId: 'q7', text: { en: 'Are you open to relocating for training or job opportunities?', te: 'శిక్షణ లేదా ఉద్యోగ అవకాశాల కోసం మీరు వేరే ప్రదేశానికి వెళ్ళడానికి సిద్ధంగా ఉన్నారా?' } },
  { questionId: 'q8', text: { en: 'Thank you. Is there anything else you would like to add before we generate your recommendations?', te: 'ధన్యవాదాలు. మేము మీ సిఫార్సులను రూపొందించే ముందు మీరు ఇంకేమైనా చెప్పాలనుకుంటున్నారా?' } }
];
`;

let svc = fs.readFileSync('src/services/assessmentService.ts', 'utf8');
if (!svc.includes('AssessmentQuestion')) {
  fs.writeFileSync('src/services/assessmentService.ts', qStruct + '\n' + svc);
  console.log('assessmentService updated');
}

let code = fs.readFileSync('src/pages/Assessment.tsx', 'utf8');
code = code.replace(/const questions: TranslationKey\[\] = \[[^\]]+\];/s, '');
code = code.replace(/import \{ saveAssessment, getAssessment, type AssessmentState \} from \"@\/services\/assessmentService\";/, 'import { saveAssessment, getAssessment, type AssessmentState, MOCK_QUESTIONS } from "@/services/assessmentService";');
code = code.replace(/questions\.length/g, 'MOCK_QUESTIONS.length');
code = code.replace(/text: questions\[state\.currentQuestion\]/g, 'text: MOCK_QUESTIONS[state.currentQuestion].text[language], isKey: false');
code = code.replace(/text: questions\[0\]/g, 'text: MOCK_QUESTIONS[0].text[language], isKey: false');
code = code.replace(/text: questions\[nextQuestion\]/g, 'text: MOCK_QUESTIONS[nextQuestion].text[language], isKey: false');

fs.writeFileSync('src/pages/Assessment.tsx', code);
console.log('Assessment.tsx updated');
