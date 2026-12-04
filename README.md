# Keyboard Remapper

Configurateur visuel, 100 % côté navigateur, pour recréer ses raccourcis clavier sur n'importe quel clavier
et générer des fichiers prêts à l'emploi pour [Kanata](https://github.com/jtroo/kanata) (`.kbd`, Windows,
macOS et Linux) et [AutoHotkey v2](https://www.autohotkey.com/) (`.ahk`, Windows). L'app indique quel
programme installer pour le système choisi, avec un lien de téléchargement direct.

**➡ Utiliser l'app : <https://qua-9-9-1.github.io/win-media-hotkeys-remapper/>**

Exemple : retrouver les touches `Fn + F10/F11/F12` (Précédent / Lecture-Pause / Suivant) d'un Dell KB216
sur un Logitech K120 qui n'a pas de touche Fn, en utilisant `Verr. Maj` comme touche Fn virtuelle.

## Comment ça marche

1. **Choisissez votre clavier** dans la liste (une trentaine de modèles Logitech, Dell, Corsair, Razer,
   Keychron, Apple…, plus des gabarits génériques 100 %, TKL, 75 %) ou détectez-le en USB (Chrome/Edge).
   Ses raccourcis d'usine s'affichent en ambre.
2. **Assignez des actions** : cliquez une touche puis une action (multimédia, onglets, verrouillage,
   calculatrice…), ou glissez-déposez. Une touche peu utilisée, comme `Verr. Maj`, peut servir de touche Fn
   virtuelle pour créer une deuxième couche. Vous pouvez aussi importer les raccourcis d'un autre clavier.
3. **Téléchargez le fichier** pour votre système et installez le programme indiqué juste en dessous
   (Kanata ou AutoHotkey), avec le guide pas à pas.

La configuration est enregistrée dans le navigateur et peut être exportée en `.json` pour la sauvegarder ou
la reprendre sur un autre ordinateur. Rien n'est envoyé sur un serveur.

**Votre clavier manque ou un raccourci est faux ?**
[Proposez-le](https://github.com/Qua-9-9-1/win-media-hotkeys-remapper/issues/new?template=new-keyboard.yml)
ou [signalez l'erreur](https://github.com/Qua-9-9-1/win-media-hotkeys-remapper/issues/new?template=profile-error.yml)
— les liens sont aussi dans l'app, pré-remplis avec votre clavier.

## Développement

Node.js 22.12 ou plus récent est requis (voir `.nvmrc`) : en dessous, `npm ci` n'installe pas le binaire
natif de Vite et les tests ne démarrent pas.

```bash
npm install
npm run dev      # serveur de dev
npm test         # tests (générateurs, profils, configuration)
npm run build    # build statique dans dist/
```

Le déploiement sur GitHub Pages est automatique à chaque push sur `main`
(`.github/workflows/deploy.yml`). Activez *Settings → Pages → Source : GitHub Actions* sur le dépôt.
Avant le build, la CI génère des fichiers couvrant toutes les actions et toutes les touches de chaque
clavier (`scripts/kanata-samples.test.ts`) et les fait valider par la dernière version de Kanata
(`kanata --check`).

## Architecture

```
src/
├── types/                  Modèle de données (clavier, actions, configuration)
├── data/
│   ├── keyboards/<marque>/*.json  Profils matériels (1 fichier = 1 clavier, chargés automatiquement)
│   └── actions.ts          Bibliothèque d'actions + sorties Kanata / AHK
├── core/
│   ├── keycodes.ts         Touche physique → nom Kanata / scan code AHK
│   ├── layouts.ts          Légendes AZERTY / QWERTY
│   ├── geometry.ts         Génération de la géométrie (gabarit plein format ISO/ANSI)
│   ├── detection.ts        Détection OS, disposition, WebHID
│   ├── platforms.ts        Systèmes cibles + programme à installer et liens de téléchargement
│   ├── migration.ts        Import des raccourcis natifs d'un autre clavier
│   └── generators/         Générateurs .kbd et .ahk (fonctions pures, testées)
├── state/                  Reducer de configuration + persistance localStorage
└── components/             UI React
```

Les touches sont identifiées par leur **position physique** (vocabulaire `KeyboardEvent.code`), ce qui rend
les fichiers générés indépendants de la disposition (AZERTY, QWERTY…).

## Ajouter un clavier

Créez `src/data/keyboards/<marque>/<id>.json`, où `<marque>` est le nom du fabricant en minuscules sans
espace (`generic` pour les gabarits génériques) et `<id>` l'identifiant du profil (vérifié par les tests) :

```json
{
  "id": "mon-clavier",
  "name": "Mon clavier",
  "vendor": "Marque",
  "layout": "fr-azerty",
  "geometry": { "template": "fullsize", "standard": "ISO", "rightOfAltGr": "Fn" },
  "hasFnKey": true,
  "hid": [{ "vendorId": "0x1234", "productId": "0x5678" }],
  "nativeShortcuts": [
    { "layer": "fn", "key": "F10", "action": "media.prev" },
    { "layer": "base", "key": "AudioVolumeMute", "action": "media.mute" }
  ],
  "sources": [{ "label": "Manuel officiel", "url": "https://..." }],
  "confidence": "high",
  "notes": "Précisions affichées sous les raccourcis natifs."
}
```

- **Gabarits** : `fullsize` (100 %), `tkl` (sans pavé numérique), `75` (compact), `65` (sans rangée F,
  flèches et colonne de navigation), `60` (bloc alphanumérique seul). Options :
  `leftMods` / `rightMods` (modificateurs autour de la barre d'espace), `omit` (touches absentes),
  `extraKeys` (touches dédiées placées à la main), `offsetX` / `offsetY` (place pour une rangée ou colonne en plus).
  Pour une géométrie exotique, `"template": "custom"` avec une liste `keys` (`id`, `x`, `y`, `w`, `h` en unités).
- **Raccourcis natifs** : `layer: "fn"` pour une combinaison Fn + touche, `layer: "base"` pour une touche
  dédiée ou une rangée F qui envoie le multimédia par défaut.
- **Sources obligatoires** dès qu'un profil a des raccourcis natifs (vérifié par les tests) : manuel ou fiche
  technique du fabricant en priorité. `confidence` vaut `high` (documentation officielle), `medium` (fonctions
  officielles, positions estimées) ou `low` (sources tierces).
- Les touches propriétaires sans code standard (Easy-Switch, macro G1-G6…) sont affichées mais jamais remappables.

## Licence

[MIT](LICENSE).
