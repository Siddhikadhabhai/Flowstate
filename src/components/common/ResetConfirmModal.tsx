import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Modal } from './Modal';

interface ResetConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  open,
  onClose,
  onConfirm,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reset Demo Data?"
      subtitle="This restores all pre-seeded meals, stock quantities, pickup slots, and orders."
    >
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
        Any new orders created during this demo (such as <strong>CB-101</strong>), stock edits, and
        slot capacity changes will be cleared. The next generated token will reset to{' '}
        <strong>CB-101</strong>.
      </div>
      <div className="mt-5 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <RotateCcw size={15} />
          Reset Data
        </button>
      </div>
    </Modal>
  );
};
