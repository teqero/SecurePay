const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  seller_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      len: [2, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  brand: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  sku: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true
  },
  weight: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  dimensions: {
    type: DataTypes.JSON,
    allowNull: true
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  external_product_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'ID do produto no sistema externo'
  },
  external_app_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Nome do aplicativo externo onde o produto foi listado'
  }
}, {
  tableName: 'products',
  hooks: {
    beforeCreate: async (product) => {
      // Gerar SKU se não fornecido
      if (!product.sku) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        product.sku = `SKU${timestamp}${random}`;
      }
    }
  }
});

// Método para verificar se o produto está disponível
Product.prototype.isAvailable = function() {
  return this.is_active && this.stock_quantity > 0;
};

// Método para atualizar estoque
Product.prototype.updateStock = function(quantity) {
  this.stock_quantity = Math.max(0, this.stock_quantity + quantity);
  return this.save();
};

module.exports = Product; 