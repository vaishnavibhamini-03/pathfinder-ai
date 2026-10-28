const fs = require('fs');
let code = fs.readFileSync('src/pages/Assessment.tsx', 'utf8');

const regex = /if \(nextQIndex < MOCK_QUESTIONS\.length\) \{[\s\S]*?\}\s+else\s+\{[\s\S]*?\n\s+\}\n/m;

const replacement = `if (nextQIndex < MOCK_QUESTIONS.length) {
        const nextAiMsg: Message = {
          id: \`ai-\${Date.now()}\`,
          sender: "ai",
          text: MOCK_QUESTIONS[nextQIndex].text[language],
          isKey: false
        };
        
        const newMessages = [...messages, userMsg, nextAiMsg];
        setMessages(newMessages);
        setCurrentQIndex(nextQIndex);
        
        if (sessionId) {
          submitResponse(sessionId, MOCK_QUESTIONS[currentQIndex].questionId, userMsg.text as string, language).catch(console.error);
        }
      } else {
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setCompleted(true);
        if (sessionId) {
          submitResponse(sessionId, MOCK_QUESTIONS[currentQIndex].questionId, userMsg.text as string, language).then(() => {
            completeAssessment(sessionId).catch(console.error);
          }).catch(console.error);
        }
      }
`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/pages/Assessment.tsx', code);
