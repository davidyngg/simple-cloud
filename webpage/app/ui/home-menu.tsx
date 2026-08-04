"use client";

import { useState } from "react";
import { logout } from "../lib/actions";
import type { UserPublic } from "../lib/definitions";
import UploadModalBox from "./upload-modal";
import StatusModalBox from "./status-modal";

export default function HomeMenu({ user }: { user: UserPublic }) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  return (
    <>
      {uploadOpen && (
        <UploadModalBox
          onClose={() => setUploadOpen(false)}
          onUploaded={() => {
            setUploadOpen(false);
            setStatusOpen(true);
          }}
        />
      )}

      {statusOpen && (
        <StatusModalBox onClose={() => setStatusOpen(false)} />
      )}

      <div className="flex flex-col flex-1 items-center justify-center bg-[#783a3a] font-sans">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center gap-6 py-32 px-16 bg-[#783a3a] sm:items-start">
          <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
            <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
              Welcome, {user.name}!
            </h1>
            <p className="max-w-md text-lg leading-8">
              You are logged in as <b>{user.email}</b>
            </p>
            <button
              className="text-sm underline cursor-pointer -mt-4"
              onClick={() => logout()}
            >
              Log out
            </button>
          </div>
          <button
            className="action-button"
            onClick={() => {
              if (uploadOpen) {
                setUploadOpen(false)
              } else {
                setStatusOpen(false)
                setUploadOpen(true);
              }
            }}
          >
            Upload File
          </button>
          <button
            className="action-button"
            onClick={() => {
              if (statusOpen) {
                setStatusOpen(false)
              } else {
                setUploadOpen(false)
                setStatusOpen(true);
              }
            }}
          >
            Check Files
          </button>
        </main>
      </div>
    </>
  );
}
