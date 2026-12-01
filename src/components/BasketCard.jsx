import React, { useState } from 'react';
import { MessageCircle, Check } from 'lucide-react';
import { openWhatsAppOrder } from '../utils/whatsapp';

export default function BasketCard({ basket }) {
  const basePrice = Number(basket.basePrice) || 0;

  const [selectedItems, setSelectedItems] = useState(() => {
    const initial = {};
    (basket.defaultItems || []).forEach((item) => {
      initial[item.name] = basePrice === 0;
    });
    return initial;
  });

  const toggleItem = (itemName) => {
    setSelectedItems((prev) => ({
      ...prev,
      [itemName]: !prev[itemName],
    }));
  };

  const calculateTotal = () => {
    const addonsTotal = (basket.defaultItems || []).reduce((acc, item) => {
      return selectedItems[item.name] ? acc + Number(item.price) : acc;
    }, 0);
    return basePrice + addonsTotal;
  };

  const total = calculateTotal();

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-[#EBE3DC] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        <div className="relative h-64 overflow-hidden">
          <img
            src={basket.image}
            alt={basket.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end justify-between p-6">
            <h3 className="text-2xl font-serif text-white font-medium">{basket.title}</h3>
            {basePrice > 0 && (
              <span className="bg-white/95 text-[#5C4033] text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-sm">
                Base: R$ {basePrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            {basePrice > 0 && (
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#8C6D53]">
                Composição Base Inclusa
              </span>
            )}
            <p className="text-[#6B5B52] font-light leading-relaxed">{basket.description}</p>
          </div>

          {basket.defaultItems && basket.defaultItems.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs font-semibold tracking-wider text-[#8C6D53] uppercase block">
                {basePrice > 0 ? 'Deixe ainda mais especial (Adicionais opcionais):' : 'Personalize os itens (Marque/Desmarque):'}
              </span>
              <div className="space-y-2 bg-[#FDFBF7] p-3.5 rounded-2xl border border-[#F0ECE6]">
                {basket.defaultItems.map((item, idx) => {
                  const isChecked = selectedItems[item.name] ?? false;

                  return (
                    <label
                      key={`${basket.id}-${idx}`}
                      className={`flex items-center justify-between cursor-pointer px-3 py-2.5 rounded-xl border transition-all ${
                        isChecked
                          ? 'bg-[#F4EFEA]/80 border-[#D4A373]/50 shadow-2xs'
                          : 'bg-transparent border-transparent hover:bg-[#F4EFEA]/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleItem(item.name)}
                          className="w-4 h-4 accent-[#D4A373] rounded cursor-pointer"
                        />
                        <span className={`text-sm transition-colors ${isChecked ? 'text-[#2C221E] font-medium' : 'text-[#6B5B52]'}`}>
                          {item.name}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-medium inline-flex items-center gap-1 ${
                          isChecked ? 'text-[#5C4033] font-semibold' : 'text-[#8C6D53]'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 text-[#D4A373]" />}
                        + R$ {Number(item.price).toFixed(2)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 sm:p-8 pt-4 flex items-center justify-between border-t border-[#F0ECE6] mt-6">
        <div>
          <span className="text-xs text-[#8C6D53] block uppercase tracking-wider">
            {basePrice > 0 ? 'Valor Total (Base + Adicionais)' : 'Valor Estimado'}
          </span>
          <span className="text-2xl font-serif font-bold text-[#5C4033]">R$ {total.toFixed(2)}</span>
        </div>
        <button
          onClick={() => openWhatsAppOrder(basket, selectedItems)}
          className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-6 py-3 rounded-full text-sm font-medium transition-all shadow-sm hover:shadow cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          Montar Pedido
        </button>
      </div>
    </div>
  );
}