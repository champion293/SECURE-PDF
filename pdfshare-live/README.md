# PDF Share — Setup Guide (ABDULMATEEN)

Ye website apni domain/hosting par lagane ke liye 3 steps follow karein.
Sirf **step 1** mein ek dafa free account banana hoga (owner ke tor par) — **website use karne walon ko koi login nahi karna hoga.**

---

## Step 1 — Supabase par free account banayein (5 minute)

1. https://supabase.com par jayein → **"Start your project"** → email/GitHub se sign up karein (free, no card required)
2. **New Project** banayein — koi bhi naam dein, region "Singapore" ya jo qareeb ho select karein, database password set karein (ye sirf aapke liye hai, user ke liye nahi)
3. Project create hone mein ~1-2 minute lagega

---

## Step 2 — Table banayein

1. Left sidebar mein **SQL Editor** kholein
2. Is folder ki `setup.sql` file ka pura content copy karein
3. Paste karke **RUN** button dabayein
4. "Success. No rows returned" dikhega — matlab table ban gayi

---

## Step 3 — API Keys copy karke code mein daalein

1. Left sidebar mein **Project Settings → API** kholein
2. Do cheezein copy karein:
   - **Project URL** (jaise `https://abcdxyz.supabase.co`)
   - **anon public key** (lambi si key hoti hai)
3. `js/supabase-client.js` file kholein aur ye 2 lines edit karein:

```js
const SUPABASE_URL = "https://abcdxyz.supabase.co";       // apna URL yahan
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIs...";        // apni anon key yahan
```

4. File save karein

---

## Step 4 — Hosting par upload karein

Pura `pdfshare-live` folder (index.html, view.html, css/, js/, setup.sql) apni hosting par daal dein:
- **Netlify / Vercel**: folder ko drag-and-drop karein
- **cPanel / Hostinger**: `public_html` mein sab files upload karein
- **GitHub Pages**: repo bana ke files push karein, Pages enable karein

Bas — ab `yourdomain.com` khulte hi upload page aayega, aur generated link
(`yourdomain.com/view.html?id=...`) kisi bhi device se open ho sakega.

---

## Important Notes

- **File size**: filhal 8MB tak allow hai (Supabase free tier easily handle karta hai; agar zyada chahiye to `app.js` mein limit badha sakte hain).
- **Security**: ye setup "anonymous key" use karta hai — matlab end-users login nahi karte, lekin agar koi is key ko dhoond le to wo bhi records read/insert kar sakta hai (kyunke policies public hain). Ye demo/personal-use ke liye theek hai. Zyada security chahiye ho (jaise password ko server-side hash karna, ya sirf upload karne wale ko delete ki permission dena) to Supabase **Edge Functions** add karke logic backend mein move kiya ja sakta hai — agar chahiye to bata dein, wo bhi bana dunga.
- **Password**: filhal plain text mein store hota hai database mein (owner/aap dekh sakte hain, users nahi). Extra security ke liye hashing add ki ja sakti hai.
