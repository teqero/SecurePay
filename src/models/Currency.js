const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Currency = sequelize.define('Currency', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  code: {
    type: DataTypes.STRING(3),
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 3]
    }
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  symbol: {
    type: DataTypes.STRING(5),
    allowNull: false
  },
  exchange_rate: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: false,
    defaultValue: 1.000000,
    comment: 'Taxa de câmbio em relação à moeda base (USD)'
  },
  is_base_currency: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Indica se é a moeda base do sistema'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  decimal_places: {
    type: DataTypes.INTEGER,
    defaultValue: 2,
    validate: {
      min: 0,
      max: 6
    }
  },
  format_pattern: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Padrão de formatação da moeda'
  }
}, {
  tableName: 'currencies',
  hooks: {
    beforeCreate: async (currency) => {
      // Se for a primeira moeda, definir como base
      const count = await Currency.count();
      if (count === 0) {
        currency.is_base_currency = true;
        currency.exchange_rate = 1.000000;
      }
    }
  }
});

// Método para converter valor entre moedas
Currency.convertCurrency = async function(amount, fromCurrency, toCurrency) {
  const from = await this.findOne({ where: { code: fromCurrency } });
  const to = await this.findOne({ where: { code: toCurrency } });
  
  if (!from || !to) {
    throw new Error('Moeda não encontrada');
  }
  
  // Converter para moeda base primeiro, depois para moeda destino
  const baseAmount = amount / from.exchange_rate;
  return baseAmount * to.exchange_rate;
};

// Método para formatar valor monetário
Currency.prototype.formatAmount = function(amount) {
  const pattern = this.format_pattern || '#,##0.00';
  const symbol = this.symbol;
  
  // Formatação básica
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: this.decimal_places,
    maximumFractionDigits: this.decimal_places
  }).format(amount);
  
  return `${symbol} ${formatted}`;
};

module.exports = Currency; 