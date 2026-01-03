# Call System Web1

A modern call management system built with Next.js, designed to handle call operations efficiently with a responsive and intuitive user interface.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Contributing](#contributing)
- [License](#license)

## 📖 Overview

Call System Web1 is a frontend application that provides a comprehensive interface for managing call operations. Built with Next.js 14+ and modern React patterns, it offers a seamless experience for users to handle call-related functionalities.

## ✨ Features

- 📞 Real-time call management
- 👥 User authentication and authorization
- 📊 Call analytics and reporting
- 📱 Responsive design for mobile and desktop
- 🎨 Modern UI with optimized user experience
- ⚡ Fast performance with Next.js optimization

## 🛠 Tech Stack

- **Framework**: Next.js 14+
- **Language**: TypeScript
- **Styling**: CSS Modules / Tailwind CSS
- **Font**: Geist font family
- **Package Manager**: npm/yarn/pnpm/bun

## 📦 Installation

### Prerequisites

- Node.js 18.0 or later
- npm, yarn, pnpm, or bun package manager

### Steps

1. Clone the repository:
```bash
git clone <repository-url>
cd call-system-web1
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Set up environment variables:
```bash
cp .env.example .env
```
Edit `.env` with your configuration values.

## 🚀 Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## 📁 Project Structure

```
call-system-web1/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Dashboard pages
│   ├── calls/             # Call management pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                  # Utility functions and configurations
│   ├── utils.ts          # Helper functions
│   ├── api.ts            # API configurations
│   └── constants.ts      # App constants
├── hooks/                # Custom React hooks
├── types/                # TypeScript type definitions
├── styles/               # Additional stylesheets
├── public/               # Static assets
│   ├── images/
│   └── icons/
├── .env.example          # Environment variables template
├── next.config.js        # Next.js configuration
├── package.json          # Dependencies and scripts
└── README.md             # Project documentation
```

## 📜 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run Jest + RTL tests (jsdom)

## 🔐 Auth & Routing Notes

- Route groups by audience:
  - `app/(auth)/login`, `app/(auth)/signup`
  - `app/(operator)/...` (dashboard + calls)
  - `app/(guest)/guest/...`
  - `app/(public)/landing`
- `components/auth/OperatorLoginForm` encapsulates operator sign-in + token storage.
- Axios refresh now targets `/auth/refresh` with `{ refresh_token }`; see `src/libs/axios.ts`.
- Auth API DTO alignment (`src/api/auth.ts`):
  - Guest register: `{ name, email?, password?, language? }`
  - Refresh: `{ refresh_token }`

## ✅ Testing

- Frontend Jest setup lives in `jest.config.js` + `jest.setup.ts`.
- Example UI test: `src/components/auth/__tests__/operator-login-form.spec.tsx`.
- Run tests: `npm test -- --runInBand`.

## Migration Checklist (frontend)

- Update any hard-coded `/auth/refresh-token` to `/auth/refresh`.
- Use `name`/`language` when registering guests.
- Rely on `OperatorLoginForm` for operator auth to keep token handling consistent.
- Place role-specific pages under `(operator)` / `(guest)` route groups for clarity.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📚 Learn More

To learn more about the technologies used in this project:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial
- [TypeScript Documentation](https://www.typescriptlang.org/docs) - learn about TypeScript

## 🚀 Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
