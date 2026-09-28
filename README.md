# Pathfinder AI

Build Part 1 of a professional web platform called:

LIFEPath AI

Tagline:

“Your Voice. Your Skills. Your Livelihood.”

IMPORTANT:

This is only the first development part of the website foundation.

Do NOT implement authentication, database authentication, AI conversation, voice recognition, BHASHINI, NSQF recommendation logic, skill-gap analysis, or real assessment functionality in this part.

Also, do NOT display the words:

- Module 1

- Module 2

- Module 3

- Part 1

- Part 2

- Development Phase

anywhere in the user-facing website.

The final website must look like a complete professional product called LIFEPath AI.

==================================================

1. TECHNOLOGY

==================================================

Use:

- React

- TypeScript

- Tailwind CSS

- Client-side routing

- Modern component-based architecture

Keep the code clean, reusable and easy to extend in later development.

Do not create unnecessary backend functionality at this stage.

==================================================

2. BRANDING

==================================================

Website name:

LIFEPath AI

Meaning:

LIFE = Livelihood, Interests, Future & Employment

Tagline:

“Your Voice. Your Skills. Your Livelihood.”

The branding should communicate:

- Artificial Intelligence

- Skills

- Education

- Livelihood

- Employment

- Career development

- Accessibility

- Indian multilingual users

- Social impact

Create a simple professional text-based logo for now.

Do not generate or require an external logo image.

==================================================

3. OVERALL DESIGN

==================================================

Create a modern, professional and trustworthy UI.

The design should feel like:

AI platform + education platform + livelihood guidance platform.

Use:

- Clean layouts

- Rounded cards

- Subtle gradients

- Professional typography

- Soft shadows

- Smooth animations

- Consistent spacing

- Clear icons

- Good visual hierarchy

Avoid:

- Gaming-style UI

- Excessive neon colors

- Excessive animations

- Overly complicated glassmorphism

- Crowded layouts

- Fake statistics

- Fake testimonials

- Fake reviews

- Fake user results

The platform should look suitable for:

- College project demonstration

- Government/social-impact project presentation

- Real-world product prototype

==================================================

4. NAVIGATION BAR

==================================================

Create a responsive navigation bar.

Left side:

LIFEPath AI

Navigation links:

- Home

- About

- Features

- How It Works

- Contact

Right side:

- Language selector

- Login

- Register

IMPORTANT:

Login and Register buttons should only navigate to placeholder routes for now.

Do not implement authentication in this part.

Use client-side routing.

All navigation must remain in the SAME browser tab.

Never use:

target="_blank"

On mobile:

Convert the navigation into a hamburger menu.

The mobile menu should open and close smoothly.

==================================================

5. LANGUAGE SELECTOR

==================================================

Add a language selector in the navigation bar.

Languages:

English

తెలుగు

Display it clearly, for example:

English | తెలుగు

The language selector must work throughout the public pages.

When the user selects Telugu, visible interface text should change to Telugu.

Create a centralized translation system.

Use:

translations/

  en.ts

  te.ts

Do NOT hard-code all text directly inside components.

Use translation keys.

Example:

nav.home

nav.about

nav.features

nav.howItWorks

nav.contact

nav.login

nav.register

hero.title

hero.tagline

hero.description

hero.startAssessment

The architecture should allow additional Indian languages to be added later.

For now, only English and Telugu are required.

==================================================

6. HOME PAGE

==================================================

Create the main landing page.

Route:

/

--------------------------------------------------

HERO SECTION

--------------------------------------------------

The hero section should be visually attractive and clean.

CENTER the following:

LIFEPath AI

Directly underneath:

“Your Voice. Your Skills. Your Livelihood.”

Then display:

“An AI-powered multilingual assistant that understands your skills, interests and livelihood needs, and guides you toward suitable training and employment pathways.”

Primary button:

“Start Skill Assessment”

Secondary button:

“Learn More”

The Start Skill Assessment button should navigate to:

/assessment

For this part, the assessment page can be a simple placeholder page.

The Learn More button should navigate to:

/about

Do NOT add:

- Watch Demo

- See More

- Testimonials

- Future Modules

- Unnecessary CTA buttons

--------------------------------------------------

HERO VISUAL

--------------------------------------------------

Use a professional visual background representing:

- Education

- Skills

- Employment

- Voice interaction

- AI

- Career development

Do not make it look like a gaming website.

If an image is required, use a subtle abstract/illustrative visual rather than a distracting stock-photo-heavy layout.

Keep text readable over the background.

--------------------------------------------------

HOME FEATURES PREVIEW

--------------------------------------------------

Below the hero, create a section:

“Empowering Better Livelihood Decisions”

Add 4 feature cards:

1. Understand Your Skills

   “Identify your existing skills, interests and experience.”

2. Discover Opportunities

   “Explore suitable career, training and livelihood pathways.”

3. Identify Skill Gaps

   “Understand the skills needed for your selected pathway.”

4. Personalized Guidance

   “Receive recommendations based on your individual profile.”

These are informational UI cards only.

Do not implement the actual recommendation engine.

--------------------------------------------------

HOME HOW-IT-WORKS PREVIEW

--------------------------------------------------

Create a simple section:

“How LIFEPath AI Works”

Show 4 steps:

1. Tell Us About You

2. Understand Your Skills

3. Identify Skill Gaps

4. Explore Your Path

Use icons and a clean horizontal layout on desktop.

On mobile, stack the steps vertically.

==================================================

7. ABOUT PAGE

==================================================

Route:

/about

Heading:

“About LIFEPath AI”

Create the following sections:

### The Problem

Explain that many individuals may have skills, experience and interests but may not know which training or livelihood pathways are suitable for them.

### Our Approach

Explain that LIFEPath AI is designed to use AI and multilingual interaction to understand an individual's profile and provide personalized guidance.

### Who It Helps

Mention users who may need accessible guidance for:

- Skill development

- Employment

- Self-employment

- Career pathways

- Training opportunities

### Our Vision

Use a concise statement:

“To make skill and livelihood guidance more accessible, personalized and understandable through AI and multilingual technology.”

Do not make unsupported claims about actual government adoption or deployment.

==================================================

8. FEATURES PAGE

==================================================

Route:

/features

Heading:

“Features”

Create professional feature cards for:

1. Multilingual Interaction

2. Voice-Based Assistance

3. Livelihood Profile Mapping

4. AI Skill Assessment

5. Skill Gap Analysis

6. NSQF-Aligned Recommendations

7. Personalized Learning Pathways

8. Employment & Self-Employment Guidance

IMPORTANT:

These are planned platform capabilities.

Do not falsely show that all of them are already operational.

Use concise descriptions.

Example:

“Multilingual Interaction”

“Designed to support users through multiple Indian languages.”

“Voice-Based Assistance”

“Designed for conversational interaction through voice.”

“NSQF-Aligned Recommendations”

“Designed to connect identified skill needs with relevant NSQF-aligned pathways.”

==================================================

9. HOW IT WORKS PAGE

==================================================

Route:

/how-it-works

Heading:

“How It Works”

Create a detailed but simple 5-step process.

STEP 1

“Tell Us About You”

The user provides information about:

- Education

- Skills

- Experience

- Interests

- Employment preferences

STEP 2

“AI Understands Your Profile”

The system processes the user's responses to create a structured profile.

STEP 3

“Map Your Skills”

Existing skills and interests are analyzed.

STEP 4

“Identify Suitable Pathways”

The system is designed to identify suitable training, employment and livelihood pathways.

STEP 5

“Build Your Path”

The user receives personalized guidance and a learning pathway.

Use a visual timeline or connected cards.

==================================================

10. CONTACT PAGE

==================================================

Route:

/contact

Heading:

“Contact LIFEPath AI”

Create a simple contact form.

Fields:

- Full Name

- Email Address

- Message

Button:

“Send Message”

For now, this is only a frontend form.

Do not connect an email service or backend.

After submission, show a simple frontend confirmation such as:

“Thank you. Your message has been received.”

Do not actually send emails yet.

==================================================

11. FOOTER

==================================================

Create a professional footer on all public pages.

Include:

LIFEPath AI

“Your Voice. Your Skills. Your Livelihood.”

Navigation:

- Home

- About

- Features

- How It Works

- Contact

Include:

“© 2026 LIFEPath AI. All rights reserved.”

Do not add fake social media links.

==================================================

12. DARK / LIGHT MODE

==================================================

Add a Dark/Light theme toggle in the navigation.

The toggle should work across all pages.

Use appropriate:

- Background

- Text

- Card

- Border

- Button

styles for both themes.

Persist the selected theme using localStorage.

The design must remain readable in both modes.

==================================================

13. RESPONSIVE DESIGN

==================================================

The website must work properly on:

- Desktop

- Laptop

- Tablet

- Android phones

- iPhones

Requirements:

- No horizontal scrolling

- Responsive typography

- Responsive cards

- Touch-friendly buttons

- Responsive navigation

- Mobile hamburger menu

- Proper spacing on small screens

Test layouts at:

Desktop:

1440px

Tablet:

768px

Mobile:

375px

==================================================

14. ACCESSIBILITY

==================================================

Make the website accessible for users with different levels of digital literacy.

Implement:

- Clear labels

- Readable font sizes

- Good contrast

- Keyboard navigation

- Focus states

- Accessible buttons

- Accessible navigation

- Alt text for meaningful images

- ARIA labels where appropriate

Keep language simple.

==================================================

15. PLACEHOLDER ROUTES

==================================================

Create these routes:

/

 /about

 /features

 /how-it-works

 /contact

 /login

 /register

 /forgot-password

 /dashboard

 /assessment

IMPORTANT:

In this development stage, only these pages need complete UI:

/

 /about

 /features

 /how-it-works

 /contact

For:

/login

/register

/forgot-password

/dashboard

/assessment

create simple placeholder pages so navigation does not break.

Example:

“LIFEPath AI”

“Coming soon.”

Do NOT build authentication or assessment functionality yet.

==================================================

16. REUSABLE COMPONENTS

==================================================

Create reusable components:

Navbar

Footer

LanguageSelector

ThemeToggle

Button

Card

FeatureCard

StepCard

HeroSection

SectionHeading

MobileMenu

Use reusable components instead of duplicating code.

==================================================

17. FOLDER STRUCTURE

==================================================

Use a clean structure similar to:

src/

  components/

    Navbar

    Footer

    LanguageSelector

    ThemeToggle

    Button

    Card

    FeatureCard

    StepCard

  pages/

    Home

    About

    Features

    HowItWorks

    Contact

    Login

    Register

    ForgotPassword

    Dashboard

    Assessment

  translations/

    en

    te

  context/

    LanguageContext

    ThemeContext

  assets/

  services/

  App.tsx

Keep services empty or prepared for future API integration.

==================================================

18. FUTURE INTEGRATION READINESS

==================================================

Do not implement these yet.

However, keep the architecture ready for:

- Supabase

- PostgreSQL

- FastAPI

- AI APIs

- BHASHINI

- Speech-to-Text

- Text-to-Speech

- NSQF knowledge base

- Skill matching engine

- Skill-gap analysis

- Recommendation engine

Do not create fake API responses.

Do not create fake AI recommendations.

==================================================

19. IMPORTANT NAVIGATION BEHAVIOR

==================================================

All internal links must use client-side routing.

Examples:

Home → /

About → /about

Features → /features

How It Works → /how-it-works

Contact → /contact

Login → /login

Register → /register

Start Skill Assessment → /assessment

Never open internal pages in a new browser tab.

==================================================

20. FINAL QUALITY CHECK

==================================================

Before finishing, verify:

✓ LIFEPath AI is prominently displayed

✓ Tagline appears directly below the name

✓ Home page is polished

✓ Navigation works

✓ About page works

✓ Features page works

✓ How It Works page works

✓ Contact page works

✓ English/Telugu switching works

✓ Dark/Light mode works

✓ Mobile navigation works

✓ Website is responsive

✓ Accessibility basics are implemented

✓ All internal links stay in the same tab

✓ Login/Register have placeholder pages only

✓ Dashboard has placeholder page only

✓ Assessment has placeholder page only

✓ No authentication is implemented yet

✓ No AI API is implemented yet

✓ No BHASHINI integration is implemented yet

✓ No database is implemented yet

✓ No fake AI results are shown

✓ No “Module 1/2/3” terminology appears anywhere on the website

✓ Code is modular and ready for future development

Build this as a polished, production-style frontend foundation for LIFEPath AI.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a895d744-d9e1-4075-8f42-e16515bb5b1e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
