# Data Engineering Hands-On Academy — Public Demo

A completely static educational demo for exploring a 36-lab Azure Databricks and Azure Data Factory curriculum in a browser. Three labs are fully interactive public demonstrations; the remaining 33 are readable catalog previews for a complete edition that is not yet publicly available. No cloud account, credentials, installation, backend, or paid service is required.

This repository is independent from the private DP-750 training product. It contains no private step definitions, contextual explanations for locked labs, learner database, backups, credentials, analytics, private datasets, or private configuration.

## Demo labs

1. Configure Databricks Compute — 9 guided steps
2. Create and Run a Databricks Notebook — 11 guided steps
3. Build an Azure Data Factory Copy Pipeline — 14 guided steps

The notebook results are calculated in the browser from eight bundled synthetic orders. Cloud provisioning and ADF operations are explicitly simulated. Arbitrary code is never executed.

## Public curriculum catalog

The landing page displays 36 catalog entries organized into the actual learning tracks:

- 23 Azure Databricks labs
- 10 Azure Data Factory labs
- 3 Integrated Data Engineering labs

`app/catalog.js` contains public metadata only: IDs, tracks, modules, titles, public objectives, durations, difficulty levels, skills, and the optional mapping for the three demos. The 33 locked entries have no steps, targets, explanations, recipes, datasets, or executable routes. Only `app/labs.js` contains executable lab definitions, and it contains exactly the three demonstrations listed above. See [`docs/PUBLIC_CATALOG_BOUNDARY.md`](docs/PUBLIC_CATALOG_BOUNDARY.md).

## Run locally

Any static file server works:

```bash
python3 -m http.server 4173
```

Open <http://127.0.0.1:4173>. There is no runtime dependency on Python; it is used only as a convenient local static server.

## Test

```bash
npm install
npm test
```

The Playwright suite checks the 36/3/33 catalog boundary, track filters, locked-lab dialog, all three functional labs, deterministic results, tutor pacing/review/dragging, keyboard behavior, privacy constraints, and responsive layouts at 1920×1080, 1440×900, 1366×768, 1280×720, 768×1024, and 390×844.

## Deploy to GitHub Pages

The included workflow assembles a minimal `dist` artifact containing only the runtime HTML, CSS, five public JavaScript modules, the tutor preview image, `.nojekyll`, and the 404 fallback. Tests, documentation, package files, and repository metadata are not deployed. Relative asset references and URL-hash navigation support GitHub Pages repository subpaths.

1. Create a public repository and push this project.
2. In **Settings → Pages**, select **GitHub Actions** as the source.
3. Push to `main`, or run the workflow manually.

No build step, environment secret, API key, or VM is required.

## Configure LinkedIn feedback

Edit [`app/config.js`](app/config.js) and set `linkedInFeedbackUrl` to the full HTTPS URL of the associated LinkedIn post. Until a valid LinkedIn URL is configured, completion screens show plain guidance and no broken link.

The application does not collect feedback, personal information, analytics, identifiers, credentials, or payments. See [`docs/PRIVACY_AND_MARKET_VALIDATION.md`](docs/PRIVACY_AND_MARKET_VALIDATION.md).

## GitHub Pages educational-use boundary

GitHub's current Pages guidance allows educational copies when the code is independently written, no user data is collected, and a prominent independence disclaimer is included. Pages is not intended to host SaaS, online-business transactions, passwords, or payment handling. This project stays within that educational boundary and includes no commercial transaction flow.

Source: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Independence disclaimer

This is an independent educational simulation. It is not affiliated with, endorsed by, or sponsored by Microsoft or Databricks. All cloud resources and workloads are simulated. Product names are used descriptively. Completion provides no official certification credit.

The working product name has not been checked for trademark or domain availability.
