# Markdown Site Framework

React framework for turning Markdown files into a complete routed website. Content comes from Markdown and static files; React supplies the renderer, layout, navigation, and route matching.

## Content Rules

- `README.md` maps to `/` and is always the home page.
- `overview.md` maps to `/overview`.
- `projects/p1.md` maps to `/projects/p1`.
- Folder structure creates dropdown navigation.
- `images/header.md` and `images/footer.md` control header and footer content.
- Fenced `mermaid` code blocks render as diagrams.
- Level-two headings (`##`) split a page into sections. Use `<!-- section -->` for explicit section boundaries.

## Development

```bash
npm install
npm run dev
```

Development fetches Markdown and assets from `tinitiateprime/tinitiate-data-appliance/banking-domain`, maps `banking-domain/README.md` to `/`, writes generated content to `public/content/`, and serves the app on `http://localhost:4300/`.

For local `md/` development, run:

```bash
npm run dev:local
```

## GitHub 2 Docker Contract

Docker files are intentionally not stored in this React CMS repository. The Banking Data Appliance repository owns Docker Compose.

When GitHub 2 runs this CMS in Docker, it should:

1. Clone this React CMS repository.
2. Run `npm ci` when `package-lock.json` exists, otherwise run `npm install`.
3. Set the Banking Data Appliance content variables.
4. Set `APP_PORT` or `VITE_PORT` for the desired runtime port.
5. Run `npm run dev`.

Required runtime command:

```bash
npm run dev
```

The command syncs content from GitHub 2 and starts Vite.

GitHub 2 should provide these variables:

```text
CONTENT_REPO=your-org/banking-data-appliance
CONTENT_BRANCH=
CONTENT_SOURCE_DIR=.
CONTENT_DEST_DIR=public/content
APP_PORT=4300
GITHUB_TOKEN=
```

Use `CONTENT_SOURCE_DIR=banking-domain` when the Markdown/data files are inside that folder. Use `CONTENT_SOURCE_DIR=.` when the root of GitHub 2 contains the Markdown, Python generators, TypeScript generators, and images.

## GitHub Content

```bash
npm run content:github
npm run build:github
```

Default GitHub source:

```text
tinitiateprime/tinitiate-data-appliance
```

Configure source values with environment variables:

```text
CONTENT_REPO=tinitiateprime/tinitiate-data-appliance
CONTENT_BRANCH=
CONTENT_SOURCE_DIR=banking-domain
CONTENT_DEST_DIR=public/content
GITHUB_TOKEN=
```

Leave `CONTENT_BRANCH` empty to use the repository default branch. This project defaults to `CONTENT_SOURCE_DIR=banking-domain` because the configured GitHub repository stores its `README.md` there. Set `CONTENT_SOURCE_DIR=MD`, `CONTENT_SOURCE_DIR=md`, or `CONTENT_SOURCE_DIR=.` for other repositories.

## CI/CD

CI should run:

```bash
npm ci
npm run build
```

The default `build` script fetches GitHub content from `banking-domain`. Use `npm run build:local` when the deployment should use the local `md/` folder. GitHub changes appear after the next deployment.

## Assets

Supported static files are copied beside Markdown and can be referenced with relative links:

```md
![Diagram](images/bg-images/diagram.png)
[Dataset](data/sample.csv)
[Python script](scripts/example.py)
```

Images render inline. CSV, Parquet, Python, and other supported files resolve as static asset links.
