"use client";

interface ModalProps {
  onClose: () => void;
}

export default function UploadModalBox({ onClose }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end p-12 pointer-events-none">
      <div className="modal-box pointer-events-auto">
        <button
          className="action-button button-round absolute top-6 right-6"
          onClick={onClose}
        >
          X
        </button>
      </div>
    </div>
  );
}
