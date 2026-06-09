# 🍽️ ForkDigital CRM

CRM complet pour agence digitale spécialisée restauration.

## Fonctionnalités
- 🏠 Dashboard — MRR, tâches urgentes, pipeline
- 👥 Clients — Fiches complètes, packs, contrats
- 🔥 Pipeline — Kanban prospects
- 📋 Missions — Tâches par client et plateforme
- 💰 Facturation — Suivi des paiements
- 📅 Calendrier éditorial — Posts Instagram/Facebook/GMB

---

## 🚀 Déploiement GitHub Pages — Guide pas à pas

### Prérequis
- Compte GitHub (gratuit sur github.com)
- Node.js installé (télécharger sur nodejs.org)

---

### ÉTAPE 1 — Créer le repo GitHub

1. Va sur **github.com** → clique **"New repository"**
2. Nom : `forkdigital-crm`
3. Visibilité : **Public** (obligatoire pour GitHub Pages gratuit)
4. ✅ Clique **"Create repository"**

---

### ÉTAPE 2 — Mettre ton nom d'utilisateur dans package.json

Ouvre `package.json` et remplace la ligne `"homepage"` :

```json
"homepage": "https://TON-USERNAME.github.io/forkdigital-crm"
```

Remplace `TON-USERNAME` par ton vrai nom d'utilisateur GitHub.

---

### ÉTAPE 3 — Installer les dépendances

Ouvre un terminal dans le dossier du projet :

```bash
npm install
```

---

### ÉTAPE 4 — Tester en local (optionnel)

```bash
npm start
```

Ouvre http://localhost:3000 pour vérifier que tout fonctionne.

---

### ÉTAPE 5 — Initialiser Git et pousser le code

```bash
git init
git add .
git commit -m "Initial commit — ForkDigital CRM"
git branch -M main
git remote add origin https://github.com/TON-USERNAME/forkdigital-crm.git
git push -u origin main
```

---

### ÉTAPE 6 — Déployer sur GitHub Pages

```bash
npm run deploy
```

Cette commande :
1. Build le projet React
2. Pousse automatiquement sur la branche `gh-pages`
3. GitHub Pages détecte la branche et publie le site

---

### ÉTAPE 7 — Activer GitHub Pages

1. Va sur ton repo GitHub → **Settings**
2. Section **"Pages"** dans le menu gauche
3. Source : **"Deploy from a branch"**
4. Branch : **`gh-pages`** → dossier **`/ (root)`**
5. Clique **Save**

---

### ✅ Ton CRM est en ligne !

URL : `https://TON-USERNAME.github.io/forkdigital-crm`

Attends 2–3 minutes après le premier déploiement.

---

## Mise à jour future

Pour mettre à jour le CRM après des modifications :

```bash
git add .
git commit -m "Mise à jour"
git push
npm run deploy
```

---

## Développement local

```bash
npm start    # Lance en local sur http://localhost:3000
npm run build  # Build de production
npm run deploy # Déploie sur GitHub Pages
```
