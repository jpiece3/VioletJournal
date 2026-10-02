# Violet

A private journal site for Violet Mae. Entries live in the **Violet** database in Notion; the site reads them live and shows them behind a family password at [violetmae.xyz](https://violetmae.xyz).

## Writing an entry

Add a row to the Violet database in Notion. The site uses:

- **Entry Title**: the headline.
- **Excerpt**: the short line shown in the feed. If it's empty, the feed uses the opening of the entry.
- **Tags**: shown on the entry; tapping one shows every entry with that tag.
- **Image**: the cover photo. Add more than one file and the rest appear at the bottom of the entry.
- **The page body**: the entry itself.

### Photos, videos and voice memos in the body

Anything you put in the page body shows up on the site in the same order:

- Type `/image` (or drag a photo in) anywhere in the text. A caption on the photo shows underneath it.
- Put two or more photos one after another and they show as a grid.
- `/video` and `/audio` work the same way (uploaded files or YouTube/Vimeo links).
- Bold, italics, links, headings, bulleted and numbered lists, quotes, callouts, toggles, dividers and Notion columns all carry over.

Every photo opens full screen when tapped. New entries appear on the site within about a minute.

## How it works

- `client/`: the React site (Vite + Tailwind).
- `api/`: Vercel functions. `entries` lists entries, `entry` returns one with its body, `file` hands out a fresh link to a Notion photo when an old one has expired (Notion's file links last an hour), `login` / `logout` handle the password.
- `lib/notion.ts`: reads Notion and turns its blocks into the simpler shapes in `shared/types.ts`.
- `middleware.ts` + `lib/auth.ts`: the password gate in front of everything except the login page.
- Violet's birthday (used for the age on each entry) is in `client/src/lib/dates.ts`.

## Settings (Vercel → Project → Settings → Environment Variables)

| Name | What it is |
| --- | --- |
| `NOTION_TOKEN` | Internal integration secret from notion.so/profile/integrations. The Violet database must be shared with that integration (••• → Connections). |
| `SITE_PASSWORD` | The family password. Changing it signs everyone out. |
| `SESSION_SECRET` | Any long random string; signs the login cookie. |

After changing a setting, redeploy (Deployments → ••• → Redeploy) for it to take effect.

## Running it locally

```
npm install
echo "NOTION_TOKEN=secret_..." > .env   # add SITE_PASSWORD=... to test the login
npm run dev
```

`npm run dev` runs the site, the API and the password gate together on http://localhost:5173.
