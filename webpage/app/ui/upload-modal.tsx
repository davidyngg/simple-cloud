"use client";

import { useEffect, useState } from "react";
import { createUpload } from "../lib/actions";

interface ModalProps {
  onClose: () => void;
  onUploaded: () => void;
}

export default function UploadModalBox({ onClose, onUploaded }: ModalProps) {
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  // After a successful upload, show the success screen, then move on.
  useEffect(() => {
    if (!uploaded) return;
    const timer = setTimeout(onUploaded, 3000);
    return () => clearTimeout(timer);
  }, [uploaded, onUploaded]);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsPending(true);

    try {
      const formData = new FormData(e.currentTarget);
      const file = formData.get("file") as File | null;
      if (!file || file.size === 0) {
        setError("Choose a file to upload");
        return;
      }

      // File data should not be sent through server action or large uploads
      // will fail, so only send the meta data.
      formData.delete("file");  // Remove the large file from form.
      formData.set("filename", file.name);
      formData.set("size", String(file.size));
      formData.set("contentType", file.type || "application/octet-stream");

      // Server validates, writes metadata, returns pre-signed URL.
      const result = await createUpload(formData);
      if (result.error || !result.url || !result.key) {
        setError(result.error ?? "Something went wrong, try again");
        return;
      }

      // PUT the file straight to S3.
      const put = await fetch(result.url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "application/octet-stream" },
      });
      if (!put.ok) {
        setError("Upload to storage failed");
        return;
      }

      // The S3 event fires the Lambda, which emails the recipients.
      setUploaded(true);
    } catch {
      setError("Something went wrong, try again");
    } finally {
      setIsPending(false);
    }
  }

  if (uploaded) {
    return (
      <div className="fixed inset-0 z-50 flex justify-end p-12 pointer-events-none">
        <div className="modal-box pointer-events-auto">
          <button
            className="action-button button-round absolute top-6 right-6"
            onClick={onClose}
          >
            X
          </button>
          <div className="flex flex-col items-center gap-4 mt-16 text-center">
            <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
              Upload successful!
            </h1>
            <p className="max-w-md text-lg leading-8">
              Your recipients will receive an email with a download link.
            </p>
          </div>
        </div>
      </div>
    );
  }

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
        <form id="upload-form" className="flex flex-col gap-6 mt-4" onSubmit={handleSubmit} autoComplete="off">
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
            {error && (
              <p className="text-red-400 text-sm self-center">{error}</p>
            )}
            <button
              className="action-button self-center top-12"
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
