"use client";

import React, { useActionState, useEffect } from "react"
import { signup, type AuthState } from "../lib/actions"

interface ModalProps {
  onClose: () => void;
  onSignup: () => void;
}

const initialState: AuthState = {};

export default function SignupModalBox({ onClose, onSignup }: ModalProps) {
  const [state, formAction, isPending] = useActionState(signup, initialState);

  useEffect(() => {
    if (state.user) {
      onSignup();
    }
  }, [state.user, onSignup]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end p-12 pointer-events-none">
      <div className="modal-box pointer-events-auto">
        <button
          className="action-button button-round absolute top-6 right-6"
          onClick={onClose}
        >
          X
        </button>
				<h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
          Signup
        </h1>
        <form className="modal-form" action={formAction}>
          <div className="field">
            <input
              className="input-field"
              type="text"
              name="name"
              placeholder="Name"
            />
          </div>
          <div className="field">
            <input
              className="input-field"
              type="email"
              name="email"
              placeholder="Email"
            />
          </div>
          <div className="field">
            <input
              className="input-field"
              type="password"
              name="password"
              placeholder="Password"
            />
          </div>
          {state.error && (
            <p className="text-red-400 text-sm self-center">{state.error}</p>
          )}
          <button
            className="action-button self-center"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "..." : "Confirm"}
          </button>
        </form>
      </div>
    </div>
  );
}
