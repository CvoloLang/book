# Book Engine

An initial npm distribution of the complete Book web host. The package contains a clean, versioned starter, not the Cvolo documentation.

Install the packed package and run `npx book init ../my-docs`. In the new directory run `npm ci` and `npm run dev`.

This is the first packaging step: initialized projects still own a copy of the host. In-place engine upgrades and external content/config binding are not implemented yet. The CLI deliberately refuses to initialize a nonempty directory.

`book build PROJECT` builds the project using the installed engine version in `.book-engine/<version>`. Content and configuration are read from the original project; generated files and site output stay in the managed host. This experimental command does not yet support external static assets or managed dev/preview.
