"use client";

import { useEffect, useState } from "react";
import { getMyUploads } from "../lib/actions";
import type { UploadSummary } from "../lib/definitions";

interface ModalProps {
  onClose: () => void;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

export default function StatusModalBox({ onClose }: ModalProps) {
  const [uploads, setUploads] = useState<UploadSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyUploads().then((data) => {
      setUploads(data);
      setLoading(false);
    });
  }, []);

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
          Your Files
        </h1>
        {loading ? (
          <p className="mt-6">Loading...</p>
        ) : uploads.length === 0 ? (
          <p className="mt-6">No files uploaded yet.</p>
        ) : (
          <ul className="mt-6 flex max-h-[70vh] flex-col gap-3 overflow-y-auto">
            {uploads.map((upload) => (
              <li key={upload.s3_key}>
                <button
                  className="text-left hover:underline cursor-pointer"
                  onClick={() => {
                  }}
                >
                  {upload.filename}   [{formatSize(upload.size)}] {" "}
                  [{upload.recipientCount}{" "}
                  {upload.recipientCount === 1 ? "recipient" : "recipients"}]
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
