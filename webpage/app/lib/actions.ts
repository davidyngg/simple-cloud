"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createNewUser, getUserByEmail } from "./dynamodb";
import { createSession, destroySession } from "./session";

export type AuthState = {
    error?: string  // Emails already registered, wrong password, and etc.
};

export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");

    // Make sure fields are valid
    if (typeof name !== "string" || !name.trim()) {
        return { error: "Enter a valid name"};
    }
    if (typeof email !== "string" || !email.includes("@")) {
        return { error: "Enter a valid email" };
    }
    if (typeof password !== "string" || password.length <= 5) {
        return { error: "Enter a password of 5+ characters"};
    }

    // Hash the password for storage
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        await createNewUser(name.trim(), email.toLowerCase(), passwordHash);
    } catch (err) {
        if ((err as Error).name === "ConditionalCheckFailedException") {
            return { error: "Email already registered" };
        }
        throw err;
    }

    // Log the new user in and send them home.
    await createSession({ name: name.trim(), email: email.toLowerCase() });
    redirect("/home");
}

export async function login(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
        return { error: "Enter your email and password" };
    }

    // Retreive user's information
    const record = await getUserByEmail(email.toLowerCase());
    const match = record && (await bcrypt.compare(password, record.passwordHash));

    if (!match) {
        return { error: "Invalid email or password" };
    }

    await createSession({ name: record.name, email: record.email });
    redirect("/home");
}

export async function logout() {
    await destroySession();
    redirect("/");
}
