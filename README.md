# OpenStock Lite

A lightweight, open-source inventory and stock monitoring app for small businesses.

OpenStock Lite helps a shop or small team keep a clear record of products, quantities, stock movements, and low-stock items. The first release is intentionally simple and stores data in the current browser.

## Features

- Add, edit, and remove products
- Record stock received and stock issued
- See current stock quantities and low-stock warnings
- Search products by name, SKU, or category
- Filter the inventory by stock status
- Export inventory to CSV
- Save data locally in the browser

## Getting started

You need Node.js 20 or newer.

```bash
git clone https://github.com/Uncle247/openstock-lite.git
cd openstock-lite
npm install
npm run dev
```

Open the local URL printed by Vite.

## Scripts

- `npm run dev` starts the development server.
- `npm run build` type-checks and builds the app.
- `npm run preview` previews the production build.
- `npm test` runs the test suite.

## Data and privacy

This version uses browser local storage. Data stays in the browser profile where it was entered and is not automatically backed up or synced between devices. Clearing browser storage can delete it. Do not use this prototype as the only record for critical stock or financial operations.

## Roadmap

- Import products from CSV
- Stock movement history
- Multiple locations
- Optional secure account and cloud sync
- Automated tests for inventory workflows

## Contributing

Bug reports, feature ideas, documentation improvements, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes.

## License

Released under the MIT License. See [LICENSE](LICENSE).