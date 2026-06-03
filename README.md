# Belmard — Demo Site

Site démo pour Belmard Bâtiment, entreprise de rénovation haut de gamme à Paris depuis 1999.

## Aperçu

- Hero cinématique : logo géant `Belmard.` qui se bloque au-dessus du H1 au scroll
- Assombrissement progressif de l'image de fond (0 → 70%) pendant le scroll
- 4 onglets de réalisations Paris (appartement Haussmann, loft, maison de ville, boutique)
- 4 cartes services avec animation hover (image en biais qui sort)
- Section "Notre maison" avec texte sticky + 3 images parallax
- Carrousel blog avec navigation
- FAQ accordéon, CTA, footer
- Carrousel mobile pour les cartes de la section about

## Structure

```
belmard/
├── index.html              # page complète FR
├── css/
│   ├── vistal.webflow.css  # base du template Webflow
│   ├── hovers.css          # animations & effets hover
│   └── belmard.css         # surcharge marque (or laiton + bleu nuit)
├── js/
│   └── scroll-effects.js   # effets scroll (hero fade, blocking)
└── img/
    ├── belmard-logo.svg    # logo géant hero
    └── belmard-mini-logo.svg  # logo navbar / footer
```

## Identité visuelle

| Élément | Couleur |
|---|---|
| Accent | Or laiton `#c9a96e` |
| Noir | Bleu nuit `#14181f` |
| Crème | `#f5f1ea` |

## Lancer localement

```bash
npx serve -p 8080
# ou
python3 -m http.server 8080
```

Puis ouvrir `http://localhost:8080/`.

## Stack

- HTML / CSS / JS vanilla
- Aucune dépendance build
- Fonts : Inter (chargé via Google Fonts)
- Webflow base template

## Crédits

Réalisé par [Komo Digital](https://komo-digital.com) pour démarchage commercial.
