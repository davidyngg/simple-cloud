"use client";

import { useState } from "react";

interface ModalProps {
  onClose: () => void;
}

export default function UploadModalBox({ onClose }: ModalProps) {
  const [fileName, setFileName] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex justify-end p-12 pointer-events-none">
      <div className="modal-box pointer-events-auto">
        <button
          className="action-button button-round absolute top-6 right-6"
          onClick={onClose}
        >
          X
        </button>
        <div>
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Upload File
          </h1>
          <input
          id="file-upload"
          type="file"
          name="file"
          form="upload-form"
          className="hidden"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          />
          <div className="mt-12 flex items-center gap-4">
            <label htmlFor="file-upload" className="action-button">
              Choose File
            </label>
            {fileName && <p className="text-sm truncate min-w-0"><b>File: </b>{fileName}</p>}
          </div>
        </div>
        <p className="relative max-w-md text-lg leading-8 mt-6">
          Enter recipient emails:
        </p>
        <form className="flex flex-col gap-6 mt-4">
            <div className="field">
              <input
                className="input-field"
                type="email"
                name="recipient1"
                placeholder="Recipient 1"
              />
            </div>
            <div className="field">
              <input
                className="input-field"
                type="email"
                name="recipient2"
                placeholder="Recipient 2"
              />
            </div>
            <div className="field">
              <input
                className="input-field"
                type="email"
                name="recipient3"
                placeholder="Recipient 3"
              />
            </div>
            <div className="field">
              <input
                className="input-field"
                type="email"
                name="recipient4"
                placeholder="Recipient 4"
              />
            </div>
            <div className="field">
              <input
                className="input-field"
                type="email"
                name="recipient5"
                placeholder="Recipient 5"
              />
            </div>
            <button
              className="action-button self-center"
              type="submit"
            >
              Confirm
            </button>
        </form>
      </div>
    </div>
  );
}
