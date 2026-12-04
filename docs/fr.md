# Lucid

Lucid Air et Gravity : batterie, autonomie, charge et verrouillage de vos véhicules Lucid, via le cloud Lucid.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Lucid** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l’onglet **Configuration** et saisissez l’email et le mot de passe de votre compte de l’application mobile Lucid, ainsi que la région du compte. Cliquez sur **Tester la connexion**, puis enregistrez. L’intervalle de rafraîchissement (60 s minimum) règle la fréquence de lecture des véhicules ; chaque lecture peut réveiller le véhicule, restez raisonnable. Vos identifiants ne sont envoyés qu’au cloud Lucid.

## Utilisation

Ouvrez l’onglet **Découverte** : chaque véhicule du compte apparaît comme un appareil. Ajoutez-le pour obtenir son niveau de batterie, son autonomie estimée, son état de charge, le branchement, le kilométrage et le verrouillage des portes (vous pouvez verrouiller et déverrouiller depuis Gladys).

## Scènes et tableaux de bord

- **Déclencheurs** : _Charge démarrée_ et _Charge arrêtée_, filtrables par véhicule ; la scène reçoit le véhicule et son niveau de batterie.
- **Actions** : _Rafraîchir un véhicule_ (renvoie le niveau de batterie et l’état de charge) et _Verrouiller un véhicule_.
- **Widget** : _État du véhicule_ affiche batterie, autonomie, charge et portes d’un véhicule, avec un bouton de rafraîchissement.

## Limites

Lucid ne publie aucune API : l’intégration a besoin du protocole gRPC de l’application mobile, obtenu par rétro-ingénierie. Cette couche réseau (`src/lucid-api.js`) n’est **pas encore implémentée** : d’ici là, le test de connexion échoue et aucun véhicule n’est trouvé. Tout le reste (appareils, scènes, widget) est prêt et testé.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-lucid/issues).
