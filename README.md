# SYA — Mon commerce au quotidien

Application web pour aider un commerçant à vendre, suivre son stock, noter ses dépenses, gérer les dettes clients et comprendre le résultat de son mois.

## Ouvrir l’application

Ouvre simplement `index.html` dans un navigateur moderne.

Pour la présenter sur téléphone ou sur un autre ordinateur du même réseau, lance un petit serveur local depuis ce dossier :

```bash
python3 -m http.server 5173
```

Puis ouvre :

```text
http://localhost:5173
```

## Parcours inclus

- Présentation de bienvenue animée avec personnage en boubou et chapeau, voix off française intégrée en fichiers audio, musique de fond rythmée, effets sonores, sous-titres et écrans de l’application.
- Accueil avec les chiffres du jour, les dernières ventes, les dettes en retard et les produits presque finis.
- Vente de plusieurs produits avec grandes photos reconnaissables, recherche, catégories, quantité, prix négocié, monnaie à rendre, espèces, Orange Money, Moov Money et crédit client.
- Reçu de vente avec impression et envoi WhatsApp quand le numéro du client est renseigné.
- Stock avec prix d’achat, prix de vente, gain par produit, ajout simple et réassort.
- Dépenses du commerce séparées de l’argent pris pour la maison.
- Dettes clients avec appel, WhatsApp et remboursement total ou partiel.
- Bilan du mois expliqué simplement, graphique des sept derniers jours, moyens de paiement et produits les plus rentables.
- Informations de la boutique modifiables.

Les données sont enregistrées dans le navigateur grâce au stockage local. Elles restent donc disponibles après fermeture et réouverture sur le même appareil et dans le même navigateur.

## Organisation du code

```text
index.html
assets/
  css/
    tailwind.css      Styles Tailwind compilés
    app.css           Identité visuelle et composants SYA
  audio/
    01-probleme.mp3 à 08-commencer.mp3
  img/
    logo-sya.svg      Logo complet SYA
    logo-mark.svg     Symbole SYA
    products/         Photos des produits
  js/
    icons.js          Icônes SVG de l’interface et des produits
    utils.js          Formats, dates, montants et aides
    data.js           Commerce, produits, ventes, dépenses et dettes de départ
    store.js          État, calculs et actions métier
    ui.js             Navigation, fenêtres, messages et composants communs
    views/
      home.js         Accueil
      sell.js         Vente et encaissement
      stock.js        Stock
      money.js        Dépenses, dettes et historique
      month.js        Bilan du mois
    welcome.js        Présentation animée et voix off
    app.js            Navigation, formulaires et interactions
src/
  input.css           Entrée Tailwind
```

## Recompiler Tailwind

Le fichier compilé est déjà inclus. Pour le régénérer après une modification des classes :

```bash
npx @tailwindcss/cli -i src/input.css -o assets/css/tailwind.css --minify
```
