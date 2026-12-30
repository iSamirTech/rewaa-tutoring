# Rewaa Tutoring

A web app for a small home tutoring service. It replaces a paper timetable and WhatsApp messages.

Live app: https://rewaa-tutoring.vercel.app

## Features

- Weekly timetable: book, move, postpone and delete lessons
- Lesson records: attendance, topic, homework and notes
- Students, subjects and prices
- Monthly payments for each family
- Three roles: admin, teacher and parent
- Arabic and English, light and dark mode

## Built with

React, Vite, Tailwind CSS, React Router, i18next, Supabase and Radix UI

## Run it on your computer

1. Install the libraries:

   ```
   npm install
   ```

2. Create a file named `.env` with your own Supabase values:

   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```

3. Start the app:

   ```
   npm run dev
   ```

## Tests

```
npm test
```

The database rules are in `supabase/policies.sql`.