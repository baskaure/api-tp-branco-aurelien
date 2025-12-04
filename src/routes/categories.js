const express = require('express');
const router = express.Router();
const { Category, Product } = require('../models');
const { authenticateToken } = require('../middlewares/auth');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const categories = await Category.findAll({
      attributes: ['id', 'name', 'description'],
      order: [['name', 'ASC']]
    });
    
    return res.status(200).json({
      success: true,
      data: categories
    });
    
  } catch (error) {
    console.error('Erreur categories list:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de la recuperation des categories.'
      }
    });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const categoryId = parseInt(req.params.id);
    
    if (isNaN(categoryId)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'ID de categorie invalide.'
        }
      });
    }
    
    let include = [];
    if (req.query.include === 'products') {
      include.push({
        model: Product,
        as: 'products',
        attributes: ['id', 'name', 'price', 'stock']
      });
    }
    
    const category = await Category.findByPk(categoryId, { include });
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Categorie non trouvee.'
        }
      });
    }
    
    return res.status(200).json({
      success: true,
      data: category
    });
    
  } catch (error) {
    console.error('Erreur category get:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de la recuperation de la categorie.'
      }
    });
  }
});

module.exports = router;
