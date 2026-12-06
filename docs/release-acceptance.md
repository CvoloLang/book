# Book release acceptance

## Supported shared Markdown

Book and Obsidian can share ordinary Markdown notes and JSON, TOML or CVIS diagram fences (with the Obsidian Visual plugin installed). Book also resolves wiki links to published notes, heading references, common callout aliases, collapsible callouts and raster image embeds.

The starter includes `compatibility.md` and a sample image. Open its content directory as an Obsidian vault and compare the note with the generated Book page. Manual Obsidian acceptance of this fixture remains required.

Unsupported Obsidian-specific features include block references, note transclusion, PDF embeds and image dimension suffixes. Book retains its version/language/section directory structure and chapter metadata requirements.

## Release checks

- Core API and CLI install from a local tarball outside the repository.
- Main documentation validation, build and diagram tests pass.
- Chromium, Firefox and WebKit pass.
- Standalone template builds with no dependency on the Cvolo articles.
- Published HTML contains the shared compatibility fixture and its image.
- Review dependency audit and record unresolved advisories before tagging a stable release.
- Manually open the starter in Obsidian and verify the shared note.
- Verify the clean starter ZIP and core tarball are available as release assets.

## Dependency audit

The CI audit for commit b5b7f4a reported 11 affected packages (9 high, 1 moderate, 1 low, no critical). These are package-level findings, not 11 independently verified exploitable flaws in Book.

The reported chains include CVIS -> Langium -> Chevrotain -> lodash-es, SvelteKit and its cookie dependency, and adapter-static. Upgrade compatible dependencies and rebuild the CVIS release where necessary; do not force incompatible major upgrades or suppress audit findings. Static hosting does not expose a live SvelteKit server, but build-time and browser dependencies still require review.

Updated audit: https://github.com/CvoloLang/book/actions/runs/47640828746

Book now uses Visuals and CVIS 0.2.2, lodash-es 4.18.1, Vite 7.3.8, SvelteKit 2.70.4 and adapter-static 3.0.11. The validated audit reports six affected packages (one high, five low). Remaining advisories are associated with SvelteKit, including remote functions and cookie handling, and dependent packages. The distribution is intended for trusted local Markdown and static hosting only; do not expose a development or preview server publicly. SvelteKit 3 migration is deferred because it requires configuration changes and compatible UI dependencies. This is a preview, not a security-cleared stable release.

## Distribution

Use the book-template artifact from a successful branch CI run. It contains a clean starter ZIP, Book Core and Book Engine npm tarballs, and SHA256SUMS. The preview release workflow publishes these assets after all required checks succeed. Stable promotion requires manual acceptance and review of remaining advisories.

## Managed engine acceptance

CI 47671748285 passed the managed build, preview, two-version upgrade, minimal project and migration scenarios. Windows standalone production build was manually verified; managed Windows commands still need manual acceptance. CI 47677660646 failed the prefixed Pages resource check and Chromium navigation probe. Do not publish until these checks pass. The navigation test must distinguish a click before hydration from a reload after hydration; both cold-start responsiveness and production navigation remain acceptance concerns.

CI 47695085670 passed all Linux acceptance checks, including resolved Pages resources and hydrated navigation in Chromium, Firefox and WebKit. A successful run does not establish that cold-start reloads are eliminated. Windows managed build is now a required release check, including a project path containing spaces. Actual Pages deployment and manual Obsidian live-edit acceptance are still outstanding.

CI 47774569418 passed all required checks including Windows managed build. Manual Windows managed dev, build and preview were confirmed by the project owner; production navigation had no noticeable delays, while dev remained slow. Live Obsidian edits and actual Pages deployment have not been confirmed. Keep these as explicit outstanding checks rather than treating them as completed.
