const fs = require('fs');
let code = fs.readFileSync('src/pages/Profile.tsx', 'utf8');

code = code.replace(/useEffect\(\(\) => \{ if \(user\) setProfile\(getProfile\(user, language\)\); \}, \[user\]\);/,
  `useEffect(() => { 
    if (user) {
      getProfile(user, language).then(setProfile).catch(e => console.error(e));
    }
  }, [user]);`);

code = code.replace(/function submit\(event: FormEvent\) \{ event\.preventDefault\(\); const invalid = profile\.full_name\.trim\(\)\.length < 2; setNameError\(invalid\); if \(invalid\) return; const ok = saveProfile\(user\.id, \{ \.\.\.profile, full_name: profile\.full_name\.trim\(\) \}\); setNotice\(ok \? "success" : "error"\); if \(ok\) setLanguage\(profile\.preferred_language\); \}/,
  `async function submit(event: FormEvent) { 
    event.preventDefault(); 
    const invalid = profile.full_name.trim().length < 2; 
    setNameError(invalid); 
    if (invalid) return; 
    const ok = await saveProfile(user.id, { ...profile, full_name: profile.full_name.trim() }); 
    setNotice(ok ? "success" : "error"); 
    if (ok) setLanguage(profile.preferred_language); 
  }`);

fs.writeFileSync('src/pages/Profile.tsx', code);
console.log('Profile.tsx patched');
