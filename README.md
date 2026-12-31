# Sherwood Steel website

A plain web page with no build step: `index.html` and the pictures in `img/`. Open `index.html` in a browser to see it.

## Turning on the quote form

1. Create a Supabase project for the website, separate from the shop app.
2. Run `supabase/quote_requests.sql` in its SQL editor.
3. In `index.html`, fill in `QUOTE_API` with the project URL and its **publishable** key (`sb_publishable_...`). That key is meant to be public. Never put a secret key in this file.

While `QUOTE_API` is empty, the form shows a preview message and sends nothing.

## Emailing new requests to sales@

1. Create a Resend account and an API key.
2. Deploy `supabase/functions/quote-email` and set its secrets, `RESEND_API_KEY` and `WEBHOOK_SECRET`.
3. In Supabase, add a database webhook: on INSERT into `quote_requests`, call the function with the header `x-webhook-secret`.

Requests are always saved in the table, even if an email fails.

## Before launch

- Remove the `PREVIEW ONLY` strip and the `noindex` line in `index.html`.
- Keep or redirect the old WordPress addresses (`/products/...`, `/services/`, `/about-us/`, `/contact-us/`, `/blog/`).

The aluminum and stainless photos are from Unsplash.
