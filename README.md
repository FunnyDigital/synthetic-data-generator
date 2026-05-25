
# Synthetic Dataset Generator for Nigerian Payment Ecosystem

This plan outlines the creation of a local web application that generates and visualizes a synthetic dataset tailored to the Nigerian payment ecosystem. It will continuously generate data, allowing users to export the resulting tables in various formats (CSV, JSON).

## User Review Required
> [!IMPORTANT]
> - **Framework Choice**: I plan to use Vite + React with TypeScript for the web app to provide a dynamic, highly responsive interface.
> - **Styling**: As requested by your guidelines, I will use **Vanilla CSS** instead of Tailwind CSS, focusing on a premium, glassmorphic dark mode design.
> - **Data Generation Library**: I will use `@faker-js/faker` combined with custom logic to inject authentic Nigerian contexts (locations, names, failure reasons).

## Open Questions
> [!WARNING]
> - Do you have a preference for the continuous generation speed? (e.g., generating 10 transactions per second or in bulk chunks?).
> - Do you want the data to be strictly stored in memory for download, or should it be visualized in real-time tables within the UI? (My plan includes real-time tables).

## Proposed Changes

### Project Setup
Initialize a new Vite project with React and TypeScript in the current directory.
Install necessary dependencies:
- `@faker-js/faker` for data generation.

### Synthetic Data Logic

#### [NEW] `src/lib/generator.ts`
This file will contain the logic to generate the three core tables:

1. **`dim_users`**:
   - `user_id`: UUID
   - `signup_date`: Random past date
   - `location`: Weighted choice among Lagos, Abuja, Port Harcourt, Kano, Ibadan, Enugu, etc.
   - `signup_channel`: Web, Android, iOS
   - `age_group`: 18-24, 25-34, 35-44, 45+

2. **`fact_transactions`**:
   - `transaction_id`: UUID
   - `user_id`: Mapped from `dim_users`
   - `timestamp`: Date and time of the transaction
   - `amount`: Random integer reflecting typical NGN amounts (e.g., ₦500 to ₦100,000)
   - `transaction_type`: P2P Transfer, Airtime, Utility Bill, Betting Wallet Top-up
   - `payment_method`: Bank Transfer, Cards, USSD

3. **`fact_app_events`**:
   - Correlated to `fact_transactions`. Each transaction will spawn a series of events mapping the funnel:
     - `Event 1: Transaction_Initiated`
     - `Event 2: Payment_Method_Selected`
     - `Event 3: PIN_Entered` (sometimes skipped if abandoned)
     - `Event 4: Transaction_Success` or `Transaction_Failed`
   - Failure reasons will include Nigerian context issues: `Insufficient_Funds`, `System_Timeout` (NIBSS downtime), `Invalid_PIN`, `Bank_Node_Down`, `Issuer_Inoperative`.

### User Interface & Aesthetics

#### [NEW] `src/App.css` and `src/index.css`
- A premium, dark-themed aesthetic using CSS variables, smooth gradients, and glassmorphism.
- Micro-animations for buttons and data row entries to make the dashboard feel alive as data pours in.

#### [NEW] `src/App.tsx`
- The main dashboard layout containing:
  - **Control Panel**: Start/Stop continuous generation, set generation speed.
  - **Live Metrics**: Total users, total transactions, success/failure rate.
  - **Data Tables**: Live preview of the generated rows for Users, Transactions, and Events.
  - **Export Options**: Buttons to download individual tables or the full dataset in CSV and JSON formats.

## Verification Plan

### Automated Verification
- Verify the build process (`npm run build`) works flawlessly.

### Manual Verification
- Start the development server and test the web app.
- Click "Start Generator" and observe the live data updates.
- Check if the Nigerian context (locations, payment types, failure reasons) appears correctly in the generated data.
- Download the generated data in CSV and JSON, and verify the file contents and schema.










# React + TypeScript + Vite







This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
