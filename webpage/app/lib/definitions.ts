export type User = {
    id: number;
    name: string;
    email: string;
};

export type Upload = {
    id: number;
    user_id: number;
    filename: string;
    size: bigint;
    s3_key: string;
};

export type Recipient = {
    id: number;
    upload_id: number;
    email: string;
    status: "pending" | "sent" | "failed" ;
};