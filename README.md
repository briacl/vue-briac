# vue-briac
Portfolio personnel pour l'admission en Licence Professionnelle MMI à l'IUT de Lens.

# Framework
React 18 + TypeScript + Vite 7
Tailwind CSS 3 + HeroUI

# Hosting
Cloudflare Pages

# Installation & Lancement local

## Prérequis
- Node.js (v20+, voir .nvmrc)
- npm (v9+)

## Étapes d'installation
```bash
# Cloner le projet
git clone https://github.com/briacl/vue-briac.git
cd vue-briac

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev   # (ou npm run serve)
```

Le serveur démarre généralement sur `http://localhost:5173`

## Autres commandes
```bash
# Build de production
npm run build

# Prévisualiser la build
npm run preview
```

# Licensing
Provided «as is» under GPL v3 license.  
All visual material are ©Briac Le Meillat and cannot be shared without my permission.

# Sauvegarde de l'ancienne page d'accueil
Le dossier `backup-accueil-original/` contient la page d'accueil d'origine (Vue 3), autonome :

```bash
cd backup-accueil-original
npm install
npm run serve   # http://localhost:5174
```

