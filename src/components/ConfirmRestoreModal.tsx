import { ModalDialog } from './ModalDialog';

interface ConfirmRestoreModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmRestoreModal({ open, onClose, onConfirm }: ConfirmRestoreModalProps) {
  return (
    <ModalDialog open={open} onClose={onClose} title="Restaurar cartas originales">
      <div className="space-y-4">
        <p className="text-sm font-semibold text-[#4A4139] leading-relaxed">
          ¿Querés borrar tus mazos personalizados, preguntas agregadas y ediciones manuales para
          volver únicamente a los mazos oficiales?
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="flex-1 h-11 rounded-xl bg-[#F2E6D3] hover:bg-[#E7D8C0] text-[#2C2621] text-sm font-extrabold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 h-11 rounded-xl bg-[#B94A32] hover:bg-[#9E3D28] text-white text-sm font-black"
          >
            Sí, restaurar
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
