import 'server-only'
import { cookies } from "next/headers";
import type { UserPublic } from "./definitions";
import { SignJWT, jwtVerify } from 'jose'

const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 1 week, in seconds
const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

export async function encrypt(payload: UserPublic) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}

export async function decrypt(session: string | undefined = '') {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch (error) {
    console.log('Failed to verify session')
  }
}

// Stores the logged-in user in an httpOnly cookie.
export async function createSession(user: UserPublic) {
    const session = await encrypt(user);
    const cookieStore = await cookies();

    cookieStore.set('session', session, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
    });
}

export async function getSession(): Promise<UserPublic | null> {
    const cookieStore = await cookies();
    const session = cookieStore.get('session')?.value;
    if (!session) return null;
    const payload = await decrypt(session);
    return payload ? (payload as UserPublic) : null;
}

export async function destroySession() {
    const cookieStore = await cookies();
    cookieStore.delete('session');
}
