import React from "react"

interface ModalProps {
  onClose: () => void;
  onSignup: () => void;
}

export default function SignupModalBox({ onClose, onSignup }: ModalProps) {
	return (
  	<div className="fixed inset-0 z-50 flex justify-end p-12">
    	<div className="modal-box">
				<button
					className="action-button button-round absolute top-6 right-6"
					onClick={onClose}
				>
					X
        </button>
				<button
				className="action-button absolute bottom-6 left-1/2 -translate-x-1/2"
				onClick={onSignup}
				>
					Confirm
				</button>
			</div>
		</div>
	);
}