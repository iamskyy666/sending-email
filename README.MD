![alt text](image.png)
![alt text](image-1.png)

# 1. Why do we need emails in a web application? 🟢📧

In a modern web application, email is not just for communication. It is an important security and business feature.

We commonly send emails for:

* User registration verification
* Welcome emails
* Password reset links
* Email address change confirmation
* Two-factor authentication (2FA)
* Order confirmations
* Invoices and receipts
* Newsletters
* Notifications

For example:

```text
User registers

↓

Backend creates account

↓

Backend sends verification email

↓

User clicks link

↓

Account becomes verified
```

Without email, we cannot easily prove that the email address belongs to the user.

---

# 2. Who actually sends the email?

This is a common misunderstanding.

Our Node.js application:

```text
DOES NOT send emails directly.
```

Instead:

```text
Our Express Server

↓

Email Provider

↓

Internet Mail Servers

↓

Recipient Inbox
```

The email provider may be:

* Gmail SMTP
* Outlook SMTP
* Zoho SMTP
* Mailgun
* SendGrid
* Amazon SES
* Resend
* Postmark

Our server simply asks:

> "Please deliver this email for us."

---

# 3. Two major ways to send emails

In Node.js we usually have:

### Method 1

SMTP

using:

```text
nodemailer
```

---

### Method 2

Email APIs

using:

```text
@sendgrid/mail
```

or:

```text
resend
```

or:

```text
mailgun
```

---

# PART I : SMTP

---

## What is SMTP?

SMTP means:

```text
Simple Mail Transfer Protocol
```

This is the protocol responsible for sending emails on the Internet.

Imagine:

```text
HTTP → Web pages

SMTP → Emails
```

---

When we send:

```text
john@example.com

↓

alice@gmail.com
```

SMTP servers transfer the email between mail servers.

---

# How SMTP works

Suppose we send:

```text
Welcome Skyy!
```

The flow:

```text
Express App

↓

Nodemailer

↓

SMTP Server (gmail)

↓

Google Mail Server

↓

Recipient Inbox
```

---

# Why do we need Nodemailer?

SMTP is complicated.

It requires:

```text
HELO

AUTH

MAIL FROM

RCPT TO

DATA

QUIT
```

Nodemailer hides all of this.

We simply write:

```js
sendMail({...})
```

Nodemailer handles the SMTP conversation.

---

# The Transporter

The central object is:

```js
const transporter
```

Think of it as:

```text
Email Client

like

Gmail App

or

Outlook
```

It knows:

```text
Which SMTP server?

Which port?

Username?

Password?

TLS or SSL?
```

---

Example:

```text
smtp.gmail.com

port: 465

user: myemail@gmail.com

password: app-password
```

---

# TLS and SSL

Emails travel through networks.

Without encryption:

```text
Hello John

Password: 123456
```

could be intercepted.

So SMTP uses:

```text
TLS

Transport Layer Security
```

for:

```text
Encryption

Authentication

Integrity
```

---

# SMTP Ports

We commonly use:

```text
25

Old SMTP

587

TLS

465

SSL
```

Most providers use:

```text
587

or

465
```

---

# Gmail and App Passwords

Google blocks:

```text
email + account password
```

for security reasons.

So we create:

```text
App Password
```

Example:

```text
Google Account

↓

Security

↓

2FA

↓

App Password

↓

16 character password
```

Then:

```text
Nodemailer

↓

smtp.gmail.com

↓

app password
```

---

# PART II : SendGrid

---

Our package:

```text
@sendgrid/mail
```

This is different.

We don't use SMTP.

Instead:

```text
HTTP API
```

---

The flow becomes:

```text
Express

↓

SendGrid SDK

↓

HTTPS Request

↓

SendGrid Servers

↓

Recipient Inbox
```

---

# Why is SendGrid better?

SMTP is old.

SendGrid offers:

### Analytics

```text
Delivered

Opened

Clicked

Bounced
```

---

### Templates

We can create:

```text
Welcome Email

Reset Password

Invoice
```

inside SendGrid dashboard.

---

### Large scale

SMTP:

```text
few hundred emails
```

SendGrid:

```text
millions
```

---

# API Key

SMTP uses:

```text
username

password
```

SendGrid uses:

```text
API KEY
```

Example:

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
```

---

# Email Object

Regardless of provider, emails contain:

```text
From

To

Subject

Text

HTML
```

Example:

```text
FROM:

noreply@ourapp.com

TO:

skyy@gmail.com

SUBJECT:

Verify Email

BODY:

Please click the link
```

---

# Plain Text vs HTML

Plain text:

```text
Hello Skyy

Welcome to our website
```

---

HTML:

```html
<h1>Hello Skyy</h1>

<p>Welcome to our website</p>

<a href="#">Verify Account</a>
```

Modern emails are almost always:

```text
HTML emails
```

---

# Password Reset Emails

This is the most common use case.

Flow:

```text
Forgot Password

↓

User enters email

↓

Generate random token

↓

Save hashed token

↓

Send email:

https://ourapp/reset-password?token=abc123

↓

User clicks link

↓

Verify token

↓

Allow password change
```

---

# Why do we hash the reset token?

Suppose database leaks.

If token stored:

```text
abc123
```

Attacker can reset accounts.

Instead:

```text
hash(abc123)
```

Store:

```text
983hf834hf834h
```

User clicks:

```text
abc123
```

Backend hashes:

```text
hash(abc123)
```

Compare hashes.

This is exactly like password hashing.

---

# Email Verification Flow

Register:

```text
Email

Password

↓

Create User

verified=false

↓

Generate verification token

↓

Send email

↓

Click link

↓

verified=true
```

---

# Why not verify immediately?

Because anyone could register:

```text
elon@tesla.com
```

without owning that email.

Verification proves:

```text
The user owns the mailbox.
```

---

# Rate Limiting Email Endpoints

Our package:

```text
express-rate-limit
```

is extremely important.

Without it:

```text
POST /forgot-password
```

could be abused:

```text
10000 requests

↓

10000 emails

↓

Spam attack
```

Rate limiting prevents this.

---

# Security Considerations

When sending emails we must:

### Never expose API Keys

```env
SENDGRID_API_KEY=xxxx
```

Never:

```js
const key = "xxxx";
```

inside GitHub.

---

### Use HTML sanitization

If users provide:

```html
<script>alert()</script>
```

we must sanitize it.

---

### Use HTTPS

Never send:

```text
reset token
```

through:

```text
http://
```

Always:

```text
https://
```

---

# Modern Architecture

A production application often looks like:

```text
User registers

↓

Express API

↓

MongoDB stores user

↓

Generate verification token

↓

Queue email job

↓

Redis Queue

↓

Email Worker

↓

SendGrid

↓

Inbox
```

Notice:

```text
API does NOT wait

for email sending
```

because email delivery may take time.

Workers send emails in the background.

---

# In modern Node.js applications, what do we usually choose?

For learning:

```text
Nodemailer + Gmail SMTP
```

For production:

```text
SendGrid

or

Resend

or

Amazon SES

or

Postmark
```

because they provide:

* Better deliverability
* Analytics
* Templates
* Queues
* High sending limits
* Bounce tracking
* Spam protection

This is why our project includes **both** `nodemailer` and `@sendgrid/mail`: one demonstrates the traditional SMTP approach, while the other demonstrates the modern Email API approach used in professional applications.

# Nodemailer in Depth — Explanation 🔵📩

Nodemailer is one of the most important libraries in the Node.js ecosystem for sending emails. Before writing any code, let's understand **what it is, why it exists, and how it works internally**.

---

# 1. What is Nodemailer?

**Nodemailer is a Node.js library that allows our applications to send emails.**

Think of it as:

```text
axios          -> sends HTTP requests

mongoose       -> talks to MongoDB

jsonwebtoken   -> creates JWTs

nodemailer     -> sends emails
```

But Nodemailer does **not** deliver emails directly to inboxes.

Instead:

```text
Our Express App

↓

Nodemailer

↓

SMTP Server

↓

Recipient Mail Server

↓

Inbox
```

---

# 2. Why do we need Nodemailer?

Imagine we want to send:

```text
Welcome to our app!
```

Without Nodemailer we would need to implement:

```text
SMTP commands

HELO

AUTH

MAIL FROM

RCPT TO

DATA

QUIT
```

and:

* Authentication
* TLS encryption
* MIME formatting
* Attachments
* HTML emails
* Encoding

This would be extremely difficult.

Nodemailer does all of this for us.

---

# 3. What exactly is SMTP?

SMTP means:

```text
Simple Mail Transfer Protocol
```

It is the protocol responsible for sending emails.

Like:

```text
HTTP -> Websites

SMTP -> Emails
```

When we send:

```text
john@gmail.com

↓

alice@yahoo.com
```

SMTP servers communicate with each other.

---

# 4. Real World Flow

Suppose we register:

```text
Name: Skyy

Email: skyy@gmail.com
```

Backend:

```text
Create user

↓

Generate verification token

↓

Send email

↓

User clicks verification link

↓

Account becomes verified
```

The email part:

```text
Express

↓

Nodemailer

↓

smtp.gmail.com

↓

Google Mail Servers

↓

Recipient Inbox
```

---

# 5. The Transporter

The heart of Nodemailer is:

```js
const transporter
```

Think of it as:

```text
A Post Office Employee
```

It knows:

```text
Which SMTP server?

Which port?

Username?

Password?

SSL or TLS?
```

---

Example:

```text
SMTP Server:

smtp.gmail.com

Port:

465

Username:

abc@gmail.com

Password:

App Password
```

---

# 6. Why not use our Gmail password?

Google does not allow:

```text
username

password
```

for applications anymore.

Because:

```text
If app leaks

↓

Entire Gmail account compromised
```

Instead:

Google gives:

```text
App Password
```

which:

* works only for applications
* can be revoked
* is separate from account password

---

# 7. TLS and SSL

Suppose we send:

```text
Reset Password

Token: abc123
```

If sent without encryption:

```text
Internet

↓

Anyone can read it
```

Dangerous.

Therefore SMTP uses:

```text
TLS

Transport Layer Security
```

for:

```text
Encryption

Authentication

Integrity
```

---

# 8. SMTP Ports

We commonly see:

```text
25

Traditional SMTP

587

SMTP + TLS

465

SMTP + SSL
```

Most providers use:

```text
465

or

587
```

---

# 9. What is an Email internally?

We see:

```text
Hello Skyy
```

But internally an email is:

```text
From

To

Subject

Headers

Text Body

HTML Body

Attachments

Metadata
```

---

Example:

```text
From:

noreply@ourapp.com


To:

skyy@gmail.com


Subject:

Welcome


Text:

Welcome Skyy


HTML:

<h1>Welcome Skyy</h1>
```

---

# 10. MIME

This is a very important concept.

MIME means:

```text
Multipurpose Internet Mail Extensions
```

It allows emails to contain:

```text
Text

HTML

Images

PDF

Audio

Videos

Attachments
```

Without MIME:

```text
Only plain text emails.
```

---

Example:

```text
Email

|

|-- text/plain

|-- text/html

|-- attachment.pdf

|-- image.jpg
```

Nodemailer creates these MIME structures automatically.

---

# 11. Plain Text vs HTML

Plain text:

```text
Hello Skyy

Welcome to our website
```

---

HTML:

```html
<h1>Hello Skyy</h1>

<p>Welcome to our website</p>

<a href="#">Verify Email</a>
```

Modern emails are almost always:

```text
HTML Emails
```

because:

* better design
* buttons
* images
* branding

---

# 12. Attachments

Nodemailer can attach:

```text
PDF

Images

CSV

Excel

ZIP

Text files
```

---

Example:

```text
Invoice

↓

invoice.pdf

↓

Attach

↓

Send email
```

---

Internally:

```text
Email

|

|--- Body

|

|--- invoice.pdf

|

|--- logo.png
```

---

# 13. Email Verification System

Very common.

Flow:

```text
Register

↓

Create User

verified = false

↓

Generate token

↓

Send email

↓

User clicks link

↓

Verify token

↓

verified = true
```

---

Why?

Because:

```text
Anyone can type:

elon@tesla.com
```

But:

```text
Only Elon owns the inbox.
```

Verification proves ownership.

---

# 14. Password Reset Emails

Flow:

```text
Forgot Password

↓

Enter email

↓

Generate random token

↓

Hash token

↓

Save hashed token

↓

Send email

↓

Click link

↓

Reset password
```

---

# Why hash reset tokens?

Suppose database leaks:

Bad:

```text
resetToken:

abc123
```

Attacker:

```text
Uses token

↓

Resets password
```

---

Better:

Store:

```text
SHA256(abc123)

↓

8af834834a...
```

Only hash stored.

Safer.

---

# 15. Why emails sometimes go to Spam?

Because providers check:

---

### SPF

```text
Is this server allowed

to send emails

for this domain?
```

---

### DKIM

```text
Was the email modified?

Was it signed properly?
```

---

### DMARC

```text
What to do

if SPF or DKIM fail?
```

---

Without these:

```text
Inbox

↓

Spam folder
```

---

# 16. Problems with Gmail SMTP

Gmail is fine for learning.

But:

```text
Daily limits

Spam filters

Slow delivery

No analytics

No templates
```

---

Therefore production apps use:

```text
SendGrid

Amazon SES

Postmark

Resend

Mailgun
```

---

# 17. What happens internally when we call sendMail?

Suppose:

```text
sendMail({
to:'skyy@gmail.com'
})
```

Internally:

```text
Create MIME Message

↓

Open SMTP Connection

↓

TLS Handshake

↓

Authenticate

↓

MAIL FROM

↓

RCPT TO

↓

DATA

↓

Send email content

↓

QUIT

↓

Connection closed
```

---

# 18. Can we send emails synchronously?

We can.

But we usually don't.

Bad:

```text
User Registers

↓

Wait 4 seconds

↓

Email sends

↓

Response returned
```

---

Better:

```text
User Registers

↓

Save User

↓

Add Email Job

↓

Respond immediately

↓

Background Worker

↓

Send Email
```

---

Using:

```text
BullMQ

Redis

Queues

Workers
```

---

# 19. Modern Architecture

Large applications usually:

```text
Express API

↓

MongoDB

↓

Create Email Job

↓

Redis Queue

↓

Email Worker

↓

Nodemailer

↓

SMTP Server

↓

Inbox
```

The API stays fast.

Email sending happens separately.

---

# 20. Is Nodemailer still relevant in 2026?

Absolutely.

We still use Nodemailer:

* Gmail SMTP
* Outlook SMTP
* Zoho SMTP
* Internal company mail servers
* Custom SMTP servers
* Development environments
* Testing email flows

However, for large production systems, we often prefer:

```text
Resend

SendGrid

Amazon SES

Postmark
```

because they provide:

* Better deliverability
* Analytics
* Templates
* Event tracking
* Bounce handling
* Higher sending limits

But understanding **Nodemailer first is extremely important**, because it teaches us the fundamental architecture of how emails are sent over the Internet, regardless of which provider we eventually use.

--- 

# Sendgrid Vs Ethereal 🔵🔴

**SendGrid** and **Ethereal** serve completely different purposes, even though both are used while working with emails in Node.js.

Think of them like this:

```text
Ethereal  -> Fake Post Office (for development)

SendGrid  -> Real Post Office (for production)
```

---

# 1. What is Ethereal?

**Ethereal Email** is a fake SMTP service created specifically for developers.

It does **not send real emails**.

Instead:

```text
Node.js App

↓

Nodemailer

↓

Ethereal SMTP

↓

Fake Inbox

↓

Preview Email in Browser
```

The email never reaches Gmail, Outlook, or Yahoo.

---

## Why do we need Ethereal?

Imagine we are developing:

```text
Forgot Password

↓

Send Reset Email
```

If we use Gmail:

```text
Test 1 -> Gmail

Test 2 -> Gmail

Test 3 -> Gmail

...

100 tests
```

Our inbox becomes a mess.

---

Instead:

```text
Test 1

↓

Ethereal Inbox

↓

Preview Email

↓

Delete automatically
```

Much cleaner.

---

# Example

We send:

```text
To:

skyy@gmail.com

Subject:

Reset Password
```

With Ethereal:

```text
Nobody receives it.

Only we can preview it.
```

---

# Ethereal gives us

Temporary:

```text
Email address

SMTP host

SMTP username

SMTP password
```

Example:

```text
Host:

smtp.ethereal.email

User:

abc123@ethereal.email

Pass:

xyz123
```

---

# 2. What is SendGrid?

SendGrid is a real email delivery service.

When we send:

```text
Welcome to Our App
```

It actually reaches:

```text
Gmail

Outlook

Yahoo

Corporate Emails
```

---

Flow:

```text
Express App

↓

SendGrid API

↓

SendGrid Infrastructure

↓

Recipient Mail Server

↓

Inbox
```

---

# Why use SendGrid?

Because sending emails at scale is difficult.

Problems:

```text
Spam filters

Bounces

Blacklists

Rate limits

DNS records

DKIM

SPF

DMARC
```

SendGrid handles these for us.

---

# Example

If we have:

```text
500,000 users
```

and send:

```text
Password reset emails

Welcome emails

Newsletters

Invoices
```

SendGrid can handle it.

---

Ethereal cannot.

---

# Ethereal vs SendGrid

| Feature         | Ethereal | SendGrid |
| --------------- | -------- | -------- |
| Real emails     | ❌ No     | ✅ Yes    |
| Production use  | ❌        | ✅        |
| SMTP            | ✅        | Optional |
| API             | ❌        | ✅        |
| Temporary inbox | ✅        | ❌        |
| Analytics       | ❌        | ✅        |
| Open tracking   | ❌        | ✅        |
| Click tracking  | ❌        | ✅        |
| Email templates | ❌        | ✅        |
| Large scale     | ❌        | ✅        |

---

# Example: Forgot Password

### Using Ethereal

```text
User

↓

Forgot Password

↓

Node.js

↓

Ethereal

↓

Preview URL

↓

Developer checks email
```

---

### Using SendGrid

```text
User

↓

Forgot Password

↓

Node.js

↓

SendGrid

↓

Gmail Inbox

↓

User clicks reset link
```

---

# Ethereal is usually used with Nodemailer

Example:

```text
Nodemailer

↓

SMTP

↓

smtp.ethereal.email

↓

Preview URL
```

---

Nodemailer returns:

```text
Preview URL:

https://ethereal.email/message/abcxyz
```

Opening it shows:

```text
From

To

Subject

HTML

Attachments
```

Exactly as a real user would see.

---

# SendGrid is usually used via API

Instead of SMTP:

```text
POST https://api.sendgrid.com/v3/mail/send
```

Our app sends:

```json
{
  "to":"skyy@gmail.com",
  "subject":"Verify Email",
  "html":"<h1>Hello</h1>"
}
```

SendGrid delivers it.

---

# Deliverability

This is a huge concept.

Suppose we use Gmail SMTP:

```text
1000 emails

↓

Many marked as spam
```

---

SendGrid:

```text
1000 emails

↓

SPF

DKIM

Dedicated IPs

Reputation

↓

Inbox
```

Much higher delivery rate.

---

# Analytics

SendGrid tells us:

```text
Delivered

Opened

Clicked

Unsubscribed

Spam reported

Bounced
```

Example:

```text
Newsletter

Sent: 10000

Opened: 3200

Clicked: 700

Bounce: 15
```

---

Ethereal has none of this.

---

# Cost

### Ethereal

```text
Free

Development only
```

---

### SendGrid

```text
Free tier

Then paid plans
```

---

# In real Node.js projects

Common workflow:

### Development

```text
Nodemailer

+

Ethereal
```

We test safely.

---

### Production

```text
SendGrid

or

Amazon SES

or

Resend

or

Postmark
```

---

# What do modern startups prefer in 2026?

Many developers are moving toward:

```text
Resend
```

because:

* Easier API
* React Email support
* Excellent developer experience
* Better documentation
* Modern dashboard

---

# Summary

**Ethereal**

* Fake email server
* Testing only
* No real delivery
* Works great with Nodemailer

---

**SendGrid**

* Real email provider
* Production ready
* Sends actual emails
* Analytics and templates
* Handles millions of emails

---

For our Node.js learning journey, the usual progression is:

```text
Ethereal
      ↓
Learn SMTP and Nodemailer
      ↓
SendGrid
      ↓
Production Email Systems
      ↓
Resend / Amazon SES / Postmark
```

This helps us understand both **how emails work internally (SMTP)** and **how professional applications send emails at scale (Email APIs)**.

---

# Computer Networks and Backend Engineering 🛜💻

# 1. What is a Protocol?

A **protocol** is simply:

> A set of rules that tells two computers **how to communicate**.

Just as humans need a language:

```text
English
German
Hindi
```

Computers need:

```text
HTTP
HTTPS
SMTP
FTP
TCP
UDP
SSH
DNS
IMAP
POP3
```

Without protocols:

```text
Computer A ---- ??? ---- Computer B
```

There would be no agreed format for:

* Sending data
* Receiving data
* Error handling
* Encryption
* Authentication

---

# 2. The TCP/IP Model

Most internet protocols sit on top of:

```text
Application Layer
Transport Layer
Internet Layer
Network Access Layer
```

Examples:

| Layer       | Protocols                   |
| ----------- | --------------------------- |
| Application | HTTP, HTTPS, SMTP, FTP, DNS |
| Transport   | TCP, UDP                    |
| Internet    | IP                          |
| Network     | Ethernet, WiFi              |

---

# 3. HTTP

### HyperText Transfer Protocol

This is the protocol behind:

```text
Websites

APIs

REST APIs

GraphQL

Web Apps
```

When we open:

```text
https://google.com
```

Our browser sends:

```http
GET /
Host: google.com
```

Google replies:

```http
200 OK

HTML
CSS
JS
```

---

# Why do we need HTTP?

Because browsers and servers need a standard way to communicate.

Example:

```text
React Frontend

↓

HTTP Request

↓

Express Backend

↓

JSON Response

↓

React UI updates
```

---

# HTTP Methods

We use:

```text
GET

POST

PUT

PATCH

DELETE
```

Example:

```text
GET

Get user profile

POST

Register user

PUT

Update profile

DELETE

Delete account
```

---

# 4. HTTPS

### HyperText Transfer Protocol Secure

This is:

```text
HTTP

+

TLS Encryption
```

Example:

```text
HTTP:

username=skyy
password=123456

Visible to hackers
```

---

HTTPS:

```text
Encrypted

A8DFJKSLFJ23984HFH
```

Impossible to read without the key.

---

# Why HTTPS?

Without HTTPS:

```text
Login credentials stolen

Cookies stolen

JWT stolen

Personal data stolen
```

Therefore:

```text
Modern websites MUST use HTTPS
```

---

# 5. SMTP

### Simple Mail Transfer Protocol

SMTP sends emails.

---

Example:

```text
Our Node App

↓

SMTP

↓

Gmail SMTP Server

↓

Recipient inbox
```

---

SMTP commands:

```text
HELO

AUTH

MAIL FROM

RCPT TO

DATA

QUIT
```

---

Nodemailer hides these commands.

We simply do:

```js
sendMail()
```

---

# SMTP Ports

Common ports:

```text
25

Old SMTP

587

TLS

465

SSL
```

Most providers:

```text
465

or

587
```

---

# 6. POP3

### Post Office Protocol version 3

POP3:

Downloads emails from server.

---

Example:

```text
Gmail Server

↓

POP3

↓

Outlook

↓

Emails downloaded locally
```

---

After download:

```text
Emails often deleted from server.
```

---

# Problem

If:

```text
Laptop downloads email
```

Phone:

```text
Cannot see email
```

---

# 7. IMAP

### Internet Message Access Protocol

Modern email systems use:

```text
IMAP
```

---

Example:

```text
Gmail Server

↓

IMAP

↓

Laptop

↓

Phone

↓

Tablet
```

All devices stay synchronized.

---

Delete on phone:

```text
Deleted everywhere.
```

---

# POP3 vs IMAP

POP3:

```text
Download emails

Store locally
```

---

IMAP:

```text
Keep emails on server

Sync across devices
```

---

Modern email:

```text
IMAP wins
```

---

# 8. FTP

### File Transfer Protocol

FTP transfers files.

---

Example:

```text
Local PC

↓

FTP

↓

Remote Server
```

Upload:

```text
index.html

styles.css

logo.png
```

---

In the old days:

```text
Build website

↓

FTP upload

↓

Website live
```

---

FTP uses:

```text
Port 21
```

---

# Problem with FTP

FTP sends:

```text
Username

Password

Files
```

in plain text.

---

Hackers can read:

```text
username=admin

password=123
```

---

Therefore:

```text
FTP is insecure.
```

---

# 9. SFTP

### SSH File Transfer Protocol

Modern replacement for FTP.

---

Example:

```text
VS Code

↓

SFTP

↓

Linux Server
```

Encrypted.

---

Passwords:

```text
Encrypted
```

Files:

```text
Encrypted
```

---

# Why SFTP?

Because:

```text
FTP ❌

SFTP ✅
```

---

# 10. SSH

### Secure Shell

This is one of the most important protocols for backend engineers.

SSH allows:

```text
Remote terminal access
```

---

Example:

```text
Our Laptop

↓

SSH

↓

Linux Server

↓

Command Line
```

---

We can run:

```bash
ls

cd

npm start

pm2 restart

docker ps
```

from our own computer.

---

SSH Port

```text
22
```

---

# Authentication

SSH can use:

```text
Password
```

or:

```text
SSH Key Pair

Private Key

Public Key
```

This is far more secure.

---

# 11. DNS

### Domain Name System

DNS converts:

```text
google.com
```

to:

```text
142.250.196.14
```

because computers understand:

```text
IP addresses
```

not:

```text
google.com
```

---

Example:

```text
Browser

↓

google.com

↓

DNS lookup

↓

142.250.xxx.xxx

↓

HTTP Request
```

---

Without DNS:

We would have to remember:

```text
216.58.220.14
```

instead of:

```text
google.com
```

---

# 12. TCP

### Transmission Control Protocol

Most internet applications use TCP.

---

TCP guarantees:

```text
Reliable delivery

Correct order

No missing packets
```

---

Example:

Sending:

```text
ABCDEFGHIJ
```

TCP ensures:

```text
ABCDEFGHIJ
```

arrives exactly.

---

Not:

```text
ABCEFGIJ
```

---

Protocols using TCP:

```text
HTTP

HTTPS

SMTP

FTP

SSH

IMAP
```

---

# 13. UDP

### User Datagram Protocol

UDP is:

```text
Fast

No guarantees
```

---

Packets may:

```text
Arrive

Arrive late

Never arrive
```

---

Why use it?

Because:

```text
Speed > Reliability
```

---

Examples:

```text
Online Games

Voice Calls

Video Streaming

DNS
```

---

Example:

In video calls:

```text
Miss one frame

No problem.
```

But:

```text
Wait for retransmission

Video freezes.
```

---

# TCP vs UDP

TCP:

```text
Reliable

Ordered

Slower
```

---

UDP:

```text
Fast

No guarantees

Unordered
```

---

# 14. WebSocket

HTTP:

```text
Request

↓

Response

↓

Connection closes
```

---

But chat apps need:

```text
Persistent connection
```

---

Example:

```text
WhatsApp

Messenger

Discord

Trading Apps
```

---

WebSocket:

```text
Client

⇄

Server
```

Both can send messages anytime.

---

# 15. MQTT

Very important in IoT.

Example:

```text
Temperature Sensor

↓

MQTT Broker

↓

Mobile App
```

---

Used in:

```text
Smart Homes

Smart Watches

Cars

Industrial Systems
```

Because:

```text
Tiny packets

Low bandwidth

Low battery consumption
```

---

# Summary Table

| Protocol  | Purpose                 | Port      |
| --------- | ----------------------- | --------- |
| HTTP      | Websites/APIs           | 80        |
| HTTPS     | Secure Websites         | 443       |
| SMTP      | Send Emails             | 587 / 465 |
| POP3      | Download Emails         | 110       |
| IMAP      | Sync Emails             | 143 / 993 |
| FTP       | File Transfer           | 21        |
| SFTP      | Secure File Transfer    | 22        |
| SSH       | Remote Server Access    | 22        |
| DNS       | Domain → IP             | 53        |
| TCP       | Reliable Transport      | -         |
| UDP       | Fast Transport          | -         |
| WebSocket | Real-time Communication | 443       |
| MQTT      | IoT Messaging           | 1883      |

---

As backend engineers working with **Node.js, Express, MERN, Go, Docker, and Linux**, the protocols we use most frequently are:

```text
HTTP / HTTPS      → REST APIs
TCP               → Underlying transport
DNS               → Domain resolution
SSH               → Server management
SMTP              → Sending emails
WebSocket         → Real-time applications
FTP/SFTP          → File transfers
```

Understanding these protocols deeply helps us understand **how the internet itself works**, not just how to write code that runs on it.

