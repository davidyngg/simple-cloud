# Simple Cloud Service Web Application

## Setup
1. Install [Node.js](https://nodejs.org/en/download)
2. Run in terminal:

    ```
    npm install -g pnpm
    cd webpage
    ```
4. Create .env.local and configure AWS credentials:

    ```
    AWS_REGION=
    DYNAMO_USERS_TABLE=
    SESSION_SECRET=
    S3_BUCKET_NAME=
    SES_FROM_EMAIL=
    ```
5. Run the server for the webpage:

    `npm run dev`


## References
- https://nextjs.org/learn/dashboard-app/getting-started
- https://neumorphism.io/#783a3a
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition
- https://dev.to/theedgebreaker/creating-a-simple-modal-component-in-react-with-typescript-for-beginners-42ac
- https://medium.com/@itsuki.enjoy/dynamo-db-with-next-js-ea24b0cf78a4
    <details>
    <summary>(KIMI K3) Prompt: How do I write the actions.ts file?</summary>
    <br>
    Here's the whole thing, piece by piece. First, `actions.ts` needs a way to *read* users, so add this to your `dynamodb.ts` (same file as `createNewUser`, keeping the layering you set up):

    ```ts
    export const getUserByEmail = async (email: string) => {
    const command = new GetCommand({
        TableName: TABLE_NAME,
        Key: { email },
    })
    const response = await docClient.send(command)
    return response.Item as UserRecord | undefined
    }
    ```

    Then `app/lib/actions.ts` — the middle layer. It knows about forms and bcrypt, but no SQL-of-DynamoDB details; it delegates those to your file:

    ```ts
    "use server";

    import bcrypt from "bcryptjs";
    import { createNewUser, getUserByEmail } from "./dynamodb";
    import type { UserPublic } from "./definitions";

    export type AuthState = {
    error?: string;
    user?: UserPublic;
    };

    export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string"
        || !name.trim() || !email.includes("@") || password.length < 8) {
        return { error: "Enter a name, a valid email, and a password of 8+ characters." };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        await createNewUser(name.trim(), email.toLowerCase(), passwordHash);
    } catch (err) {
        if ((err as Error).name === "ConditionalCheckFailedException") {
        return { error: "That email is already registered." };
        }
        throw err;
    }

    return { user: { name: name.trim(), email: email.toLowerCase() } };
    }

    export async function login(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
        return { error: "Enter your email and password." };
    }

    const record = await getUserByEmail(email.toLowerCase());
    const match = record && (await bcrypt.compare(password, record.passwordHash));

    if (!match) {
        return { error: "Invalid email or password." };
    }

    return { user: { name: record.name, email: record.email } };
    }
    ```

    **Rules that make this work:**

    1. **`"use server"` must be the first line.** It turns every export into an RPC endpoint the client can call. Only `async` functions may be exported (type exports like `AuthState` are fine — they're erased at compile time).
    2. **The `(prevState, formData)` signature** is what React 19's `useActionState` hook expects — `prevState` is whatever the action returned last time. You don't use it here, but it has to be there.
    3. **`formData.get()` returns `FormDataEntryValue | null`** — it could be a `File` or missing. Never trust it; narrow to `string` and validate before touching the database.
    4. **Only return serializable plain objects** — and never the `UserRecord`. Notice `login` builds a fresh `{ name, email }` rather than returning `record`; that guarantees `passwordHash` can't leak to the browser.
    5. **One generic login error** — "Invalid email or password" for both unknown email and wrong password, so the endpoint can't be used to probe which emails are registered.
    6. **The `ConditionalCheckFailedException` catch only works if you added `ConditionExpression: "attribute_not_exists(email)"`** to your `PutCommand` from last step — that's the dependency between the two files.

    Wiring the modal is then just: `const [state, formAction, pending] = useActionState(signup, {})`, swap `onSubmit` for `action={formAction}` on the `<form>`, render `{state.error}`, and call `onSignup()` when `state.user` appears.

    Want me to write these two changes into the files and do the modal wiring, or are you taking it from here?
    </details>

- https://nextjs.org/docs/app/guides/authentication
- https://ssojet.com/hashing/argon2-in-nodejs#hashing-passwords
- https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#argon2id
- https://repost.aws/knowledge-center/lambda-send-email-ses