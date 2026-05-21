const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  order_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  buyer_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  seller_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  product_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    }
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    }
  },
  unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  commission_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  seller_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  status: {
    type: DataTypes.ENUM(
      'pending_payment',
      'payment_received',
      'payment_held',
      'order_confirmed',
      'shipped',
      'delivered',
      'completed',
      'cancelled',
      'refunded'
    ),
    allowNull: false,
    defaultValue: 'pending_payment'
  },
  payment_status: {
    type: DataTypes.ENUM(
      'pending',
      'processing',
      'completed',
      'failed',
      'refunded'
    ),
    allowNull: false,
    defaultValue: 'pending'
  },
  escrow_release_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  delivery_estimated_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  delivery_actual_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'orders',
  hooks: {
    beforeCreate: async (order) => {
      // Gerar número único do pedido
      if (!order.order_number) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        order.order_number = `SP${timestamp}${random}`;
      }
      
      // Calcular valores
      order.total_amount = order.unit_price * order.quantity;
      order.commission_amount = (order.total_amount * 10) / 100; // 10% de comissão
      order.seller_amount = order.total_amount - order.commission_amount;
    }
  }
});

// Método para verificar se o pedido pode ser liberado do escrow
Order.prototype.canReleaseEscrow = function() {
  return this.status === 'delivered' && this.payment_status === 'completed';
};

// Método para liberar pagamento do escrow
Order.prototype.releaseEscrow = function() {
  if (this.canReleaseEscrow()) {
    this.status = 'completed';
    this.escrow_release_date = new Date();
    return true;
  }
  return false;
};

module.exports = Order; 