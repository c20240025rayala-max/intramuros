# INTRAMUROS — The Walled City of Manila

A premium, responsive cultural heritage and tourism guide focused on Intramuros, Manila, Philippines.

## Overview

INTRAMUROS presents the district's Spanish colonial history, architectural landmarks, cultural traditions, and practical visitor information through an editorial-style four-page Astro website.

The project is designed for academic practical examination and cultural education. It is not a corporate, portfolio, or commercial website.

## Objectives

- Explain Intramuros as a historic Walled City and its role in Philippine history.
- Present important landmarks and heritage places through reusable components.
- Distinguish established religious observances from occasional heritage programs.
- Provide respectful, practical visitor guidance.
- Demonstrate responsive frontend development with Astro, Tailwind CSS v4, JavaScript, and GSAP.

## Technologies

- Astro 7 with file-based routing
- Tailwind CSS v4 with `@theme` design tokens
- JavaScript
- GSAP and ScrollTrigger
- HTML5 and CSS3
- Node.js 22.23.4 or later

## Main Features

- Four independent routes: `/`, `/landmarks`, `/festivals`, and `/visit`
- Reusable Astro layout, header, footer, page header, section, card, and form components
- Structured landmark and festival data rendered with `.map()`
- Persistent dark mode using the `.dark` class and `localStorage`
- Cinematic GSAP hero, page-header, scroll, timeline, card, visitor, navigation, and footer interactions
- Responsive desktop, tablet, and mobile animation behavior with reduced-motion support
- Standard Astro navigation fade transitions with cleanup for duplicate animation initialization
- GSAP page introductions, section reveals, card stagger, image hover motion, and scroll progress
- Responsive navigation and layouts for desktop, laptop, tablet, and mobile
- Semantic markup, keyboard focus states, descriptive image alt text, and reduced-motion support
- Accessible visitor inquiry form with browser validation feedback
- SEO metadata, Open Graph tags, and canonical URLs
- Local responsive WebP image generation through Astro's image pipeline
- Self-hosted variable fonts with `font-display: swap`
- Batched ScrollTrigger reveals and desktop-only image hover listeners

## Project Structure

```text
src/
├── assets/
│   └── Local historical image sources
├── components/
│   ├── Header.astro
│   ├── Footer.astro
│   ├── PageHeader.astro
│   ├── Section.astro
│   ├── LandmarkCard.astro
│   ├── FestivalCard.astro
│   └── ContactForm.astro
├── layouts/
│   └── BaseLayout.astro
├── data/
│   ├── landmarks.js
│   └── festivals.js
├── pages/
│   ├── index.astro
│   ├── landmarks.astro
│   ├── festivals.astro
│   └── visit.astro
├── scripts/
│   └── animations.js
└── styles/
    └── global.css
```

## Installation

```sh
npm install
```

Use Node.js v22.23.4 or later.

## Local Development

```sh
npm run dev
```

Astro serves the project locally at `http://localhost:4321`.

## Production Build

```sh
npm run build
npm run preview
```

The production output is written to `dist/`. Because the project uses the Vercel
server adapter, `npm run preview` starts Astro's server-capable development
preview locally. Use `vercel dev` for a Vercel-runtime preview.

## Deployment

The project uses the Astro Vercel adapter for server-side contact form delivery. The four content pages are prerendered as static HTML, while `/api/contact` runs on Vercel.

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Use the detected Astro build settings.
4. Deploy and verify `/`, `/landmarks`, `/festivals`, and `/visit`.

## Resend Email Setup

1. Create a Resend account and generate an API key.
2. Verify the sender domain or sender address in Resend.
3. Copy `.env.example` to `.env` for local development and replace the placeholder values:
   - `RESEND_API_KEY`: your Resend API key
   - `CONTACT_EMAIL`: the recipient address. While using `onboarding@resend.dev`, this must be the email address associated with your Resend account.
   - `FROM_EMAIL`: a verified sender address. For Resend's account-level test sender, use `onboarding@resend.dev`; this sender can only deliver to the email address associated with your Resend account.
4. In Vercel, add the same three variables under Project Settings → Environment Variables.
5. Redeploy the project after adding the variables.
6. Verify `/visit` submissions with a real recipient address. The form does not show success unless Resend accepts the email request.

## Repository and Deployment Placeholders

- GitHub repository URL: `https://github.com/USERNAME/REPOSITORY`
- Vercel deployment URL: `https://intramuros.vercel.app`

Replace these placeholders with the actual public repository and deployed URL before final submission.

## Content and Form Notes

- Event schedules are intentionally general and may vary. Visitors should verify schedules with official organizers.
- Official tourism office address, phone, and opening hours are not fabricated. The visitor page clearly marks these details as unavailable and recommends official verification.
- The inquiry form performs frontend validation only. It does not send or store inquiries because no backend service is configured.
- Historical photographs are loaded from Wikimedia Commons and include descriptive alt text.
- Historical photographs are sourced from Wikimedia Commons, stored locally, and generated as responsive WebP variants by Astro.
