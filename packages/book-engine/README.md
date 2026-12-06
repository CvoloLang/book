# Book Engine

An initial npm distribution of the complete Book web host. The package contains a clean, versioned starter, not the Cvolo documentation.

Install the packed package and run `npx book init ../my-docs`. In the new directory run `npm ci` and `npm run dev`.

This is the first packaging step: initialized projects still own a copy of the host. Managed commands use the original content and configuration without replacing them. The CLI deliberately refuses to initialize a nonempty directory.

`book build PROJECT` builds the project using the installed engine version in `.book-engine/<version>`. Content and configuration are read from the original project; generated files and site output stay in the managed host. Use `book dev PROJECT` for live Markdown editing and `book preview PROJECT` after a successful managed build. Project `static/` assets are copied into the managed host before build or dev. Generated `book-assets/` and `search-index.json` remain reserved; hidden files and symbolic links are not copied. Restart dev after changing static assets.

Engine versions are isolated by package version. Install a newer engine package with npm and run the managed commands again to prepare its own host. Keep `.book-engine/` out of version control. The cache is not the source of your notes or project configuration. Only use immutable released package versions; replacing a package without changing its version does not refresh an existing host.

## Minimal managed project

Run `book init-managed PROJECT` using an installed engine, then install the same engine tarball in PROJECT with `npm install --save-dev /absolute/path/to/cvolo-book-engine-0.1.0.tgz`. Run `npm run dev`, `npm run build` or `npm run preview` there. The project contains only its Markdown, configuration, static directory and npm metadata. The original `book init` command still creates the full standalone source starter. For an existing starter, install the engine and use `npx book build .` without deleting or moving any files.

## Migrate an existing standalone project

Run `book migrate OLD_PROJECT NEW_PROJECT` with the installed engine. Choose an empty directory outside the old project. The command copies content (including Obsidian metadata), configuration and user static assets, excluding generated search/image indexes and symbolic links. It leaves the original project untouched and does not migrate custom frontend code. Install the engine package in NEW_PROJECT, then run `npm run build`. Keep the old project until you have verified the result.
