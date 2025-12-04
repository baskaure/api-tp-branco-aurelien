const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { User, RefreshToken } = require('../models');
const jwtConfig = require('../config/jwt');
const { authenticateToken } = require('../middlewares/auth');

function generateAccessToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role
    },
    jwtConfig.accessTokenSecret,
    { expiresIn: jwtConfig.accessTokenExpiry }
  );
}

function parseExpiryDays(expiry) {
  const match = expiry.match(/^(\d+)d$/);
  return match ? parseInt(match[1]) : 7;
}

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CREDENTIALS',
          message: 'Email et mot de passe requis.'
        }
      });
    }
    
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email ou mot de passe incorrect.'
        }
      });
    }
    
    const isValidPassword = await user.validatePassword(password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email ou mot de passe incorrect.'
        }
      });
    }
    
    const accessToken = generateAccessToken(user);
    
    const expiryDays = parseExpiryDays(jwtConfig.refreshTokenExpiry);
    const refreshToken = await RefreshToken.generateToken(user.id, expiryDays);
    
    return res.status(200).json({
      success: true,
      data: {
        accessToken,
        refreshToken: refreshToken.token,
        expiresIn: jwtConfig.accessTokenExpiry,
        tokenType: 'Bearer',
        user: user.toJSON()
      }
    });
    
  } catch (error) {
    console.error('Erreur login:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de l\'authentification.'
      }
    });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REFRESH_TOKEN',
          message: 'Refresh token requis.'
        }
      });
    }
    
    const tokenRecord = await RefreshToken.verifyToken(refreshToken);
    
    if (!tokenRecord) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_REFRESH_TOKEN',
          message: 'Refresh token invalide ou expire. Veuillez vous reconnecter.'
        }
      });
    }
    
    const user = tokenRecord.user;
    
    await tokenRecord.revoke();
    
    const newAccessToken = generateAccessToken(user);
    
    const expiryDays = parseExpiryDays(jwtConfig.refreshTokenExpiry);
    const newRefreshToken = await RefreshToken.generateToken(user.id, expiryDays);
    
    return res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken.token,
        expiresIn: jwtConfig.accessTokenExpiry,
        tokenType: 'Bearer'
      }
    });
    
  } catch (error) {
    console.error('Erreur refresh:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors du renouvellement du token.'
      }
    });
  }
});

router.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REFRESH_TOKEN',
          message: 'Refresh token requis pour la deconnexion.'
        }
      });
    }
    
    const tokenRecord = await RefreshToken.findOne({
      where: { token: refreshToken }
    });
    
    if (tokenRecord) {
      await tokenRecord.revoke();
    }
    
    return res.status(200).json({
      success: true,
      message: 'Deconnexion reussie.'
    });
    
  } catch (error) {
    console.error('Erreur logout:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de la deconnexion.'
      }
    });
  }
});

router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'Utilisateur non trouve.'
        }
      });
    }
    
    return res.status(200).json({
      success: true,
      data: user.toJSON()
    });
    
  } catch (error) {
    console.error('Erreur profile:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur lors de la recuperation du profil.'
      }
    });
  }
});

module.exports = router;
