# Complete the student-facing LIFEPath AI experience

## Scope
Preserve the public website, current branding, account flows, language/theme preferences, and mock authentication. Add a protected student workspace with a responsive navigation shell, locally saved profile data, a mock conversational assessment, and honest empty states for future recommendations, skill gaps, and learning paths.

## What will be built

1. **Protected student workspace**
   - Add a shared signed-in layout for `/dashboard`, `/profile`, `/assessment`, `/recommendations`, `/skill-gaps`, and `/learning-path`.
   - Redirect signed-out visitors to `/login` before protected content renders.
   - Provide desktop sidebar and compact mobile navigation with LIFEPath AI branding, user initials/name, language, theme, and logout controls.

2. **Dashboard**
   - Replace the current placeholder grid with a useful overview: welcome and primary assessment action, profile summary, assessment status, five linked feature cards, and an empty assessment-history section.
   - Show only saved user information; missing values display “Not provided yet.”

3. **Editable profile**
   - Add the requested profile sections and fields without sensitive information.
   - Persist mock profile data locally through a dedicated profile service, including `preferred_language`, and keep the global language selector synchronized.
   - Validate required basic fields and show an accessible success or failure message after saving.

4. **Conversational assessment**
   - Build an eight-question, chat-style mock conversation with translated assistant questions, answer bubbles, progress, empty-answer validation, and a clear LIFEPath AI assistant identity.
   - Add local save/resume, Save & Exit, and confirmed restart behavior.
   - Add a microphone control with idle/listening/processing/error-ready presentation, while never requesting microphone access or calling a voice service.
   - End with an assessment-complete state and navigation to the profile or next empty-state page; save completion status without generating results.

5. **Future-result pages**
   - Add Recommendations, Skill Gaps, and Learning Path pages with polished structures for future data and honest assessment-dependent empty states.
   - Do not generate example results, match scores, percentages, jobs, training providers, or recommendations.

6. **Language, errors, and not-found experience**
   - Add English and Telugu keys for all new navigation, fields, questions, actions, statuses, empty states, confirmations, and errors.
   - Replace the current hardcoded not-found view with a translated page offering Home and the appropriate Dashboard/Login action.

## Technical approach
- Use TanStack Router pathless `_authenticated` layout routes so access checks and the student shell are shared; public routes remain unchanged.
- Promote the existing `/assessment` route into the protected route group without creating duplicate URLs.
- Keep mock persistence behind small typed services for profile and assessment state, plus a no-network AI service contract for later integration.
- Reuse existing semantic theme tokens, Button, Card, LanguageSelector, ThemeToggle, Wordmark, and auth context.
- Keep all new controls keyboard accessible, named for screen readers, touch-friendly, and responsive in light and dark themes.

## Verification
- Test login/register to dashboard, every protected route, profile edit/save and reload, assessment question progression and completion, save/resume, restart confirmation, language switching without conversation loss, theme switching, logout, signed-out redirects, and the translated 404.
- Check desktop, tablet, and phone layouts for overflow and navigation usability.
- Confirm no browser microphone prompt, no external AI/voice requests, no fake result data, no console errors, and no forbidden development terminology in rendered pages.
