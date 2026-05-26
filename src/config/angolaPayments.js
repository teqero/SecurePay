const ANGOLA_PAYMENT_METHODS = [
    {
        id: 'multicaixa_express',
        name: 'Multicaixa Express',
        provider: 'EMIS',
        type: 'mobile_wallet',
        currency: 'AOA',
        settlement: 'instant',
        escrowReady: true,
        integrationStatus: 'sandbox',
        customerFields: ['phone'],
        description: 'Pagamento por telemovel via Multicaixa Express.'
    },
    {
        id: 'multicaixa_reference',
        name: 'Pagamento por Referencia Multicaixa',
        provider: 'EMIS',
        type: 'payment_reference',
        currency: 'AOA',
        settlement: 'near_real_time',
        escrowReady: true,
        integrationStatus: 'sandbox',
        customerFields: ['phone', 'email'],
        description: 'Referencia pagavel em ATM, internet banking e canais Multicaixa.'
    },
    {
        id: 'emis_qr',
        name: 'EMIS QR',
        provider: 'EMIS',
        type: 'qr_code',
        currency: 'AOA',
        settlement: 'instant',
        escrowReady: true,
        integrationStatus: 'planned',
        customerFields: ['phone'],
        description: 'Pagamento por QR interoperavel quando disponibilizado pelo adquirente.'
    },
    {
        id: 'unitel_money',
        name: 'Unitel Money',
        provider: 'Unitel',
        type: 'mobile_money',
        currency: 'AOA',
        settlement: 'instant',
        escrowReady: true,
        integrationStatus: 'planned',
        customerFields: ['phone'],
        description: 'Carteira movel usada em Angola para pagamentos e transferencias.'
    },
    {
        id: 'afrimoney',
        name: 'Afrimoney',
        provider: 'Africell',
        type: 'mobile_money',
        currency: 'AOA',
        settlement: 'instant',
        escrowReady: true,
        integrationStatus: 'planned',
        customerFields: ['phone'],
        description: 'Carteira movel Africell para pagamentos locais.'
    },
    {
        id: 'bank_transfer',
        name: 'Transferencia Bancaria',
        provider: 'Bancos Angolanos',
        type: 'bank_transfer',
        currency: 'AOA',
        settlement: 'manual_or_batch',
        escrowReady: true,
        integrationStatus: 'manual',
        customerFields: ['bankName', 'accountHolder', 'ibanOrAccount'],
        description: 'Transferencia para conta de custodia/escrow com reconciliacao.'
    },
    {
        id: 'cash_deposit',
        name: 'Deposito Bancario',
        provider: 'Bancos Angolanos',
        type: 'cash_deposit',
        currency: 'AOA',
        settlement: 'manual',
        escrowReady: true,
        integrationStatus: 'manual',
        customerFields: ['bankName', 'depositSlip'],
        description: 'Deposito presencial validado por comprovativo antes da retencao escrow.'
    }
];

const PAYMENT_METHOD_IDS = ANGOLA_PAYMENT_METHODS.map(method => method.id);

function findPaymentMethod(methodId) {
    return ANGOLA_PAYMENT_METHODS.find(method => method.id === methodId);
}

module.exports = {
    ANGOLA_PAYMENT_METHODS,
    PAYMENT_METHOD_IDS,
    findPaymentMethod
};
