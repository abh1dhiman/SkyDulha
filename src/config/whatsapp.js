export const WHATSAPP_BUSINESS_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')

export const isWhatsAppConfigured = /^\d{8,15}$/.test(WHATSAPP_BUSINESS_NUMBER)
