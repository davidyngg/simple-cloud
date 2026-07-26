"use server";

import bcrypt from "bcryptjs";
import { createNewUser, getUserByEmail } from "./dynamodb";
import type { UserPublic } from "./definitions";

export type AuthState = {
    error?: String  // Emails already registered, wrong password, and etc.
    user?: UserPublic
};

export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof name !== "string" || !name.trim()) {
        return { error: "Enter a valid name"};
    }
    if (typeof email !== "string" || !email.includes("@")) {
        return { error: "Enter a valid email" };
    }
    if (typeof password !== "string" || password.length <= 5) {
        return { error: "Enter a password of 5+ characters"};
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        await createNewUser(name.trim(), email.toLowerCase(), passwordHash);
    } catch (err) {
        if ((err as Error).name === "ConditionalCheckFailedException") {
            return { error: "Email already registered" };
        }
        throw err;
    }

    return { user: { name: name.trim(), email: email.toLowerCase() } };
}
