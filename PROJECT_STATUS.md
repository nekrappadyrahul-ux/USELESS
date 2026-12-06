# USELESS® (COGNEX) — Complete Project Documentation & Status Report

**Workspace:** `d:\rahul nekrappady\...RAHUL PROJECT\COGNEX`  
**GitHub Remote:** `https://github.com/nekrappadyrahul-ux/USELESS.git` (branch `main`; initial baseline commit `4aab0cd` pushed earlier; current refinement edits below are built and verified locally and ready to commit/push)  
**Stack:** React 18.3.1 · TypeScript 5.6.3 · Vite 6.4.6 · Tailwind CSS 4.0 · Three.js 0.170.0 · GSAP 3.12.5 + ScrollTrigger · Lenis 1.3.30 · Zustand 5.1.0 · Framer Motion 11.15.0  
**Build Commands:** `npx tsc --noEmit` and `npm run build` (`scripts/build-items.mjs` + `tsc -b && vite build`)

---

## Completed Architecture & Refinements

1. **Performance, Loading Screen & Code Splitting:**
   - [LoadingScreen.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/LoadingScreen.tsx): Pure `#050505` loader with circular `#C5FF00` progress ring, orbiting mini shopping cart, and `00%`–`100%` counter driven by asset readiness (`document.fonts.ready`, `/logo-small.webp`, `/frames/ezgif-frame-001.jpg`, `/items-processed/P1-512.webp`, and `soundSystem.preloadCritical()`).
   - [App.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/App.tsx): Code-splits routes and 3D modules via `React.lazy`, unifies Lenis + GSAP `ScrollTrigger` on one `gsap.ticker`, removes the 74.56 MB `mascot.glb` from homepage initial load, and wires scroll preservation across routes.

2. **Mobile Intro & Cart Animation Guarantee (No Mobile Skip):**
   - [OpeningCartWord.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/OpeningCartWord.tsx): Removed `prefers-reduced-motion` auto-skip and wrapper `onClick` skip (only explicit `SKIP SEQUENCE →` button or `Enter`/`Escape` skips), added responsive portrait camera Z calculation (`computeCamZ`) + `window.innerWidth/innerHeight` fallback so `"USELESS"` fits cleanly on `390×844` mobile and `768×1024` tablet.
   - [IntroGate.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/IntroGate.tsx) & [App.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/App.tsx): Removed `prefers-reduced-motion` skip of Page 01 so laptop, tablet, and mobile always display the cart sequence before transitioning to Page 02.

3. **Liquid Organic Amoeba Hero, Falling Papers & 12 Connected Scroll Stages:**
   - [index.css](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/index.css): Added `@keyframes useless-amoeba-morph`, `.useless-amoeba-glass`, `.useless-glass`, `.useless-glass-hover`, Lenis CSS, static `.useless-grain`, and `.useless-marquee-*`.
   - [FallingPaperSequence.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/FallingPaperSequence.tsx): Replaced the hero rectangular card with the morphing `.useless-amoeba-glass` organic container, preserved the 230-frame falling corporate paper canvas with crisp `contrast(1.12) brightness(1.12)` rendering across GSAP `ScrollTrigger` + native `scroll` fallback, and integrated `ScrollFlowNetwork`.
   - [ScrollFlowNetwork.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/ScrollFlowNetwork.tsx): Serpentine SVG signal path connecting 12 interactive organic nodes (`STAGE 01`–`STAGE 12`) with progressive neon-lime illumination and continuous traveling electrical pulse.

4. **6 Curated Departments, 13 Curated Flagship Items & Compact Glass Cards:**
   - [departments.ts](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/data/departments.ts): Scoped visible storefront categories strictly to the 6 curated departments (`Home Appliances`, `Fashion`, `Furniture`, `Kitchen`, `Electronics`, `Mobile Accessories`), with `resolveDepartmentId()` and `getDepartmentById()` preserving legacy category links.
   - [products.ts](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/data/products.ts): Added `PREMIUM_CURATED_IDS` and `PREMIUM_PRODUCTS` exposing the 13 curated creations (`P1`–`P6`, `USL-001`, `USL-002`, `USL-004`, `USL-010`, `USL-012`, `USL-014`, `USL-013`).
   - [DepartmentShowcase.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/DepartmentShowcase.tsx) & [ProductCard.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/ProductCard.tsx): Compact curved glassmorphism cards with icon + name only for departments and clean `rounded-2xl` imagery, subtle 3D desktop hover tilt, and flying cart ghost for products.
   - [Marketplace.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/Marketplace.tsx): Homepage renders `DepartmentShowcase` + curated `PREMIUM_PRODUCTS` without full catalogue dumps; standalone routes (`/marketplace`, `/department/:id`) house full discovery.

5. **Header Organization, `/3d-view`, Back Scroll Preservation & Right-Side Cart Logo:**
   - [Navbar.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/Navbar.tsx): Organized header with `/logo-small.webp`, `Shop` dropdown (6 categories + `All Products`), `3D View` (`/3d-view`), `Philosophy`, `Reviews`, Quick Search (`Ctrl/Cmd+K`), Audio toggle, Wishlist, and Cart (`whitespace-nowrap` prevents tablet wrapping). Removed `"Shelf"` / `"3D Vault"` wording across UI components ([ThreeDVaultSection.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/3d-vault/ThreeDVaultSection.tsx), [VaultFilters.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/3d-vault/VaultFilters.tsx), [VaultDetailPanel.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/3d-vault/VaultDetailPanel.tsx), [Footer.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/Footer.tsx), [CartPage.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/CartPage.tsx), [WishlistPage.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/WishlistPage.tsx), [QuickSearchModal.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/QuickSearchModal.tsx)).
   - [useAppRouter.ts](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/hooks/useAppRouter.ts) & [ProductDetailView.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/ProductDetailView.tsx): Saves `scrollY` in history state, routes `onBack` via `goBack(fallback)` and `popstate`, restoring exact scroll position without resetting to Page 01.
   - [RightScrollArtifact.tsx](file:///d:/rahul%20nekrappady/...RAHUL%20PROJECT/COGNEX/src/components/RightScrollArtifact.tsx): Replaced the 3D wireframe cube box with the scroll-responsive `/logo-small.webp` cart emblem descending vertically along the right side with subtle 3D rotation, neon glow framing, and dismissible/mutable speech facts.

---

## Verified Build & Chrome CDP Test Results (Latest Run)

- `npx tsc --noEmit` & `npm run build` (`task-530`): Exited with code `0`; generated `dist/assets/index-CzSbGUAr.js` (`1,368.39 kB`, `395.41 kB` gzip), `dist/assets/index-DIEH1a7D.css` (`85.85 kB`), and split route chunks (`0.33 kB`–`167.55 kB`).
- Headless Chrome CDP (`verify_responsive_final.mjs`, `task-534`):
  - **Mobile (`390×844`, touch + `prefers-reduced-motion: reduce`):** `mobileIntro.appeared: true`, `hasSizedCanvas: true`, `ADD NOTHING TO CART` transitions to hero (`mobileHeroReady: true`), `heroCanvasWidth: 585`, `heroCanvasHeight: 1266`, `hasAmoeba: true`, `overflow: false` (`scrollWidth: 390 === innerWidth: 390`).
  - **Tablet (`768×1024`):** `overflow: false` (`762 <= 768`), `stage: "4"`, single-line tablet header navigation verified visually.
  - **Desktop (`1440×900`):** `stage` progressed `"1"` -> `"8"` -> `"12"`, `amoebaPresent: true`, `flowNetworkSvgPresent: true`, `rightCartLogoPresent: true`, `rightOld3dBoxRemoved: true`, `cartLogoImgLoaded: true`, `cartLogoTopAtZero: 82` -> `cartLogoTopAtMid: 240`, `overflow: false`.
  - **Departments & Curated Catalogue:** `deptCount: 6` (`Home Appliances`, `Fashion`, `Furniture`, `Kitchen`, `Electronics`, `Mobile Accessories`), `curatedProductCount: 13`.
  - **Detail & Back Navigation:** Clicking `Single Lens Glass™` navigated to `/product/P1` (`hasBackButton: true`, `photoLoaded: true`); clicking `Back` returned to `/` with exact `restoredScrollY: 3823` (`scrollYBeforeClick: 3823`) and `introDialogVisible: false`.
  - **3D View Route & Shelf Removal:** Navigating to `/3d-view` rendered `has3dSection: true` with `hasShelfInHeader: false` and `bodyHasShelfWord: false`.
  - **Errors:** `consoleErrors: []`, `pageErrors: []`, `failedRequests: []`.

---

## Remaining / Optional Follow-Up

- The latest responsive/amoeba/curated-catalogue refinements are present in the working tree on `d:\rahul nekrappady\...RAHUL PROJECT\COGNEX` and verified in `dist/`, and have **not yet been committed/pushed** to `https://github.com/nekrappadyrahul-ux/USELESS.git` (only the prior baseline commit `4aab0cd` is on `origin/main`).
- Visual review on a physical mobile device (for audio unlock & hardware GPU frame pacing) and committing/pushing these final edits to `origin/main` are the only remaining optional actions.
