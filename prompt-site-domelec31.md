Utilise le skill **taste-skill** (design-taste-frontend) pour créer le site web de mon entreprise, DomElec31.

## L'entreprise
- Nom : **DomElec31**
- Métier : électricien et installateur domotique, artisan local
- Zone : Muret (31600) et alentours, Haute-Garonne
- Téléphone : **06 89 51 98 74**
- E-mail : **stephane.tauvel@sfr.fr**
- Clients : particuliers (maisons, appartements, rénovation et construction neuve) et petits locaux professionnels [à ajuster]

## Ce qui passe avant les règles du skill
- C'est le vrai site de mon entreprise, pas une démo. Affiche mon vrai numéro et mon vrai e-mail partout où il le faut (en-tête, bouton d'appel, section contact, pied de page) en liens cliquables (`tel:+33689519874` et `mailto:stephane.tauvel@sfr.fr`). Ne suis pas la règle 9 du skill pour ces coordonnées ni pour « Muret 31600 » : enregistre une dérogation dans `.taste-skill/waivers.json` avec la raison « coordonnées réelles du client ».
- N'invente rien : pas d'avis clients, de chiffres (années d'expérience, nombre de chantiers), de certifications (Qualifelec, RGE, IRVE…), de marques partenaires ni de prix. Là où il en faudrait, laisse un commentaire `<!-- À COMPLÉTER : … -->` dans le code et liste-les dans ton rapport.
- Photos : je n'ai pas encore de photos de mes chantiers. Mets des photos libres de droits en attendant (le skill sait les trouver), liste-les dans le rapport, et donne-moi la liste des photos à prendre pour les remplacer.

## Deux univers, deux directions artistiques bien distinctes
Le site a deux univers : **l'électricité générale** et **la domotique**. Ils partagent le logo DomElec31, la navigation, le pied de page, la grille et la forme des boutons. À part ça, chaque univers a sa propre page avec sa palette, ses polices et son style de photos, pour qu'on sache tout de suite où on est.

### Électricité générale : « le métier, solide et net »
- Ambiance : chantier propre, travail d'artisan, fiabilité, sécurité.
- Couleurs : chaudes et franches, par exemple noir graphite, béton clair et un accent jaune ou ambre de signalisation (laisse le skill tirer une palette dans cet esprit).
- Polices : titres condensés, robustes, presque industriels.
- Photos : tableaux électriques bien câblés, mains au travail, outillage, gaines, prises et interrupteurs posés, rénovation.
- Services [à ajuster] : installation neuve, rénovation électrique, mise aux normes NF C 15-100, remplacement de tableau électrique, dépannage, éclairage intérieur et extérieur, prises et circuits spécialisés, VMC, interphone et visiophone. Borne de recharge pour voiture électrique : seulement si je te confirme la qualification IRVE.
- Action principale : « Demander un devis ». Action secondaire : « Appeler pour un dépannage ».

### Domotique : « la maison qui s'occupe de vous »
- Ambiance : calme, épurée, confortable, moderne sans faire gadget.
- Couleurs : neutres et froides, par exemple blanc cassé, gris pierre, bleu nuit et un accent de lumière douce (pas de violet, le skill l'interdit).
- Polices : modernes, fines, aérées.
- Photos : intérieurs contemporains, éclairage d'ambiance, volets, interrupteurs connectés, téléphone ou tablette qui pilote la maison.
- Un seul schéma simple et fixe : la centrale domotique au milieu, reliée à l'éclairage, aux volets, au chauffage, à l'alarme et au portail.
- Services [à ajuster] : éclairage connecté et scénarios, volets roulants et stores motorisés, chauffage piloté pour faire des économies d'énergie, alarme et caméras, portail et porte de garage, pilotage à distance depuis le téléphone, installation en neuf ou en rénovation. Marques et systèmes que j'installe : [À COMPLÉTER].
- Action principale : « Parler de mon projet domotique ».

## Pages
1. **Accueil** (`index.html`) : qui je suis, où j'interviens, puis les deux univers côte à côte comme deux portes (Électricité / Domotique), chacune déjà dans sa propre direction artistique. Ensuite pourquoi me faire confiance (sans chiffres inventés), la zone d'intervention et le contact.
2. **Électricité générale** (`electricite.html`) : direction artistique « électricité ».
3. **Domotique** (`domotique.html`) : direction artistique « domotique ».
4. **Contact et devis** (`contact.html`) : téléphone et e-mail bien visibles, plus un formulaire de demande de devis (nom, téléphone, e-mail, commune, type de travaux : électricité / domotique / dépannage, message, case de consentement RGPD).
5. **Mentions légales** (`mentions-legales.html`) : page obligatoire avec des emplacements [À COMPLÉTER] pour la raison sociale, le SIRET, l'adresse du siège et l'hébergeur, plus un court texte RGPD sur ce que devient le formulaire.

## Zone d'intervention
Muret et les communes autour [liste à ajuster] : Seysses, Saubens, Roques, Eaunes, Labarthe-sur-Lèze, Pins-Justaret, Saint-Lys, Fonsorbes, Lherm, Le Fauga, Portet-sur-Garonne, Villeneuve-Tolosane, Frouzins, Lavernose-Lacasse. Affiche-les simplement (une liste, ou la carte fixe du skill).

## Référencement local
- Titres et descriptions de pages avec « électricien Muret » et « domotique Muret ».
- Données structurées schema.org (`Electrician` / `LocalBusiness`) avec le nom, le téléphone, l'e-mail et la zone desservie.

## Technique
- Site statique en HTML, CSS et JS, sans framework, dans ce dossier (`C:\Users\natha\Documents\DomElec31`), facile à héberger (Netlify, OVH…).
- Le formulaire doit vraiment fonctionner sur un hébergement statique : prévois Netlify Forms (envoi vers stephane.tauvel@sfr.fr) et dis-moi ce qu'il faudra régler au moment de la mise en ligne.
- Pense d'abord au mobile : beaucoup de clients appellent depuis leur téléphone, donc mets une barre fixe en bas de l'écran sur mobile avec « Appeler » et « Devis ».
- Ton : vouvoiement, phrases simples et concrètes, pas de jargon marketing. Le texte doit sonner comme un artisan sérieux qui explique son travail.
- Langue : français.

## Déroulé
1. Avant de coder, montre-moi le plan : les pages, les sections, les palettes et polices tirées pour chaque univers, avec pourquoi elles collent. Attends mon feu vert.
2. Construis le site, puis vérifie-le avec les scripts du skill (le contrôle final « gate ») sur ordinateur et sur mobile.
3. Termine par un rapport : ce qui reste à compléter, les photos à remplacer, les coordonnées et les infos à confirmer.
