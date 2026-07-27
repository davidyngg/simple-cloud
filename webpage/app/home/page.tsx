import { redirect } from "next/navigation";
import { getSession } from "../lib/session";
import { useState } from "react";

export default async function HomePage() {
  const user = await getSession();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  if (!user) {
    redirect("/");
  }

  return (
    <>
    
    
    {
      <div className="flex flex-col flex-1 items-center justify-center bg-[#783a3a] font-sans">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center gap-6 py-32 px-16 bg-[#783a3a] sm:items-start">
          <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
            <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
              Welcome, {user.name}!
            </h1>
            <p className="max-w-md text-lg leading-8">
              You are logged in as {user.email}.
            </p>
          </div>
          <button className="action-button">
            Upload File
          </button>
          <button className="action-button">
            Check Files
          </button>
        </main>
      </div>
    }
    </>
  );
}
