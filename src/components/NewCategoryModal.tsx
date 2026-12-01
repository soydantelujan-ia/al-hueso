import { useState, type FormEvent } from 'react';
import { CUSTOM_DECK_ICONS, DECK_COLOR_LIST } from '../config/theme';
import type { DeckColor } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface NewCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, icon: string, color: DeckColor) => void;
}

export function NewCategoryModal({ open, onClose, onSave }: NewCategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🎯');
  const [color, setColor] = useState<DeckColor>('sage');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name, icon, color);
    setName('');
    setIcon('🎯');
    setColor('sage');
    onClose();
  };

  return (
    <ModalDialog open={open} onClose={onClose} title="Crear mazo personalizado">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="cat-name" className="block text-xs font-extrabold text-[#4A4139] mb-1.5">
            Nombre del mazo
          </label>
          <input
            id="cat-name"
            type="text"
            autoFocus
            required
            maxLength={32}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre (ej: Fútbol, Laburo, Viajes...)"
            className="w-full h-11 px-3.5 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold text-[#2C2621] focus:outline-none focus:border-[#5F8D6B]"
          />
        </div>

        <div>
          <div className="text-xs font-extrabold text-[#4A4139] mb-1.5">Elegí un ícono</div>
          <div className="flex flex-wrap gap-2">
            {CUSTOM_DECK_ICONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setIcon(item)}
                className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 transition ${
                  icon === item
                    ? 'border-[#5F8D6B] bg-[#E9F3EC] scale-105'
                    : 'border-[#E5D7C3] bg-[#FAF3E8]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-extrabold text-[#4A4139] mb-1.5">Color de tarjeta</div>
          <div className="grid grid-cols-2 gap-2">
            {DECK_COLOR_LIST.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                className={`px-3 py-2 rounded-xl border-2 text-xs font-extrabold flex items-center gap-2 transition ${
                  color === c.id
                    ? `${c.borderActive} ${c.cardBgActive} text-[#2C2621]`
                    : 'border-[#E5D7C3] bg-[#FAF3E8] text-[#5A5047]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: c.swatch }}
                />
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl bg-[#F2E6D3] text-[#4A4139] text-sm font-extrabold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 h-11 rounded-xl bg-[#5F8D6B] hover:bg-[#4F7B5B] text-white text-sm font-black"
          >
            Guardar mazo
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
