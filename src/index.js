require('dotenv').config();
const express = require('express');
const path = require('path');
const { sequelize } = require('./models');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/categories', categoryRoutes);

app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Bienvenue sur l\'API Marketplace',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /auth/login',
        refresh: 'POST /auth/refresh',
        logout: 'POST /auth/logout',
        profile: 'GET /auth/profile'
      },
      products: {
        list: 'GET /products',
        get: 'GET /products/:id',
        queryParams: {
          pagination: 'page, limit',
          sorting: 'sort (ex: price, -price, name, -created_at)',
          filtering: 'category_id, price_min, price_max, stock_min, stock_max, name',
          projection: 'fields (ex: name,price,stock)',
          include: 'include (ex: category)'
        }
      },
      categories: {
        list: 'GET /categories',
        get: 'GET /categories/:id'
      }
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} non trouvee.`
    }
  });
});

app.use((err, req, res, next) => {
  console.error('Erreur non geree:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'SERVER_ERROR',
      message: 'Une erreur interne est survenue.'
    }
  });
});

async function startServer() {
  try {
    await sequelize.sync();
    console.log('Base de donnees synchronisee');
    
    app.listen(PORT, () => {
      console.log(`Serveur demarre sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Erreur au demarrage:', error);
    process.exit(1);
  }
}

startServer();
