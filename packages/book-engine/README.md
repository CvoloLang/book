# Book Engine

Book Engine is the versioned npm distribution of the Book web host. It contains no Cvolo articles. Use managed projects for normal authoring; the full source starter is retained for engine development and compatibility testing. Initialization refuses nonempty directories. Until the preview is published, obtain the tarball from a successful Book CI run's `book-template` artifact.

`book build PROJECT` builds the project using the installed engine version in `.book-engine/<version>`. Content and configuration are read from the original project; generated files and site output stay in the managed host. Use `book dev PROJECT` for live Markdown editing and `book preview PROJECT` after a successful managed build. Project `static/` assets are copied into the managed host before build or dev. Generated `book-assets/` and `search-index.json` remain reserved; hidden files and symbolic links are not copied. Restart dev after changing static assets.

Engine versions are isolated by package version. Install a newer engine package with npm and run the managed commands again to prepare its own host. Keep `.book-engine/` out of version control. The cache is not the source of your notes or project configuration. Only use immutable released package versions; replacing a package without changing its version does not refresh an existing host.

## Minimal managed project

With the downloaded tarball in your working directory, run:

```sh
npm install -g ./cvolo-book-engine-0.1.0.tgz
book init-managed my-docs
cd my-docs
npm install --save-dev ../cvolo-book-engine-0.1.0.tgz
npm run dev
```

Stop the development server before running `npm run build` followed by `npm run preview`. Open `src/content/main/en/guide` as an Obsidian vault for the starter notes. The project contains only its Markdown, configuration, static directory and npm metadata. The original `book init` command still creates the full standalone source starter. For an existing starter, install the engine and use `npx book build .` without deleting or moving any files.

## Migrate an existing standalone project

Run `book migrate OLD_PROJECT NEW_PROJECT` with the installed engine. Choose an empty directory outside the old project. The command copies content (including Obsidian metadata), configuration and user static assets, excluding generated search/image indexes and symbolic links. It leaves the original project untouched and does not migrate custom frontend code. Install the engine package in NEW_PROJECT, then run `npm run build`. Keep the old project until you have verified the result.

## GitHub Pages

Commit the project package manifest and lockfile with a remotely accessible engine dependency (a released tarball URL or a committed tarball). Enable GitHub Actions in Settings → Pages. Copy the example below into `.github/workflows/pages.yml` in your managed project. Run it manually or on pushes to the default branch. `book output .` prints the current engine build directory without preparing a host.

```yaml
name: Deploy documentation
on:
  workflow_dispatch:
  push:
    branches: [main, master]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - uses: actions/configure-pages@v5
        id: pages
      - run: npm ci
      - run: npm run build
        env:
          BASE_PATH: ${{ steps.pages.outputs.base_path }}
      - id: output
        run: echo "path=$(npx --no-install book output .)" >> "$GITHUB_OUTPUT"
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ${{ steps.output.outputs.path }}
      - uses: actions/deploy-pages@v4
        id: deployment
```
