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

Audit reference: https://github.com/CvoloLang/book/actions/runs/47564181649

## Distribution

Use the book-template artifact from a successful branch CI run. It contains a clean starter ZIP and a Book Core npm tarball. A stable GitHub release is not yet published.
