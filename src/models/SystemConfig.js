const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const SystemConfig = sequelize.define('SystemConfig', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('string', 'number', 'boolean', 'json', 'array'),
    allowNull: false,
    defaultValue: 'string'
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'general'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_public: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Indica se a configuração pode ser acessada publicamente'
  },
  is_editable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Indica se a configuração pode ser editada via interface'
  }
}, {
  tableName: 'system_configs',
  hooks: {
    beforeCreate: async (config) => {
      // Validar valor baseado no tipo
      validateConfigValue(config);
    },
    beforeUpdate: async (config) => {
      // Validar valor baseado no tipo
      validateConfigValue(config);
    }
  }
});

// Função para validar valor da configuração
function validateConfigValue(config) {
  switch (config.type) {
    case 'number':
      if (isNaN(Number(config.value))) {
        throw new Error(`Valor deve ser um número para a chave ${config.key}`);
      }
      break;
    case 'boolean':
      if (!['true', 'false', '1', '0'].includes(config.value.toLowerCase())) {
        throw new Error(`Valor deve ser um booleano para a chave ${config.key}`);
      }
      break;
    case 'json':
      try {
        JSON.parse(config.value);
      } catch (error) {
        throw new Error(`Valor deve ser JSON válido para a chave ${config.key}`);
      }
      break;
    case 'array':
      try {
        JSON.parse(config.value);
      } catch (error) {
        throw new Error(`Valor deve ser um array JSON válido para a chave ${config.key}`);
      }
      break;
  }
}

// Método para obter valor tipado
SystemConfig.prototype.getTypedValue = function() {
  switch (this.type) {
    case 'number':
      return Number(this.value);
    case 'boolean':
      return this.value.toLowerCase() === 'true' || this.value === '1';
    case 'json':
      return JSON.parse(this.value);
    case 'array':
      return JSON.parse(this.value);
    default:
      return this.value;
  }
};

// Método estático para obter configuração
SystemConfig.getConfig = async function(key, defaultValue = null) {
  const config = await this.findOne({ where: { key } });
  if (!config) return defaultValue;
  return config.getTypedValue();
};

// Método estático para definir configuração
SystemConfig.setConfig = async function(key, value, type = 'string', category = 'general', description = null) {
  const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
  
  const [config, created] = await this.findOrCreate({
    where: { key },
    defaults: {
      value: stringValue,
      type,
      category,
      description
    }
  });
  
  if (!created) {
    config.value = stringValue;
    config.type = type;
    config.category = category;
    if (description) config.description = description;
    await config.save();
  }
  
  return config;
};

// Método estático para obter configurações por categoria
SystemConfig.getConfigsByCategory = async function(category) {
  const configs = await this.findAll({ where: { category } });
  const result = {};
  
  configs.forEach(config => {
    result[config.key] = config.getTypedValue();
  });
  
  return result;
};

module.exports = SystemConfig; 