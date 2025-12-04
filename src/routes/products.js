const express = require('express');
const { Op } = require('sequelize');
const router = express.Router();
const { Product, Category } = require('../models');
const { authenticateToken } = require('../middlewares/auth');

const SORTABLE_FIELDS = ['name', 'price', 'created_at', 'stock'];
const FILTERABLE_FIELDS = ['category_id', 'price_min', 'price_max', 'stock_min', 'stock_max', 'name'];
const PROJECTABLE_FIELDS = ['id', 'name', 'price', 'stock', 'created_at', 'category_id'];

router.get('/', authenticateToken, async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    
    if (page < 1) page = 1;
    if (limit < 1) limit = 1;
    if (limit > 100) limit = 100;
    
    const offset = (page - 1) * limit;
    
    let order = [];
    if (req.query.sort) {
      const sortFields = req.query.sort.split(',');
      
      for (const field of sortFields) {
        let sortField = field.trim();
        let sortDirection = 'ASC';
        
        if (sortField.startsWith('-')) {
          sortDirection = 'DESC';
          sortField = sortField.substring(1);
        }
        
        if (!SORTABLE_FIELDS.includes(sortField)) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_SORT_FIELD',
              message: `Champ de tri invalide: "${sortField}". Champs autorises: ${SORTABLE_FIELDS.join(', ')}`
            }
          });
        }
        
        order.push([sortField, sortDirection]);
      }
    } else {
      order = [['created_at', 'DESC']];
    }
    
    const where = {};
    
    if (req.query.category_id) {
      const categoryId = parseInt(req.query.category_id);
      if (isNaN(categoryId)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILTER',
            message: 'category_id doit etre un nombre entier.'
          }
        });
      }
      where.category_id = categoryId;
    }
    
    if (req.query.price_min) {
      const priceMin = parseFloat(req.query.price_min);
      if (isNaN(priceMin)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILTER',
            message: 'price_min doit etre un nombre.'
          }
        });
      }
      where.price = { ...where.price, [Op.gte]: priceMin };
    }
    
    if (req.query.price_max) {
      const priceMax = parseFloat(req.query.price_max);
      if (isNaN(priceMax)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILTER',
            message: 'price_max doit etre un nombre.'
          }
        });
      }
      where.price = { ...where.price, [Op.lte]: priceMax };
    }
    
    if (req.query.stock_min) {
      const stockMin = parseInt(req.query.stock_min);
      if (isNaN(stockMin)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILTER',
            message: 'stock_min doit etre un nombre entier.'
          }
        });
      }
      where.stock = { ...where.stock, [Op.gte]: stockMin };
    }
    
    if (req.query.stock_max) {
      const stockMax = parseInt(req.query.stock_max);
      if (isNaN(stockMax)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILTER',
            message: 'stock_max doit etre un nombre entier.'
          }
        });
      }
      where.stock = { ...where.stock, [Op.lte]: stockMax };
    }
    
    if (req.query.name) {
      where.name = { [Op.like]: `%${req.query.name}%` };
    }
    
    const queryFilters = Object.keys(req.query).filter(key => 
      !['page', 'limit', 'sort', 'fields', 'include'].includes(key)
    );
    
    for (const filter of queryFilters) {
      if (!FILTERABLE_FIELDS.includes(filter)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILTER_FIELD',
            message: `Filtre non autorise: "${filter}". Filtres autorises: ${FILTERABLE_FIELDS.join(', ')}`
          }
        });
      }
    }
    
    let attributes = undefined;
    
    if (req.query.fields) {
      const requestedFields = req.query.fields.split(',').map(f => f.trim());
      
      for (const field of requestedFields) {
        if (!PROJECTABLE_FIELDS.includes(field)) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_FIELD',
              message: `Champ invalide: "${field}". Champs autorises: ${PROJECTABLE_FIELDS.join(', ')}`
            }
          });
        }
      }
      
      if (!requestedFields.includes('id')) {
        requestedFields.unshift('id');
      }
      
      attributes = requestedFields;
    }
    
    let include = [];
    
    if (req.query.include) {
      const includes = req.query.include.split(',').map(i => i.trim());
      
      for (const inc of includes) {
        if (inc === 'category') {
          include.push({
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'description']
          });
        } else {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_INCLUDE',
              message: `Relation invalide: "${inc}". Relations autorisees: category`
            }
          });
        }
      }
    }
    
    const { count, rows: products } = await Product.findAndCountAll({
      where,
      attributes,
      include,
      order,
      limit,
      offset
    });
    
    const totalPages = Math.ceil(count / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage: page,
        perPage: limit,
        totalItems: count,
        totalPages,
        hasNextPage,
        hasPrevPage
      },
      meta: {
        sortBy: req.query.sort || 'created_at (default)',
        filters: Object.keys(where).length > 0 ? where : null,
        fields: attributes || 'all',
        includes: include.map(i => i.as)
      }
    });
    
  } catch (error) {
    console.error('Erreur products list:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de la recuperation des produits.'
      }
    });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    
    if (isNaN(productId)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'ID de produit invalide.'
        }
      });
    }
    
    let include = [];
    if (req.query.include === 'category') {
      include.push({
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'description']
      });
    }
    
    let attributes = undefined;
    if (req.query.fields) {
      const requestedFields = req.query.fields.split(',').map(f => f.trim());
      
      for (const field of requestedFields) {
        if (!PROJECTABLE_FIELDS.includes(field)) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_FIELD',
              message: `Champ invalide: "${field}". Champs autorises: ${PROJECTABLE_FIELDS.join(', ')}`
            }
          });
        }
      }
      
      if (!requestedFields.includes('id')) {
        requestedFields.unshift('id');
      }
      
      attributes = requestedFields;
    }
    
    const product = await Product.findByPk(productId, {
      attributes,
      include
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Produit non trouve.'
        }
      });
    }
    
    return res.status(200).json({
      success: true,
      data: product
    });
    
  } catch (error) {
    console.error('Erreur product get:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de la recuperation du produit.'
      }
    });
  }
});

module.exports = router;
