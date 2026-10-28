const fs = require('fs');
let code = fs.readFileSync('src/pages/Assessment.tsx', 'utf8');

code = code.replace(/import \{ saveAssessment, getAssessment, type AssessmentState, MOCK_QUESTIONS \} from "@\/services\/assessmentService";/, 
  'import { getAssessment, startAssessment, submitResponse, completeAssessment, emptyAssessment, type AssessmentState, MOCK_QUESTIONS } from "@/services/assessmentService";');

code = code.replace(/const \[state, setState\] = useState<AssessmentState>\(\(\) => \{.*?\n  \}\);/s,
  'const [state, setState] = useState<AssessmentState>(emptyAssessment());\n  const [isInitializing, setIsInitializing] = useState(true);');

code = code.replace(/useEffect\(\(\) => \{\n    if \(user\) \{\n      saveAssessment\(user\.id, state\);\n    \}\n  \}, \[state, user\]\);/,
  `/* Assessment persistence handled directly on actions */`);

const initEffect = `
  useEffect(() => {
    async function init() {
      if (user) {
        let assessment = await getAssessment(user.id);
        if (!assessment.session_id) {
          try {
            const sid = await startAssessment(user.id);
            assessment = { ...assessment, session_id: sid };
          } catch(e) {}
        }
        setState(assessment);
      }
      setIsInitializing(false);
    }
    init();
  }, [user]);
`;
code = code.replace(/useEffect\(\(\) => \{\n    messagesEndRef\.current\?\.scrollIntoView\(\{ behavior: "smooth" \}\);\n  \}, \[messages\]\);/, 
  `useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);\n${initEffect}`);

code = code.replace(/const nextState = \{.*?\n    \};\n    setState\(nextState\);/s,
  `const nextState = {
      ...state,
      currentQuestion: nextQuestion,
      answers: newAnswers,
      completed: isComplete,
      updatedAt: new Date().toISOString(),
    };
    setState(nextState);
    if (state.session_id && user) {
      submitResponse(state.session_id, MOCK_QUESTIONS[currentQIndex].questionId, text, language).then(() => {
        if (isComplete) completeAssessment(state.session_id);
      }).catch(e => console.error(e));
    }`);

code = code.replace(/const handleRestart = \(\) => \{.*?\n  \};/s, 
  `const handleRestart = async () => {
    if (user) {
      try {
        const sid = await startAssessment(user.id);
        setState({ ...emptyAssessment(), session_id: sid });
      } catch(e) {}
    }
    setMessages([]);
    setInputValue("");
    setShowRestartConfirm(false);
  };`);

code = code.replace(/if \(state\.completed\) \{/, 'if (isInitializing) return <StudentLayout><div className="p-10 text-center">Loading...</div></StudentLayout>;\n  if (state.completed) {');

fs.writeFileSync('src/pages/Assessment.tsx', code);
console.log('Assessment.tsx patched');
