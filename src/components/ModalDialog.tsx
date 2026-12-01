import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  lightDismiss?: boolean;
}

export function ModalDialog({
  open,
  onClose,
  title,
  children,
  lightDismiss = true,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback de light-dismiss para navegadores sin soporte nativo de closedby="any" (ej. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !lightDismiss) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (dialog.open) pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dialog.open && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [lightDismiss]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="ah-dialog"
      {...({ closedby: lightDismiss ? 'any' : 'closerequest' } as Record<string, string>)}
      onClose={() => {
        const dialog = dialogRef.current;
        if (dialog) dialog.returnValue = '';
        onClose();
      }}
    >
      <div className="flex flex-col max-h-[88dvh]">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 border-b border-[#EFE3D2]">
          <h1 id={titleId} className="text-lg font-extrabold text-[#2C2621] leading-tight">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="w-9 h-9 rounded-full bg-[#F5EBD9] hover:bg-[#EBDDCA] active:scale-95 flex items-center justify-center text-[#5A5047] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
}
