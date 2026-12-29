# 3welle.com - Berlin Coffee Shop Aggregator

## Overview
3welle.com is a fullstack hobby application designed to help Berlin residents and visitors discover the best specialty coffee shops in the city. Users can explore a map of coffee shops, read reviews, and find essential information about each location.

## Technologies Used

### Frontend
- **Vite**
- **React**
- **TypeScript**
- **Zustand**
- **Apollo Client**
- **React Router**
- **SCSS**

### Backend
- **Node.js, Express.js**
- **Apollo Server**
- **GraphQL**
- **Mongoose**
- **OAuth, JSON Web Token (JWT)**
- **Strapi**


## Features
- **Map Integration**: View coffee shops on an interactive map.
- **Interactive page**: Detailed page with reviews and ratings for each coffee shop.
- **User Reviews**: Read and submit reviews for each coffee shop.
- **Rating System**: Rate your favorite coffee shops.
- **Authentication**: OAuth and E-mail authentication.
- **Responsive Design**: Optimized for both desktop and mobile devices.
- **Strapi**: headless CMS powering the journal, used to manage articles, images, and SEO content.

## Architecture
The application on frontend follows the "Feature-Sliced Design" methodology. For more information on Feature-Sliced Design, visit [feature-sliced.design](https://feature-sliced.design/).

The backend is built with Express and Mongoose for MongoDB integration.


### HTML for search engines
On Vercel every address that isn't a file is answered by the function `api/page.ts`: it takes the `index.html` of the same build and adds the page's own tags and content, or answers 404 ([ADR 0003](docs/adr/0003-crawler-html-from-a-vercel-function.md)). The exceptions are the main page and the app pages (sign-in, password reset and so on). Their addresses can carry tokens, so `vercel.json` lists them and serves the static `index.html`, as it does for any address with `?token=`: add a new one there and to `PLAIN_PAGES` in `api/_lib/pages.ts`. A new public page goes to `PAGES` in the same file, or it will answer 404. `/sitemap.xml` is a function too, `api/sitemap.ts`: it lists the open Places, the Neighborhoods and published Collections with 8 or more of them, the Articles and the main simple pages, so there is no file to update; a new simple page worth finding goes to `SIMPLE_PAGES` there. `npm run dev` and `npm run preview` don't run the functions. To see the built site through them, with the backend running locally:

```bash
npm run build                 # with VITE_ENV=development in .env, so that React asks the local API too
npm run preview:functions     # http://localhost:4173, the API is VITE_API_URL from .env
curl -i http://localhost:4173/place/<id>
curl -i http://localhost:4173/neighborhood/mitte
curl -i http://localhost:4173/sitemap.xml
```

`HTML_API_URL=https://api.3welle.com/coffee npm run preview:functions` points the functions at another API. The Journal always comes from the public Strapi. The CDN cache and the other rules of `vercel.json` exist only on Vercel.

Files in `api/` and what they import from `src/` are built without Vite: use relative imports with a `.js` extension, not the path aliases. A file in `api/` becomes a function unless its name or folder starts with `_`.

### Collections
`src/shared/constants/collections.ts` lists the Ortsteile, the themes, the published Collections (`/cafes/<ortsteil>/<theme>`) and the popular ones. To publish one, add it there and its intro of 60–100 words to `collectionIntros.ts` next to it; a test checks that the two match. Any other address under `/cafes/` answers 404. A published Collection with fewer than 8 Places keeps its page, but gets `noindex` and leaves the links and the sitemap until it has 8 again. The popular ones, up to six, are the row on the main page, in the order of the list; one that isn't published or has left the links is skipped. The footer lists every Collection that may be linked to.

The function also puts the Collection's Places into the page as JSON (`<script id="collection-data">`), and React starts from them, then refreshes them from the API. They know nothing of the visitor, so Favorites come only from the refresh. `GET_COLLECTION` and the query in `api/_lib/collectionApi.ts` ask for the same fields, except `isFavorite`; a test compares the two.

The intros name Places, and Places close. Run this before publishing a batch of Collections and after a places import:

```bash
npm run check:intros
```

It compares every intro in the working copy, published or not, with the production API, and says of each named Place whether it is fine, closed, missing or not in this Collection. It also reports a published Collection with fewer than 8 Places and named Articles that no longer exist. It only reads. The exit code is 0 when all is well, 1 when something is wrong, and 2 when the API or Strapi gave no full answer in three tries: then nothing is known, so run it again. `HTML_API_URL=http://localhost:3000/coffee npm run check:intros` asks the local API instead.

### Backend:
[![berlin-coffee-backend](https://github-readme-stats.vercel.app/api/pin/?username=mikhailyatsenko&repo=berlin-coffee-backend&theme=transparent&show_icons=true)](https://github.com/mikhailyatsenko/berlin-coffee-backend)

 ## How It Works
<img src="https://raw.githubusercontent.com/mikhailyatsenko/mikhailyatsenko/main/img/coffeemap-gif.gif" alt="bvg-gif" width="600"/>
