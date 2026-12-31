const tailwindcss = require('tailwindcss')
const autoprefixer = require('autoprefixer')

// Version simplifiée de la config d'origine (purgecss retiré : inutile pour une sauvegarde)
module.exports = {
  plugins: [tailwindcss, autoprefixer],
}
