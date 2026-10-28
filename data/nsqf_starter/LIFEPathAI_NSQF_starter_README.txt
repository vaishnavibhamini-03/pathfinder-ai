LIFEPath AI — NSQF starter dataset. Review before importing.

This is a small starter dataset, not a complete official export or production-verified database. Verify every qualification's current status/version on the National Qualifications Register (NQR) before using it in recommendations. Blank qualification codes or levels are intentional where not confirmed. NIELIT records show past validity dates as of 2026-10-27 and must not be treated as current unless renewed/replaced status is confirmed. Candidate mappings must be checked against official qualification standards. Skill labels do not prove user proficiency.

Official sources:
NQR search: https://www.nqr.gov.in/qualifications-search
NCVET NQR: https://ncvet.gov.in/national-qualifications-register/
ASCI standards: https://asci-india.com/standards-qp-nos.php
Assistant Electrician: https://nqr.gov.in/qualifications/4218
Self Employed Tailor: https://www.nqr.gov.in/qualifications/10200
Data Entry and Office Assistant: https://www.nqr.gov.in/qualifications/3407
Course on Computer Concepts: https://www.nqr.gov.in/qualifications/9878

Import notes:
- Review proposed changes before any import.
- The mapping CSV is NOT directly importable into public.qualification_skills because that table requires numeric qualification_id and skill_id foreign keys.
- Import approved qualifications and skills first, resolve generated IDs using qualification_code and skill_name, then insert reviewed mappings.
- Preserve RLS. Never disable RLS or expose a Supabase service-role key in frontend code.
- Ask Antigravity for an import plan/report first; do not allow automatic DB changes before review.
