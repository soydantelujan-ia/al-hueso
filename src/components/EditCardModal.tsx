import { useEffect, useState, type FormEvent } from 'react';
import type { Card, Deck } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface EditCardModalProps {
  card: Card | null;
  decks: Deck[];
  onClose: () => void;
  onSave: (cardId: string, newText: string, newDeckId: string) => void;
}

export function EditCardModal({ card, decks, onClose, onSave }: EditCardModalProps) {
  const [text, setText] = useState('');
  const [deckId, setDeckId] = useState('');

  useEffect(() => {
    if (card) {
      setText(card.text);
      setDeckId(card.deckId);
    }
  }, [card]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!card || !text.trim()) return;
    onSave(card.id, text, deckId);
    onClose();
  };

  return (
    <ModalDialog open={Boolean(card)} onClose={onClose} title="✏️ Editar pregunta">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-card-text" className="block text-xs font-extrabold text-[#4A4139] mb-1.5">
            Texto de la carta
          </label>
          <textarea
            id="edit-card-text"
            rows={4}
            autoFocus
            required
            maxLength={240}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold text-[#2C2621] focus:outline-none focus:border-[#5F8D6B]"
          />
        </div>

        <div>
          <label htmlFor="edit-card-deck" className="block text-xs font-extrabold text-[#4A4139] mb-1.5">
            Categoría / Mazo
          </label>
          <select
            id="edit-card-deck"
            value={deckId}
            onChange={(e) => setDeckId(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold text-[#2C2621] focus:outline-none focus:border-[#5F8D6B]"
          >
            {decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.icon} {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 pt-1">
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
            Guardar cambios
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
