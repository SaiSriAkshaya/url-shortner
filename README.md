# URL Shortener

A URL shortener with click analytics, built with Node.js, Express and MongoDB.

## Features
- Create a short link for any valid URL
- Redirect from the short link to the original URL
- Click counting and stats for every link

## Run locally
1. Install Node.js and start MongoDB (default: `mongodb://127.0.0.1:27017`)
2. Install dependencies and start the server:
   ```bash
   npm install
   npm start
   ```

## API
| Method | Endpoint        | Description                          |
|--------|-----------------|--------------------------------------|
| POST   | `/shorten`      | Body: `{"url": "https://..."}`, returns a short link |
| GET    | `/:code`        | Redirects to the original URL, counts a click |
| GET    | `/stats/:code`  | Returns original URL, clicks, created date |

## Test it
```bash
curl -X POST http://localhost:3000/shorten -H "Content-Type: application/json" -d "{\"url\":\"https://www.amazon.jobs\"}"
```

## Roadmap
- [ ] Simple web page (frontend)
- [ ] Caching for popular links
- [ ] Rate limiting
- [ ] Link expiry
- [ ] Unit tests
