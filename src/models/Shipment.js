const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Shipment = sequelize.define('Shipment', {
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
  tracking_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  carrier: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  service_type: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'label_created',
      'picked_up',
      'in_transit',
      'out_for_delivery',
      'delivered',
      'failed',
      'returned'
    ),
    allowNull: false,
    defaultValue: 'pending'
  },
  estimated_delivery_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  actual_delivery_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  pickup_date: {
    type: DataTypes.DATE,
    allowNull: true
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
  origin_address: {
    type: DataTypes.JSON,
    allowNull: false
  },
  destination_address: {
    type: DataTypes.JSON,
    allowNull: false
  },
  tracking_events: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  signature_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  signature_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  }
}, {
  tableName: 'shipments',
  hooks: {
    beforeCreate: async (shipment) => {
      // Gerar tracking_number se não fornecido
      if (!shipment.tracking_number) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        shipment.tracking_number = `TRK${timestamp}${random}`;
      }
    }
  }
});

// Método para adicionar evento de rastreamento
Shipment.prototype.addTrackingEvent = function(event) {
  if (!this.tracking_events) {
    this.tracking_events = [];
  }
  
  const trackingEvent = {
    timestamp: new Date(),
    status: event.status,
    location: event.location,
    description: event.description,
    ...event
  };
  
  this.tracking_events.push(trackingEvent);
  return this.save();
};

// Método para atualizar status
Shipment.prototype.updateStatus = function(newStatus, event = {}) {
  this.status = newStatus;
  
  if (newStatus === 'delivered') {
    this.actual_delivery_date = new Date();
  } else if (newStatus === 'picked_up') {
    this.pickup_date = new Date();
  }
  
  // Adicionar evento de rastreamento
  this.addTrackingEvent({
    status: newStatus,
    ...event
  });
  
  return this.save();
};

module.exports = Shipment; 