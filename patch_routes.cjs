const fs = require('fs');

const updateRoute = (file, compName, importPath) => {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/import \{ EmptyStudentPage \} from "@\/pages\/EmptyStudentPage";/, importPath);
  code = code.replace(/component: \(\) => <EmptyStudentPage type="[^"]+" \/>/, `component: () => <${compName} />`);
  fs.writeFileSync(file, code);
};

updateRoute('src/routes/recommendations.tsx', 'Recommendations', 'import { Recommendations } from "@/pages/Recommendations";');
updateRoute('src/routes/skill-gaps.tsx', 'SkillGaps', 'import { SkillGaps } from "@/pages/SkillGaps";');
updateRoute('src/routes/learning-path.tsx', 'LearningPathPage', 'import { LearningPathPage } from "@/pages/LearningPath";');
