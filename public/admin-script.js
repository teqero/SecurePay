// Configuração da aplicação administrativa
const ADMIN_CONFIG = {
    apiBaseUrl: '/api/admin',
    refreshInterval: 30000, // 30 segundos
    currencies: ['AOA', 'USD', 'EUR'],
    defaultCurrency: 'USD'
};

// Estado da aplicação
let currentTab = 'dashboard';
let isAuthenticated = false;
let currentUser = null;

// Elementos DOM
const elements = {
    pageTitle: document.getElementById('admin-page-title'),
    tabContents: document.querySelectorAll('.tab-content'),
    navItems: document.querySelectorAll('.nav-item'),
    currencyModal: document.getElementById('currencyModal'),
    configModal: document.getElementById('configModal'),
    currencyForm: document.getElementById('currencyForm'),
    configForm: document.getElementById('configForm')
};

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminApp();
    setupEventListeners();
    checkAuthentication();
    loadTabData(currentTab);
    startAutoRefresh();
});

// Inicializar aplicação administrativa
function initializeAdminApp() {
    console.log('🚀 Inicializando SecurePay Admin...');
    
    // Verificar se é um administrador
    if (!isAdminUser()) {
        showToast('Acesso negado. Apenas administradores podem acessar esta área.', 'error');
        setTimeout(() => {
            window.location.href = '/';
        }, 2000);
        return;
    }
    
    updatePageTitle('Dashboard Administrativo');
    showToast('Bem-vindo ao painel administrativo!', 'success');
}

// Configurar event listeners
function setupEventListeners() {
    // Navegação por tabs
    elements.navItems.forEach(item => {
        item.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });

    // Fechar modais ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });

    // Formulários
    if (elements.currencyForm) {
        elements.currencyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCurrency();
        });
    }

    if (elements.configForm) {
        elements.configForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveConfig();
        });
    }
}

// Trocar de tab
function switchTab(tab) {
    // Remover classe active de todas as tabs
    elements.navItems.forEach(item => item.classList.remove('active'));
    elements.tabContents.forEach(content => content.classList.remove('active'));

    // Adicionar classe active na tab selecionada
    const selectedNavItem = document.querySelector(`[data-tab="${tab}"]`);
    const selectedContent = document.getElementById(tab);

    if (selectedNavItem && selectedContent) {
        selectedNavItem.classList.add('active');
        selectedContent.classList.add('active');
        currentTab = tab;
        updatePageTitle(getTabTitle(tab));
        loadTabData(tab);
        animateTabTransition();
    }
}

// Obter título da tab
function getTabTitle(tab) {
    const titles = {
        dashboard: 'Dashboard Administrativo',
        currencies: 'Gestão de Moedas',
        'system-config': 'Configurações do Sistema',
        users: 'Gestão de Usuários',
        security: 'Configurações de Segurança',
        logs: 'Logs do Sistema'
    };
    return titles[tab] || 'Administração';
}

// Atualizar título da página
function updatePageTitle(title) {
    if (elements.pageTitle) {
        elements.pageTitle.textContent = title;
    }
    document.title = `SecurePay Admin - ${title}`;
}

// Animação de transição de tab
function animateTabTransition() {
    const activeContent = document.querySelector('.tab-content.active');
    if (activeContent) {
        activeContent.style.opacity = '0';
        activeContent.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            activeContent.style.opacity = '1';
            activeContent.style.transform = 'translateY(0)';
        }, 100);
    }
}

// Carregar dados da tab
function loadTabData(tab) {
    switch (tab) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'currencies':
            loadCurrenciesData();
            break;
        case 'system-config':
            loadSystemConfigData();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'security':
            loadSecurityData();
            break;
        case 'logs':
            loadLogsData();
            break;
    }
}

// Carregar dados do dashboard
function loadDashboardData() {
    // Simular dados do dashboard
    updateAdminStats();
    updateActivityFeed();
    updateSystemStatus();
}

// Atualizar estatísticas administrativas
function updateAdminStats() {
    const stats = [
        { id: 'total-users', value: '8,934', change: '+5.7%' },
        { id: 'active-currencies', value: '3', change: 'AOA, USD, EUR' },
        { id: 'total-configs', value: '24', change: 'Ativas' },
        { id: 'security-status', value: '100%', change: 'Protegido' }
    ];

    stats.forEach(stat => {
        const element = document.querySelector(`[data-stat="${stat.id}"]`);
        if (element) {
            const numberElement = element.querySelector('.stat-number');
            const changeElement = element.querySelector('.stat-change');
            
            if (numberElement) numberElement.textContent = stat.value;
            if (changeElement) changeElement.textContent = stat.change;
        }
    });
}

// Atualizar feed de atividades
function updateActivityFeed() {
    const activities = [
        {
            icon: 'fas fa-user-plus',
            title: 'Novo usuário registrado',
            description: 'João Silva se registrou no sistema',
            time: '2 minutos atrás'
        },
        {
            icon: 'fas fa-cog',
            title: 'Configuração atualizada',
            description: 'Taxa de comissão alterada para 10%',
            time: '15 minutos atrás'
        },
        {
            icon: 'fas fa-coins',
            title: 'Moeda adicionada',
            description: 'EUR (Euro) foi adicionada ao sistema',
            time: '1 hora atrás'
        }
    ];

    const activityList = document.querySelector('.activity-list');
    if (activityList) {
        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-info">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                    <small>${activity.time}</small>
                </div>
            </div>
        `).join('');
    }
}

// Atualizar status do sistema
function updateSystemStatus() {
    const statuses = [
        { service: 'Servidor Web', status: 'online' },
        { service: 'Banco de Dados', status: 'online' },
        { service: 'API de Pagamentos', status: 'online' },
        { service: 'Serviços de Email', status: 'online' }
    ];

    const statusContainer = document.querySelector('.system-status');
    if (statusContainer) {
        statusContainer.innerHTML = statuses.map(item => `
            <div class="status-item">
                <div class="status-dot ${item.status}"></div>
                <span>${item.service}</span>
                <strong>${item.status === 'online' ? 'Online' : 'Offline'}</strong>
            </div>
        `).join('');
    }
}

// Carregar dados de moedas
function loadCurrenciesData() {
    // Simular dados de moedas
    const currencies = [
        {
            code: 'AOA',
            name: 'Kwanza Angolano',
            symbol: 'Kz',
            exchangeRate: 850.50,
            decimalPlaces: 2,
            isBase: false,
            status: 'active'
        },
        {
            code: 'USD',
            name: 'Dólar Americano',
            symbol: '$',
            exchangeRate: 1.00,
            decimalPlaces: 2,
            isBase: true,
            status: 'base'
        },
        {
            code: 'EUR',
            name: 'Euro',
            symbol: '€',
            exchangeRate: 0.85,
            decimalPlaces: 2,
            isBase: false,
            status: 'active'
        }
    ];

    updateCurrenciesGrid(currencies);
}

// Atualizar grid de moedas
function updateCurrenciesGrid(currencies) {
    const grid = document.querySelector('.currencies-grid');
    if (grid) {
        grid.innerHTML = currencies.map(currency => `
            <div class="currency-card">
                <div class="currency-header">
                    <div class="currency-info">
                        <h3>${currency.code} - ${currency.name}</h3>
                        <p class="currency-symbol">${currency.symbol}</p>
                    </div>
                    <div class="currency-status ${currency.status}">
                        <span>${currency.status === 'base' ? 'Base' : 'Ativa'}</span>
                    </div>
                </div>
                <div class="currency-details">
                    <div class="detail-item">
                        <label>Taxa de Câmbio:</label>
                        <span>1 USD = ${currency.exchangeRate.toFixed(2)} ${currency.code}</span>
                    </div>
                    <div class="detail-item">
                        <label>Casas Decimais:</label>
                        <span>${currency.decimalPlaces}</span>
                    </div>
                    <div class="detail-item">
                        <label>Moeda Base:</label>
                        <span>${currency.isBase ? 'Sim' : 'Não'}</span>
                    </div>
                </div>
                <div class="currency-actions">
                    <button class="btn btn-sm btn-secondary" onclick="editCurrency('${currency.code}')">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger" ${currency.isBase ? 'disabled' : ''} onclick="deleteCurrency('${currency.code}')">
                        <i class="fas fa-trash"></i> Remover
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Carregar dados de configurações do sistema
function loadSystemConfigData() {
    // Simular dados de configurações
    const configs = {
        general: [
            { key: 'app_name', value: 'SecurePay', description: 'Nome exibido no sistema' },
            { key: 'commission_rate', value: '10%', description: 'Percentual de comissão sobre vendas' },
            { key: 'default_currency', value: 'USD', description: 'Moeda padrão do sistema' }
        ],
        security: [
            { key: '2fa_required', value: 'Ativado', description: 'Requer autenticação de dois fatores' },
            { key: 'rate_limit', value: '100/min', description: 'Limite de requisições por minuto' },
            { key: 'audit_logging', value: 'Ativado', description: 'Registrar todas as ações' }
        ],
        email: [
            { key: 'smtp_server', value: 'smtp.gmail.com', description: 'Servidor de email para notificações' },
            { key: 'support_email', value: 'suporte@securepay.com', description: 'Email para contato de suporte' }
        ]
    };

    updateConfigCategories(configs);
}

// Atualizar categorias de configuração
function updateConfigCategories(configs) {
    const container = document.querySelector('.config-categories');
    if (container) {
        container.innerHTML = Object.entries(configs).map(([category, items]) => `
            <div class="config-category">
                <h3>Configurações ${getCategoryName(category)}</h3>
                <div class="config-list">
                    ${items.map(item => `
                        <div class="config-item">
                            <div class="config-info">
                                <h4>${getConfigDisplayName(item.key)}</h4>
                                <p>${item.description}</p>
                            </div>
                            <div class="config-value">
                                <span>${item.value}</span>
                                <button class="btn-icon" onclick="editConfig('${item.key}')">
                                    <i class="fas fa-edit"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }
}

// Obter nome da categoria
function getCategoryName(category) {
    const names = {
        general: 'Gerais',
        security: 'de Segurança',
        email: 'de Email'
    };
    return names[category] || category;
}

// Obter nome de exibição da configuração
function getConfigDisplayName(key) {
    const names = {
        app_name: 'Nome da Aplicação',
        commission_rate: 'Taxa de Comissão (%)',
        default_currency: 'Moeda Padrão',
        '2fa_required': 'Autenticação 2FA',
        rate_limit: 'Rate Limiting',
        audit_logging: 'Log de Auditoria',
        smtp_server: 'Servidor SMTP',
        support_email: 'Email de Suporte'
    };
    return names[key] || key;
}

// Carregar dados de usuários
function loadUsersData() {
    // Simular dados de usuários
    const users = [
        {
            name: 'João Silva',
            email: 'joao@example.com',
            type: 'Administrador',
            status: 'active',
            lastLogin: '25/07/2025 10:30'
        },
        {
            name: 'Maria Santos',
            email: 'maria@example.com',
            type: 'Vendedor',
            status: 'active',
            lastLogin: '24/07/2025 15:45'
        }
    ];

    updateUsersTable(users);
}

// Atualizar tabela de usuários
function updateUsersTable(users) {
    const tbody = document.querySelector('#users .data-table tbody');
    if (tbody) {
        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.type}</td>
                <td><span class="status-badge ${user.status}">${user.status === 'active' ? 'Ativo' : 'Inativo'}</span></td>
                <td>${user.lastLogin}</td>
                <td>
                    <button class="btn-icon"><i class="fas fa-eye"></i></button>
                    <button class="btn-icon"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon"><i class="fas fa-ban"></i></button>
                </td>
            </tr>
        `).join('');
    }
}

// Carregar dados de segurança
function loadSecurityData() {
    // Configurações de segurança já estão no HTML
    console.log('Configurações de segurança carregadas');
}

// Carregar dados de logs
function loadLogsData() {
    // Simular dados de logs
    const logs = [
        {
            timestamp: '25/07/2025 10:45:23',
            level: 'ERROR',
            message: 'Falha na conexão com banco de dados',
            details: { ip: '192.168.1.100', user: 'admin' }
        },
        {
            timestamp: '25/07/2025 10:44:15',
            level: 'INFO',
            message: 'Usuário logado com sucesso',
            details: { ip: '192.168.1.100', user: 'admin' }
        },
        {
            timestamp: '25/07/2025 10:43:30',
            level: 'WARNING',
            message: 'Tentativa de login com credenciais inválidas',
            details: { ip: '192.168.1.101', user: 'desconhecido' }
        },
        {
            timestamp: '25/07/2025 10:42:00',
            level: 'SECURITY',
            message: 'Configuração de segurança alterada',
            details: { ip: '192.168.1.100', user: 'admin' }
        }
    ];

    updateLogsContainer(logs);
}

// Atualizar container de logs
function updateLogsContainer(logs) {
    const container = document.querySelector('.logs-container');
    if (container) {
        container.innerHTML = logs.map(log => `
            <div class="log-entry ${log.level.toLowerCase()}">
                <div class="log-timestamp">${log.timestamp}</div>
                <div class="log-level">${log.level}</div>
                <div class="log-message">${log.message}</div>
                <div class="log-details">
                    <span>IP: ${log.details.ip}</span>
                    <span>Usuário: ${log.details.user}</span>
                </div>
            </div>
        `).join('');
    }
}

// Verificar autenticação
function checkAuthentication() {
    // Simular verificação de autenticação
    isAuthenticated = true;
    currentUser = {
        id: 1,
        name: 'Administrador',
        email: 'admin@securepay.com',
        role: 'admin'
    };
    
    updateUserInterface();
}

// Verificar se é usuário administrador
function isAdminUser() {
    // Simular verificação de permissões
    return true; // Em produção, verificar token JWT e permissões
}

// Atualizar interface do usuário
function updateUserInterface() {
    const userProfile = document.querySelector('.admin-profile span');
    if (userProfile && currentUser) {
        userProfile.textContent = currentUser.name;
    }
}

// Funções de modal para moedas
function openCurrencyModal(currencyCode = null) {
    const modal = document.getElementById('currencyModal');
    const title = document.getElementById('currencyModalTitle');
    const form = document.getElementById('currencyForm');
    
    if (currencyCode) {
        title.textContent = 'Editar Moeda';
        // Preencher formulário com dados da moeda
        fillCurrencyForm(currencyCode);
    } else {
        title.textContent = 'Adicionar Moeda';
        form.reset();
    }
    
    modal.style.display = 'block';
}

function closeCurrencyModal() {
    const modal = document.getElementById('currencyModal');
    modal.style.display = 'none';
}

function fillCurrencyForm(currencyCode) {
    // Simular preenchimento do formulário
    const currencies = {
        'AOA': { name: 'Kwanza Angolano', symbol: 'Kz', exchangeRate: 850.50, decimalPlaces: 2 },
        'USD': { name: 'Dólar Americano', symbol: '$', exchangeRate: 1.00, decimalPlaces: 2 },
        'EUR': { name: 'Euro', symbol: '€', exchangeRate: 0.85, decimalPlaces: 2 }
    };
    
    const currency = currencies[currencyCode];
    if (currency) {
        document.getElementById('currencyCode').value = currencyCode;
        document.getElementById('currencyName').value = currency.name;
        document.getElementById('currencySymbol').value = currency.symbol;
        document.getElementById('exchangeRate').value = currency.exchangeRate;
        document.getElementById('decimalPlaces').value = currency.decimalPlaces;
    }
}

function saveCurrency() {
    const form = document.getElementById('currencyForm');
    const formData = new FormData(form);
    
    // Simular salvamento
    const currencyData = {
        code: formData.get('code'),
        name: formData.get('name'),
        symbol: formData.get('symbol'),
        exchangeRate: parseFloat(formData.get('exchange_rate')),
        decimalPlaces: parseInt(formData.get('decimal_places')),
        isBaseCurrency: formData.get('is_base_currency') === 'on'
    };
    
    console.log('Salvando moeda:', currencyData);
    
    // Aqui faria a chamada para a API
    showToast('Moeda salva com sucesso!', 'success');
    closeCurrencyModal();
    loadCurrenciesData(); // Recarregar dados
}

function deleteCurrency(currencyCode) {
    if (confirm(`Tem certeza que deseja remover a moeda ${currencyCode}?`)) {
        console.log('Removendo moeda:', currencyCode);
        showToast('Moeda removida com sucesso!', 'success');
        loadCurrenciesData(); // Recarregar dados
    }
}

// Funções de modal para configurações
function openConfigModal(configKey = null) {
    const modal = document.getElementById('configModal');
    const title = document.getElementById('configModalTitle');
    const form = document.getElementById('configForm');
    
    if (configKey) {
        title.textContent = 'Editar Configuração';
        fillConfigForm(configKey);
    } else {
        title.textContent = 'Nova Configuração';
        form.reset();
    }
    
    modal.style.display = 'block';
}

function closeConfigModal() {
    const modal = document.getElementById('configModal');
    modal.style.display = 'none';
}

function fillConfigForm(configKey) {
    // Simular preenchimento do formulário
    const configs = {
        'app_name': { value: 'SecurePay', type: 'string', category: 'general' },
        'commission_rate': { value: '10', type: 'number', category: 'general' },
        'default_currency': { value: 'USD', type: 'string', category: 'general' }
    };
    
    const config = configs[configKey];
    if (config) {
        document.getElementById('configKey').value = configKey;
        document.getElementById('configValue').value = config.value;
        document.getElementById('configType').value = config.type;
        document.getElementById('configCategory').value = config.category;
    }
}

function saveConfig() {
    const form = document.getElementById('configForm');
    const formData = new FormData(form);
    
    // Simular salvamento
    const configData = {
        key: formData.get('key'),
        value: formData.get('value'),
        type: formData.get('type'),
        category: formData.get('category'),
        description: formData.get('description')
    };
    
    console.log('Salvando configuração:', configData);
    
    // Aqui faria a chamada para a API
    showToast('Configuração salva com sucesso!', 'success');
    closeConfigModal();
    loadSystemConfigData(); // Recarregar dados
}

function editConfig(configKey) {
    openConfigModal(configKey);
}

// Função para mostrar toast notifications
function showToast(message, type = 'info') {
    // Criar elemento toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${getToastIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Adicionar ao body
    document.body.appendChild(toast);
    
    // Mostrar toast
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 100);
    
    // Remover após 3 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-100%)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Obter ícone do toast
function getToastIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Auto-refresh
function startAutoRefresh() {
    setInterval(() => {
        if (currentTab === 'dashboard') {
            loadDashboardData();
        }
    }, ADMIN_CONFIG.refreshInterval);
}

// Utilitários
const utils = {
    formatCurrency: (amount, currency = 'USD') => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },
    
    formatDate: (date) => {
        return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
    },
    
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Exportar funções para uso global
window.openCurrencyModal = openCurrencyModal;
window.closeCurrencyModal = closeCurrencyModal;
window.saveCurrency = saveCurrency;
window.deleteCurrency = deleteCurrency;
window.editCurrency = editCurrency;
window.openConfigModal = openConfigModal;
window.closeConfigModal = closeConfigModal;
window.saveConfig = saveConfig;
window.editConfig = editConfig; 