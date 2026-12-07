# ![Angular Example App](project-logo.png)

> ### Angular 21 codebase containing real world examples (CRUD, auth, advanced patterns, etc) that adheres to the [RealWorld](https://github.com/gothinkster/realworld) spec and API.

This codebase was created to demonstrate a fully fledged frontend application built with **Angular 21** including CRUD operations, authentication, routing, pagination, and more. It is a rewrite of the original AngularJS 1.5 (Gulp + Browserify) version of Conduit with the same features, routes and markup.

For more information on how this works with other frontends/backends, head over to the [RealWorld](https://github.com/gothinkster/realworld) repo.

## Getting started

Requires Node `^20.19`, `^22.12` or `>=24`.

```bash
npm install          # if npm 10 crashes with "edgesOut", use: npx -y npm@11 install
npm start            # dev server on http://localhost:4200
npm run build        # production build in dist/conduit/browser
npm test             # unit tests (Vitest)
```

The API URL lives in `src/environments/environment.ts` (default `https://api.realworld.show/api`).
`ng serve --configuration local` uses `src/environments/environment.local.ts` (`http://localhost:8080`, e.g. a local [Spring Boot RealWorld backend](https://github.com/gothinkster/spring-boot-realworld-example-app)).

The app uses path URLs (`/article/my-slug`, `/@username`). Links from the AngularJS version (`/#/article/my-slug`) are rewritten on load. Hosts must serve `index.html` for unknown paths (SPA fallback).

## Structure

```
src/app/
  core/      models, API services (articles, comments, profile, tags, user), JWT storage,
             HTTP interceptor, route guards and resolvers, page-title strategy
  shared/    article list / preview / meta, pagination, favorite & follow buttons,
             list-errors, markdown pipe, avatar fallback directive
  layout/    header, footer
  pages/     home, article, auth (sign in / sign up), editor, profile, settings
```

Everything is standalone components with signals, the built-in control flow (`@if`, `@for`) and lazy-loaded routes.

## Functionality overview

**General functionality:**

- Authenticate users via JWT (login/signup pages + logout button on settings page)
- CRU* users (sign up & settings page - no deleting required)
- CRUD Articles
- CR*D Comments on articles (no updating required)
- GET and display paginated lists of articles
- Favorite articles
- Follow other users

**The general page breakdown looks like this:**

- Home page (URL: `/`)
  - List of tags
  - List of articles pulled from either Feed, Global, or by Tag
  - Pagination for list of articles
- Sign in/Sign up pages (URL: `/login`, `/register`)
  - Uses JWT (store the token in localStorage)
- Settings page (URL: `/settings`)
- Editor page to create/edit articles (URL: `/editor`, `/editor/article-slug-here`)
- Article page (URL: `/article/article-slug-here`)
  - Delete article button (only shown to article's author)
  - Render markdown from server client side
  - Comments section at bottom of page
  - Delete comment button (only shown to comment's author)
- Profile page (URL: `/@username`, `/@username/favorites`)
  - Show basic user info
  - List of articles populated from author's created articles or author's favorited articles

<br />

[![Brought to you by Thinkster](https://raw.githubusercontent.com/gothinkster/realworld/master/media/end.png)](https://thinkster.io)
