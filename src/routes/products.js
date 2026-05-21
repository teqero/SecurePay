const express = require('express');
const router = express.Router();

// Simulação de banco de dados de produtos
const products = [
    {
        id: 1,
        name: 'Smartphone Samsung Galaxy S23',
        description: '128GB, Preto, 5G, Câmera 108MP',
        price: 150000,
        sellerId: 2,
        category: 'Eletrónicos',
        stock: 10,
        status: 'active',
        images: ['https://via.placeholder.com/300x300'],
        createdAt: '2024-12-01T00:00:00Z'
    },
    {
        id: 2,
        name: 'Laptop Dell Inspiron 15',
        description: 'Intel i7, 16GB RAM, 512GB SSD, Windows 11',
        price: 250000,
        sellerId: 2,
        category: 'Eletrónicos',
        stock: 5,
        status: 'active',
        images: ['https://via.placeholder.com/300x300'],
        createdAt: '2024-12-02T00:00:00Z'
    },
    {
        id: 3,
        name: 'Fones de Ouvido Sony WH-1000XM4',
        description: 'Cancelamento de Ruído, Bluetooth 5.0, 30h de bateria',
        price: 85000,
        sellerId: 2,
        category: 'Eletrónicos',
        stock: 15,
        status: 'active',
        images: ['https://via.placeholder.com/300x300'],
        createdAt: '2024-12-03T00:00:00Z'
    }
];

// Listar todos os produtos
router.get('/', (req, res) => {
    const { category, sellerId, status, minPrice, maxPrice } = req.query;
    
    let filteredProducts = [...products];
    
    if (category) {
        filteredProducts = filteredProducts.filter(p => p.category === category);
    }
    
    if (sellerId) {
        filteredProducts = filteredProducts.filter(p => p.sellerId == sellerId);
    }
    
    if (status) {
        filteredProducts = filteredProducts.filter(p => p.status === status);
    }
    
    if (minPrice) {
        filteredProducts = filteredProducts.filter(p => p.price >= minPrice);
    }
    
    if (maxPrice) {
        filteredProducts = filteredProducts.filter(p => p.price <= maxPrice);
    }
    
    res.json({
        success: true,
        products: filteredProducts,
        total: filteredProducts.length
    });
});

// Buscar produto por ID
router.get('/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);
    
    if (!product) {
        return res.status(404).json({
            error: 'Produto não encontrado',
            message: 'O produto solicitado não existe'
        });
    }
    
    res.json({
        success: true,
        product: product
    });
});

// Criar novo produto
router.post('/', (req, res) => {
    const { name, description, price, sellerId, category, stock, images } = req.body;
    
    const newProduct = {
        id: products.length + 1,
        name,
        description,
        price: parseFloat(price),
        sellerId: parseInt(sellerId),
        category,
        stock: parseInt(stock),
        status: 'active',
        images: images || [],
        createdAt: new Date().toISOString()
    };
    
    products.push(newProduct);
    
    res.json({
        success: true,
        message: 'Produto criado com sucesso',
        product: newProduct
    });
});

// Atualizar produto
router.put('/:id', (req, res) => {
    const { name, description, price, category, stock, status, images } = req.body;
    const product = products.find(p => p.id == req.params.id);
    
    if (!product) {
        return res.status(404).json({
            error: 'Produto não encontrado',
            message: 'O produto solicitado não existe'
        });
    }
    
    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = parseFloat(price);
    if (category) product.category = category;
    if (stock !== undefined) product.stock = parseInt(stock);
    if (status) product.status = status;
    if (images) product.images = images;
    
    res.json({
        success: true,
        message: 'Produto atualizado com sucesso',
        product: product
    });
});

// Deletar produto
router.delete('/:id', (req, res) => {
    const productIndex = products.findIndex(p => p.id == req.params.id);
    
    if (productIndex === -1) {
        return res.status(404).json({
            error: 'Produto não encontrado',
            message: 'O produto solicitado não existe'
        });
    }
    
    products.splice(productIndex, 1);
    
    res.json({
        success: true,
        message: 'Produto deletado com sucesso'
    });
});

// Atualizar estoque
router.patch('/:id/stock', (req, res) => {
    const { stock } = req.body;
    const product = products.find(p => p.id == req.params.id);
    
    if (!product) {
        return res.status(404).json({
            error: 'Produto não encontrado',
            message: 'O produto solicitado não existe'
        });
    }
    
    product.stock = parseInt(stock);
    
    res.json({
        success: true,
        message: 'Estoque atualizado com sucesso',
        product: product
    });
});

// Categorias disponíveis
router.get('/categories/list', (req, res) => {
    const categories = [...new Set(products.map(p => p.category))];
    
    res.json({
        success: true,
        categories: categories
    });
});

module.exports = router; 