# Website development

Astro, Tailwind CSS and TypeScript, with a .NET 10 contact API hosted by Azure
Static Web Apps.

## Development

Requires Node 24+, pnpm 11.6.0 and .NET 10. Run commands from the repository root.

```powershell
pnpm install --frozen-lockfile
pnpm api
```

Run `pnpm dev` in another terminal, then open `http://127.0.0.1:4321`.
Both servers listen on loopback. Local form submissions are simulated: nothing is
sent or stored, and no credentials are needed. In VS Code, the **Website** launch
configuration starts both servers and opens the integrated browser.

| Command               | Purpose                                                     |
| --------------------- | ----------------------------------------------------------- |
| `pnpm dev`            | Website with live reload                                    |
| `pnpm api`            | Build and run the contact simulator                         |
| `pnpm preview`        | Astro preview of the built site, with contact simulation    |
| `pnpm verify`         | Tests, formatting checks, type checks and review build      |
| `pnpm test:browser`   | Desktop/mobile smoke test against the local preview and API |
| `pnpm test:analytics` | Isolated analytics checks after `pnpm build:release`        |
| `pnpm build:release`  | Build deployment files without publishing                   |

Builds, caches and test output go in `artifacts`. Astro keeps generated types
and dev server state in `web/.astro`. Release output is in
`artifacts/release/Visose.Web` and `artifacts/release/Visose.Api`.
The Privacy switch works in previews. Only the release at `https://visose.com`
loads GA4. The analytics tests intercept all requests, including inquiries.

## Editing

- `web/src/content/pages/*.md` owns page copy and metadata. Text before
  the first heading is the introduction. Sections use `## Heading {#stable-id}` and
  subsections use `### Heading {#stable-id}`.
- Home and service pages list project IDs and short descriptions under
  `selectedWork`. The first home entry is the featured case study.
  `pages/projects.md` owns the shared labels, project order and service order.
  Each group names its service page. Keep existing anchors stable.
- `content/projects/*.md` owns project descriptions. Filenames are stable IDs.
  Keep short descriptions in the introduction. Additional sections and diagrams
  appear under Details or on the case study page.
- Case studies inherit the project heading and the group's service and inquiry type.
  In `caseStudy`, use `title` to override the browser title, `slug` for the URL,
  `service` for a different service page (filename without `.md`) and
  `inquiryLabel` for the contact button.
- Name each approved WebP in `web/src/illustrations` after its subject, usually
  the Markdown filename. Use `<subject>-blue.webp` for the blue tint.
  Record its SHA-256 in `scripts/illustrations.json`. Astro generates the sizes.
- Keep diagram copy in the project's Markdown and its layout in
  `components/project-diagrams/<project-id>.astro`. Node keys must match the layout.
- Robots references are in `pages/robots.md`.
- `shared/contact-form.json` defines fields, limits and messages for the browser
  and API. Each work type maps to a prompt or `null` for the default. Rebuild
  the API after editing the file.
- Astro components own layout. Use Tailwind utilities for ordinary styling and
  CSS for generated Markdown, artwork and diagrams.

The build checks content, assets, metadata and internal links. The repository
is public. Review new files and staged changes for private material before pushing.

## Deployment

The [Deploy workflow](workflows/deploy.yaml) runs on pushes to `master`.
It tests, builds and deploys the site and built-in contact Function together.

Keep optional data sharing, enhanced measurement, user-provided data collection,
Google Signals and advertising personalization off in GA4. Check retention against
the privacy notice. Only accepted inquiries trigger `generate_lead`.
