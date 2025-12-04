# 🛒 API Marketplace

API REST pour un marketplace avec authentification JWT et gestion avancée des produits.

## 📋 Fonctionnalités

### Catalogue Produit
- ✅ **Pagination** - Contrôle du nombre d'éléments par page
- ✅ **Tri** - Par prix, nom, date de création (ASC/DESC avec préfixe `-`)
- ✅ **Filtrage** - Par catégorie, fourchette de prix, stock
- ✅ **Projection** - Sélection des champs à retourner
- ✅ **Inclusion** - Chargement conditionnel des relations

### Authentification
- ✅ **Login** - Authentification par email/password
- ✅ **Access Token** - JWT signé avec expiration courte (15 min)
- ✅ **Refresh Token** - Token de renouvellement stocké en base (7 jours)
- ✅ **Token Rotation** - Nouveau refresh token à chaque renouvellement
- ✅ **Logout** - Révocation du refresh token

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Créer le fichier .env (optionnel)
cp .env.example .env

# Initialiser la base de données avec les données de test
npm run seed

# Démarrer le serveur
npm run dev
```

## 🔐 Authentification

### Connexion
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@marketplace.com",
  "password": "Admin123!"
}
```

**Réponse:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "550e8400-e29b-41d4-a716-446655440000",
    "expiresIn": "15m",
    "tokenType": "Bearer",
    "user": {
      "id": 1,
      "email": "admin@marketplace.com",
      "role": "admin"
    }
  }
}
```

### Renouvellement du Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Déconnexion
```http
POST /auth/logout
Content-Type: application/json

{
  "refreshToken": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Profil Utilisateur
```http
GET /auth/profile
Authorization: Bearer <access_token>
```

## 📦 Produits

Toutes les routes produits nécessitent un access token valide.

### Liste des Produits
```http
GET /products
Authorization: Bearer <access_token>
```

#### Paramètres de Query

| Paramètre | Description | Exemple |
|-----------|-------------|---------|
| `page` | Numéro de page (défaut: 1) | `?page=2` |
| `limit` | Éléments par page (défaut: 10, max: 100) | `?limit=20` |
| `sort` | Champ de tri (préfixe `-` pour DESC) | `?sort=-price` |
| `fields` | Champs à retourner | `?fields=name,price` |
| `include` | Relations à inclure | `?include=category` |
| `category_id` | Filtrer par catégorie | `?category_id=1` |
| `price_min` | Prix minimum | `?price_min=50` |
| `price_max` | Prix maximum | `?price_max=500` |
| `stock_min` | Stock minimum | `?stock_min=10` |
| `stock_max` | Stock maximum | `?stock_max=100` |
| `name` | Recherche par nom | `?name=iPhone` |

#### Exemples

**Pagination + Tri décroissant par prix:**
```http
GET /products?page=1&limit=5&sort=-price
```

**Filtrage par catégorie et fourchette de prix:**
```http
GET /products?category_id=1&price_min=100&price_max=1000
```

**Projection (uniquement nom et prix):**
```http
GET /products?fields=name,price
```

**Inclusion de la catégorie:**
```http
GET /products?include=category
```

**Requête combinée complète:**
```http
GET /products?page=1&limit=10&sort=-price&category_id=1&price_min=100&fields=name,price,stock&include=category
```

### Détail d'un Produit
```http
GET /products/:id
Authorization: Bearer <access_token>
```

## 📁 Catégories

### Liste des Catégories
```http
GET /categories
Authorization: Bearer <access_token>
```

### Détail d'une Catégorie
```http
GET /categories/:id?include=products
Authorization: Bearer <access_token>
```

## 👥 Utilisateurs de Test

| Email | Mot de passe | Rôle |
|-------|--------------|------|
| admin@marketplace.com | Admin123! | admin |
| user1@example.com | User123! | user |
| user2@example.com | User456! | user |

## 📊 Structure de Réponse

### Succès
```json
{
  "success": true,
  "data": { ... },
  "pagination": {
    "currentPage": 1,
    "perPage": 10,
    "totalItems": 23,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Erreur
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Description de l'erreur"
  }
}
```

## 🏗️ Architecture

```
src/
├── config/
│   ├── database.js    # Configuration Sequelize/SQLite
│   └── jwt.js         # Configuration JWT
├── middlewares/
│   └── auth.js        # Middleware d'authentification
├── models/
│   ├── index.js       # Export des modèles
│   ├── Category.js    # Modèle Catégorie
│   ├── Product.js     # Modèle Produit
│   ├── User.js        # Modèle Utilisateur
│   └── RefreshToken.js# Modèle Refresh Token
├── routes/
│   ├── auth.js        # Routes d'authentification
│   ├── products.js    # Routes produits
│   └── categories.js  # Routes catégories
├── seeders/
│   └── seed.js        # Données de test
└── index.js           # Point d'entrée
```

## 🔧 Technologies

- **Express.js** - Framework web
- **Sequelize** - ORM
- **SQLite** - Base de données
- **JWT** - Authentification (jsonwebtoken)
- **bcryptjs** - Hashage des mots de passe
- **uuid** - Génération des refresh tokens

