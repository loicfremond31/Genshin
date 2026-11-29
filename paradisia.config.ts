/**
 * Configuration globale du Paradisia Framework.
 * Mettre à jour `artisanLevel` quand votre niveau d'artisan augmente, puis `npm run build:all` :
 * les fonctions débloquées (textes, HUD, sauvegarde…) sont activées automatiquement.
 */
export const PARADISIA = {
  artisanLevel: 2,
  /** langue des textes intégrés aux niveaux (les deux sont fournies dans la documentation de publication) */
  lang: 'fr' as 'fr' | 'en'
}
