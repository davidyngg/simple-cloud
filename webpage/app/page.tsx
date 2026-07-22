"use client";

import {useState} from "react";
import ModalBox from "./ui/login-modal"

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
    {!loggedIn && loginOpen && (
      <ModalBox
        onClose={() => setLoginOpen(false)}
        onLogin={() => {
          setLoggedIn(true);
          setLoginOpen(false);
        }}
      />
    )}
      {
      <div className="flex flex-col flex-1 items-center justify-center bg-[#783a3a] font-sans">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center gap-6 py-32 px-16 bg-[#783a3a] sm:items-start">
          <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
            <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
              Welcome to a pretty simple cloud file service.
            </h1>
            <p className="max-w-md text-lg leading-8">
              Share a file with up to 5 emails.
            </p>
          </div>
          <div className="flex items-center gap-4 font-medium">
            <button
            className="action-button"
            onClick={() => {
              if (loggedIn) {
                setLoggedIn(false);
              } else {
                setLoginOpen(true);
              }
            }}
            >
              {loggedIn ? "Log Out" : "Log In"}
            </button>
            {loggedIn && <span>Logged in email: someemail@example.com</span>}
          </div>
          <div className="flex flex-col gap-4 text-base font-medium">
            <a
              className="action-button"
              href=""
              rel="noopener noreferrer"
            >
              Upload File
            </a>
          </div>
          <div className="flex flex-col text-base font-medium">
            <a
              className="action-button"
              href=""
              rel="noopener noreferrer"
              >
              View File Status
            </a>
          </div>
        </main>
      </div>
      }
    </>
  );
}
