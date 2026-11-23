# Backup — page d'accueil d'origine (vue-briac)

Copie autonome de la page d'accueil du portfolio tel qu'il était (Vue 3 + Vite 4 + Tailwind 3), conservée comme souvenir.
Ce dossier est indépendant du reste du projet : son propre `package.json`, ses propres dépendances.

## Voir la page

```bash
cd backup-accueil-original
npm install
npm run serve      # http://localhost:5174
```

## Différences avec l'original
- Pas de routeur : `IndexPage.vue` est montée directement (l'original n'avait qu'une route `/`).
- Les `require('@/assets/img/...')` des clics lightbox (non supportés par Vite) sont remplacés par `imgUrl(...)`.
- `purgecss` retiré de la config PostCSS.
- Le reste (contenu, composants, styles, images) est copié tel quel.
