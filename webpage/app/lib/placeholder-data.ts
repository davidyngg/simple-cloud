const users = [
    {
        id: 0,
        name: "host",
        email: "host@example.com",
    },
    {
        id: 1,
        name: "recipient",
        email: "recipient@example.com"
    },
];

const uploads = [
    {
        id: 0,
        user_id: 0,
        filename: "host-file.txt", // s3 text will be unique so keep original filename.
        size: 123456,
        s3_key: "uploads/0/unique-key.txt"
    }
];

const recipients = [
    {
        id: 1,
        upload_id: 0,
        email: users[1].email,
        status: "pending"
    }
]