MK Airport Transfers — Simple Website
======================================

What's inside
-------------
- `index.html` — a single-page, mobile-friendly site tailored for a private hire / airport transfer service.
  - Contact links are clickable (phone + WhatsApp).
  - Booking form is ready for Formspree (free tier).

Make the booking form work (Formspree — free)
---------------------------------------------
1) Go to https://formspree.io and create a free account.
2) Create a new form and copy its endpoint ID (it looks like /f/abcdwxyz).
3) Open `index.html` and replace `YOUR_FORMSPREE_ID` in the form's `action` with your real ID.
4) Save the file. Submissions will go to your email (confirm inside Formspree).

Deploy for free (pick one)
--------------------------

A) Netlify (drag-and-drop)
--------------------------
1) Go to https://app.netlify.com and sign up.
2) Click "Add new site" → "Deploy manually".
3) Drag the folder containing `index.html` onto the drop area.
4) Netlify gives you a *.netlify.app URL instantly.
5) (Optional) Click "Site settings" → "Domain management" to add a custom domain later.

B) GitHub Pages
---------------
1) Create a free GitHub account if you don't have one: https://github.com
2) New repository (public), e.g. `mk-airport-transfers`.
3) Upload `index.html` (root of the repo).
4) Go to **Settings → Pages**. Under "Build and deployment":
   - Source: "Deploy from a branch"
   - Branch: `main` and folder `/root`
   - Save — a green banner shows your live URL: https://<username>.github.io/mk-airport-transfers

C) Vercel (drag-and-drop or via GitHub)
---------------------------------------
1) Go to https://vercel.com and sign up.
2) Click "New Project" → "Import" (choose the GitHub repo), or "Deploy" and drag-drop the folder.
3) Vercel gives you a *.vercel.app URL.

Custom domain (optional)
------------------------
- Buy a domain (e.g. mkairporttransfers.co.uk) from a registrar (Namecheap, 123 Reg, etc.).
- In Netlify/Vercel/GitHub Pages, add the domain and follow the DNS instructions (CNAME/A records).
- DNS changes can take up to a few hours.

What to edit next
-----------------
- Replace phone, email, and WhatsApp number in `index.html` with your real details.
- Add pricing, coverage areas, and your operator licence number if required by Milton Keynes City Council.
- Consider adding Google Analytics or Cloudflare Web Analytics (free) later.

Good luck, and safe driving! 🚕
