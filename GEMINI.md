# GEMINI.md — System Rules (tfe-template)

project:
  name: tfe-template
  type: Angular v22+ UI library (projects/ui, pkg "pi") & SSR docs site (projects/docs)
  data: static/frontend-only (no backend; local JSON or Signals)
  design_truth: design/system.pen (source of truth for tokens/layout; NEVER modify)
  ssr:
    enabled: true
    seo: meta tags, Title service, semantic HTML required
    hydration: provideClientHydration(); guard all DOM/window/document access with isPlatformBrowser or afterNextRender
  build: Angular CLI (@angular/build, esbuild)

stack:
  angular:
    standalone: default (omit standalone: true; no .module.ts files)
    reactivity: Signals (signal, computed, effect), OnPush, Zoneless-safe
    apis: inject() DI; input()/output()/model(); viewChild()/contentChild()
    control_flow: "@if, @for, @switch (no *ngIf/*ngFor)"
    templates: separate .ts & .html; ZERO function or getter calls in HTML (use computed)
  tailwind_v4:
    config: CSS-first @theme in global styles
    usage: utility-first; avoid custom CSS unless reusable @apply
    variants: dark: mode; mobile-first (sm:, md:, lg:)
    hosts: block-level custom hosts must use display: block
  typescript:
    strict: true (no implicit any)
    style: interface for objects; prefer readonly & ReadonlyArray<T>

conventions:
  naming:
    files: kebab-case; omit type suffixes when folder gives context (e.g. services/user.ts)
    classes: PascalCase
    interfaces: I + PascalCase (IUserProfile)
    vars_fns: camelCase
    constants_enums_types: UPPER_SNAKE_CASE
  selectors: check angular.json "prefix" (e.g. pi-); never hardcode tfe- if config differs
  exports: maintain barrel index.ts in every type folder; auto-export new files
  paths: update tsconfig.json compilerOptions.paths when adding new type folders
  styles:
    forbid: "@Component({ styles: [...] }) and component-level .scss files"
    custom_scss: global styles only; use BEM if custom SCSS is needed
  assets: place all static assets in root public/; reference via root paths (/images/..., /sprite.svg)

quality_and_workflow:
  formatting: strictly follow .editorconfig (wins on whitespace/style) + ESLint/Prettier (single quotes)
  testing: ng test; new components require basic "should create" spec
  artifacts: create implementation_plan.md for complex changes; track progress in task.md; log gotchas here
  packages: ALWAYS use npm install -E (--save-exact)

dev_server_and_verify:
  port: 8080 (http://localhost:8080 for projects/docs & SSR; never revert to 4200)
  forbid: NEVER run npm start, ng serve, background dev servers, or browser verification
  verify_only: run finite build commands (ng build ui, ng build docs) that exit cleanly, then stop for manual visual review
```[cite: 14]

Replace the contents of `tfe-template/GEMINI.md` manually (0 tokens) and start a new Antigravity session. Open **Settings → Projects → tfe-template → Customizations** to verify that your **Rules** bar drops from `2,474` tokens (`12.4%`) to under `1,000` tokens (`~4–5%`) while keeping every convention intact[cite: 13].
