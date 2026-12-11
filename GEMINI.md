# GEMINI.md — System Rules (tfe-template)

project:
  name: tfe-template
  type: Angular v22+ UI library (projects/ui, pkg "pi") & SSR docs site (projects/docs)
  data: static/frontend-only (no backend; local JSON or Signals)
  design_truth:
    global_tokens: projects/ui/styles/theme.css
    pen_tokens_source: design/style-guide/colors.pen # canonical source for .pen root variables/themes
    component_designs: design/<category>/<component>.pen # read ONLY the matching file for the active task
    rules:
        - Code implementation: NEVER hardcode hex/px values from component .pen files; always map to semantic tokens in global_tokens.
        - New .pen files: always clone root variables/themes from pen_tokens_source; never invent new tokens.
        - NEVER read unrelated .pen files or modify any .pen file unless explicitly requested.
        - .pen showcase boards: use desktop width (>=1200px), vertical layout with fit_content height (never fixed height that clips content), and >=32px outer padding.
  sizing: 4px scale; buttons max 40px (lg 40, md 36, sm 32); standard inputs 40px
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
  styling:
    ui_library: pure native nested CSS (.pi-<component> prefix + var(--pi-*) tokens) in projects/ui/styles/categories/<category>.css (imported via projects/ui/styles/components.css); zero Tailwind dependency
    docs_tailwind_v4: CSS-first @theme inline in projects/docs/src/styles.css; utility-first; dark: via [data-theme="dark"]; mobile-first (sm:, md:, lg:)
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
  testing: new components require a "should create" spec; run ng test --watch=false only when asked
  artifacts: create implementation_plan.md for complex changes; track progress in task.md; log gotchas here
  packages: ALWAYS use npm install -E (--save-exact)

dev_server_and_verify:
  port: 8080 (http://localhost:8080 for projects/docs & SSR)
  forbid: NEVER run npm start, ng serve, ng build, background dev servers, or browser verification unless explicitly requested
  verify_only: stop after editing files; user runs ng build ui && ng build docs manually after completing batches

swarm_roles:
  note: Default to single-agent for 1-2 components; use /swarm only for 3+ independent folders. Call swarm{action:"models"} to verify IDs.
  architect:
    model: gemini-4-neon # Medium by default; use -high only for complex stateful architecture
    role: plan component APIs, tokens from design/system.pen, and non-overlapping file ownership
  builder:
    model: gemini-4-hydrogen # Medium by default; drop to gemini-4-hydrogen-low for simple presentational components
    role: implement assigned projects/ui and projects/docs files following GEMINI.md strictly
  reviewer-fixer:
    model: gemini-4-hydrogen-low
    role: audit diffs against GEMINI.md; report issues to @builder during parallel work, only edit files after @builder posts [done]
