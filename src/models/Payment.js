const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  order_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id'
    }
  },
  payment_method: {
    type: DataTypes.ENUM(
      'multicaixa_express',
      'multicaixa_reference',
      'emis_qr',
      'unitel_money',
      'afrimoney',
      'bank_transfer',
      'cash_deposit'
    ),
    allowNull: false
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  currency: {
    type: DataTypes.STRING(3),
    allowNull: false,
    defaultValue: 'AOA'
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'processing',
      'held_in_escrow',
      'completed',
      'failed',
      'cancelled',
      'refunded',
      'disputed'
    ),
    allowNull: false,
    defaultValue: 'pending'
  },
  transaction_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  gateway_response: {
    type: DataTypes.JSON,
    allowNull: true
  },
  payment_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refund_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refund_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  refund_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_escrow: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Indica se o pagamento está em escrow'
  },
  escrow_release_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  risk_score: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    },
    comment: 'Score de risco da transação (0-100)'
  },
  fraud_detected: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  ip_address: {
    type: DataTypes.STRING(45),
    allowNull: true
  },
  user_agent: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'payments',
  hooks: {
    beforeCreate: async (payment) => {
      // Gerar transaction_id se não fornecido
      if (!payment.transaction_id) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        payment.transaction_id = `TXN${timestamp}${random}`;
      }
    }
  }
});

// Método para verificar se o pagamento pode ser liberado
Payment.prototype.canRelease = function() {
  return this.status === 'completed' && this.is_escrow && !this.escrow_release_date;
};

// Método para liberar pagamento do escrow
Payment.prototype.releaseEscrow = function() {
  if (this.canRelease()) {
    this.is_escrow = false;
    this.escrow_release_date = new Date();
    return true;
  }
  return false;
};

// Método para processar reembolso
Payment.prototype.processRefund = function(amount, reason) {
  if (this.status === 'completed' && amount <= this.amount) {
    this.status = 'refunded';
    this.refund_amount = amount;
    this.refund_reason = reason;
    this.refund_date = new Date();
    return true;
  }
  return false;
};

module.exports = Payment; 