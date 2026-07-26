const users = [
  {
    name: "host",
    email: "host@example.com",
    passwordHash: "hostpassword",
  },
  {
    name: "recipient",
    email: "recipient@example.com",
		passwordHash: "recipientpassword",
  },
];

const uploads = [
  {
    host_email: "host@example.com",
    filename: "host-file.txt", // s3 text will be unique so keep original filename.
    size: 123456,
    s3_key: "uploads/0/unique-key.txt"
  }
];

const recipients = [
  {
    s3_key: "uploads/0/unique-key.txt",
    email: users[1].email,
    status: "pending"
  }
]
