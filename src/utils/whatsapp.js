const PHONE_NUMBER = '5521998332822';

export const buildBasketMessage = (basket, selectedItems) => {
  const basePrice = Number(basket.basePrice) || 0;
  const activeItems = (basket.defaultItems || []).filter((item) => selectedItems[item.name]);
  const addonsTotal = activeItems.reduce((sum, item) => sum + Number(item.price), 0);
  const total = basePrice + addonsTotal;

  let message = `Olá! Gostaria de encomendar a *${basket.title}*`;
  if (basePrice > 0) {
    message += ` (Valor base: R$ ${basePrice.toFixed(2)})`;
  }
  message += `:\n\n`;

  if (activeItems.length > 0) {
    message += `*Adicionais selecionados:*\n`;
    activeItems.forEach((item) => {
      message += `- ${item.name} (+ R$ ${Number(item.price).toFixed(2)})\n`;
    });
    message += `\n`;
  } else {
    message += `*Sem itens adicionais.*\n\n`;
  }

  message += `*Valor Total Estimado:* R$ ${total.toFixed(2)}\n\nPoderia me confirmar os detalhes do pedido?`;

  return message;
};

export const openWhatsAppOrder = (basket, selectedItems) => {
  const message = buildBasketMessage(basket, selectedItems);
  const encoded = encodeURIComponent(message);

  if (typeof window !== 'undefined') {
    window.open(`https://wa.me/${PHONE_NUMBER}?text=${encoded}`, '_blank');
  }
};