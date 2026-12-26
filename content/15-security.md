---
id: security
title: Cybersecurity and Cryptography
order: 15
level: Year 4
area: Systems
summary: Protect systems and the people who use them. The CIA goals, encryption with small numbers you can check, passwords, common attacks and how to defend against them.
outcomes: Name the goals of security and spot which one is broken; Encrypt with RSA by hand; Explain hashing, salting and signatures; Recognise common attacks and their defences; Follow the law and good ethics
prereq: networks, discrete
---
# Goals and thinking like a defender | 20

```diagram The three goals of security
size 560 210
round c 280 40 "Confidentiality\nonly the right people can read it" a w=270 h=54
round i 145 165 "Integrity\nnobody has changed it" b w=220 h=54
round a 425 165 "Availability\nit works when needed" w=220 h=54
edge c i none
edge c a none
edge i a none
```

| Event | Goal broken |
|---|---|
| A leaked list of patients | Confidentiality |
| A student changes a mark in the database | Integrity |
| A website is flooded and goes down | Availability |
| Ransomware locks the files | Availability (and often confidentiality) |

### Vocabulary
- **Vulnerability**: a weakness (an old library).
- **Threat**: someone or something that could use it.
- **Risk** = likelihood × impact.
- **Control**: something that reduces risk (an update, a lock, training).

### Principles that keep working
- **Least privilege**: give each person and program only the access it needs. If it is taken over, the damage is small.
- **Defence in depth**: several layers, so that one failure is not the end.
- **Fail safely**: if a check crashes, refuse access.
- **Keep it simple**: complicated systems hide mistakes.
- **Kerckhoffs's principle**: a system must stay secure even if everyone knows how it works. Only the **key** is secret.

:::why Why secret methods are weak
Methods leak: staff leave and programs are taken apart. You can change a key in seconds. You cannot quickly redesign a method that everyone uses. Public methods have also been examined by thousands of experts.
:::

:::real The law and ethics
Testing a system you do not own, without written permission, is a crime in most countries, even if you mean well. Practise only on your own machines or on sites built for training. If you find a weakness by accident, tell the owner privately.
:::

?? A guard checks ID at the gate, doors need a card, and the server room has a camera. Which principle is this?
>> **Defence in depth.**

# Symmetric encryption | 25
The **same key** locks and unlocks.

### The Caesar cipher: easy to learn, easy to break
Shift each letter: E(x) = (x + k) mod 26, D(y) = (y − k) mod 26.

```py run
def caesar(text, k):
    out = ""
    for ch in text:
        if ch.isalpha():
            base = ord("A") if ch.isupper() else ord("a")
            out = out + chr((ord(ch) - base + k) % 26 + base)
        else:
            out = out + ch
    return out

secret = caesar("Meet at noon", 3)
print(secret)
print(caesar(secret, -3))
```

There are only 25 useful keys, so trying them all takes seconds. Even a cipher that swaps letters in any order (26! keys) falls to **frequency analysis**: E is the most common letter in English, so the most common symbol is probably E.

:::why What a good cipher must do
**Confusion**: hide the link between key and output. **Diffusion**: change one letter of the message and about half of the output bits change. Then patterns in the language vanish.
:::

### Modern ciphers
**AES** works on 128-bit blocks with keys of 128, 192 or 256 bits, repeating steps of substitution, shifting, mixing and adding the key. Trying all 2^{128} keys at a million million per second would take about 10^{19} years.

### Modes: how you use it matters
**ECB** encrypts each block alone, so equal blocks give equal output and patterns show through. Use **GCM**, which mixes in a counter and also detects tampering.

```diagram ECB repeats patterns. A good mode hides them
size 600 170
text 95 42 "Message" small
cells 160 24 "cat|dog|cat|cat" w=100 h=36 on=0,2,3
text 95 92 "ECB" small
cells 160 74 "7f3a|b210|7f3a|7f3a" w=100 h=36 on=0,2,3
text 95 142 "GCM" small
cells 160 124 "e91c|04d7|5ab8|c360" w=100 h=36
```

**The problem that remains**: how do you give your friend the key without anyone hearing it? The next lesson answers that.

?? Decrypt KHOOR, made with a Caesar shift of 3.
>> K→H, H→E, O→L, O→L, R→O: **HELLO**.

# Public-key cryptography | 35
Each person has two keys: a **public** key that everyone may know and a **private** key that never leaves them. What one locks, only the other unlocks.

```diagram Anyone can lock with the public key. Only the owner can unlock
size 640 130
box m 65 55 "Hello" w=80
box e 215 55 "Encrypt with\nBrenda's PUBLIC key" a w=170
box c 370 55 "x8#kQ" w=80
box d 525 55 "Decrypt with\nBrenda's PRIVATE key" b w=180
edge m e
edge e c
edge c d
text 320 115 "An eavesdropper sees only x8#kQ" small
```

### RSA with small numbers
1. Choose primes p = 3, q = 11. n = 3 × 11 = **33**.
2. φ = (p − 1)(q − 1) = 2 × 10 = **20**.
3. Choose e with no common factor with 20: **e = 3**.
4. Find d so that e × d ≡ 1 (mod 20): 3 × 7 = 21 ≡ 1, so **d = 7**.
5. Public key (33, 3). Private key (33, 7).

:::example Send the message m = 4
Encrypt: c = 4^{3} mod 33 = 64 mod 33 = **31**.
Decrypt: m = 31^{7} mod 33. Use 31 ≡ −2. (−2)^{7} = −128, and −128 + 132 = **4**. ✓
:::

```py run
p, q, e = 3, 11, 3
n = p * q
phi = (p - 1) * (q - 1)
d = 1
while (e * d) % phi != 1:
    d = d + 1
cipher = pow(4, e, n)
print("private d =", d)
print("cipher    =", cipher)
print("message   =", pow(cipher, d, n))
```

:::why Why is it safe?
Everyone knows n. To find d you need φ, and for that you need p and q. Multiplying two large primes is quick. Splitting a 2048-bit n back into its primes is beyond any computer known today. (With n = 33 anyone can do it, so never use small numbers.) Large quantum computers could change this, and new "post-quantum" methods are being introduced.
:::

### Working together
RSA is slow, so real systems use public-key methods only to agree on a **symmetric key**, then use AES for the data. That is what happens in HTTPS.

**Diffie-Hellman** lets two people build a shared secret in public. With prime 23 and base 5: Ama picks 6 and sends 5^{6} mod 23 = 8. Ben picks 15 and sends 5^{15} mod 23 = 19. Ama calculates 19^{6} mod 23 = **2**, and Ben calculates 8^{15} mod 23 = **2**. They share 2, which was never sent.

?? You want to send Brenda a secret. Whose key do you use, and which one?
>> **Brenda's public key.** Only her private key can open it. If you used your own private key, anyone with your public key could read it.

# Hashes, passwords and signatures | 25
A **hash function** turns any data into a short fixed-size fingerprint. SHA-256 always gives 256 bits.

A good one is:
- **One-way**: you cannot get the data from the hash.
- **Collision-resistant**: nobody can find two inputs with the same hash.
- **Sensitive**: change one letter and the whole hash changes.

| | Encryption | Hashing |
|---|---|---|
| Can be reversed? | yes, with the key | no |
| Output size | grows with the data | fixed |
| Used for | secrecy | checking, passwords |

### Storing passwords
| Method | Verdict |
|---|---|
| Plain text | one leak reveals everything |
| SHA-256 | too fast; billions of guesses per second |
| Salted SHA-256 | better, still too fast |
| **bcrypt, scrypt, Argon2** | made to be slow, with a salt built in |

:::why What the salt does
A salt is a random value stored beside each hash. Two people with the password `lusaka1` get different hashes, so an attacker cannot see who shares a password or use a ready-made table. Each account must be attacked separately.
:::

### Digital signatures
1. Hash the message.
2. Encrypt the hash with your **private** key. That is the signature.
3. The receiver decrypts it with your **public** key and compares it with their own hash of the message.

If they match, the message is unchanged (**integrity**), it came from you (**authenticity**), and you cannot deny it (**non-repudiation**).

A **certificate** is a signed statement by a trusted authority: "this public key belongs to example.com". It stops an attacker from offering their own key in its place.

?? A website emails you your old password when you forget it. What does that tell you?
>> They can read it, so it is stored in plain text or with reversible encryption. A safe site can only let you **set a new one**. Do not reuse that password anywhere.

# Attacks and defences | 30

| Attack | How it works | Main defences |
|---|---|---|
| Phishing | a false message tricks a person | training, two-factor sign-in, check the address |
| Malware | harmful software | updates, install only from trusted sources, backups |
| Ransomware | encrypts files and demands money | **offline backups** that have been tested |
| SQL injection | input becomes part of a query | parameters |
| XSS | input runs as script in others' browsers | escape output |
| Man in the middle | attacker sits between two parties | TLS with certificates |
| Denial of service | floods a service | rate limits, filtering, spare capacity |
| Brute force | tries many passwords | long passwords, lockout, two-factor |

### Password strength is mostly length
A password of L characters from an alphabet of N has N^{L} possibilities.
- 8 lowercase letters: 26^{8} ≈ 2 × 10^{11}
- 14 lowercase letters: 26^{14} ≈ 6 × 10^{19}

Six more letters make it about 300 million times harder. Four random words are strong and easy to remember. Use a password manager and never repeat a password.

### Factors of authentication
Something you **know** (password), something you **have** (phone), something you **are** (fingerprint). Two different kinds make two-factor. A password and a PIN are the same kind, so they do not count.

### How to spot phishing
- Urgent threats: "Your account closes today".
- The visible text and the real address differ. Read the address from the right: `mybank.com.verify-login.net` belongs to **verify-login.net**.
- Requests for a password or code. Real companies do not ask.

### When something goes wrong
Prepare → detect → **contain** (disconnect, but keep the evidence) → remove → recover → learn.

?? You find an infected computer. Why disconnect it from the network rather than wipe it at once?
>> Disconnecting stops the spread. Wiping destroys the evidence of how the attacker got in, and without that the same hole may be used again.

# Tasks
## Identify the goal | Easy | 6 marks
State which of confidentiality, integrity or availability is broken, and give one control: (a) a stolen laptop holds unencrypted exam papers, (b) someone edits a payment amount in transit, (c) a power failure stops the hospital system.
### Solution
(a) Confidentiality. Encrypt the whole disk. (b) Integrity. Digital signature, or TLS, which detects changes. (c) Availability. Backup power and a second server.
### Marking key
- 1 | (a) confidentiality
- 1 | (a) disk encryption or similar
- 1 | (b) integrity
- 1 | (b) signature, MAC or TLS
- 1 | (c) availability
- 1 | (c) backup power or duplicate system

## RSA by hand | Medium | 12 marks
Take p = 5, q = 11, e = 3. (a) Find n and φ. (b) Find d. (c) Encrypt m = 8. (d) Decrypt your answer. (e) Why are these keys unsafe?
### Solution
(a) n = **55**, φ = 4 × 10 = **40**.
(b) 3d ≡ 1 (mod 40). 3 × 27 = 81 = 2 × 40 + 1, so **d = 27**.
(c) 8^{3} = 512. 512 − 9 × 55 = 512 − 495 = **17**.
(d) 17^{27} mod 55 by repeated squaring:
17^{2} = 289 ≡ 14. 17^{4} ≡ 196 ≡ 31. 17^{8} ≡ 961 ≡ 26. 17^{16} ≡ 676 ≡ 16.
27 = 16 + 8 + 2 + 1: 16 × 26 = 416 ≡ 31. 31 × 14 = 434 ≡ 49. 49 × 17 = 833 ≡ **8**. ✓
(e) 55 is easily split into 5 × 11, which reveals φ and then d. Real keys use an n of at least 2048 bits.
### Marking key
- 1 | n = 55
- 1 | φ = 40
- 2 | d = 27 with a check
- 2 | Ciphertext 17
- 3 | Decryption by a correct method
- 1 | Recovers 8
- 2 | Explains that small n can be factorised

## Secure a login system | Hard | 14 marks
A college site stores passwords in plain text, uses HTTP, builds SQL by joining strings, and allows unlimited sign-in attempts. For each fault state the attack it allows and the fix. Add one further improvement.
### Solution
| Fault | Attack | Fix |
|---|---|---|
| Plain-text passwords | one leak exposes every account, and other sites where the password was reused | hash with bcrypt or Argon2 with a unique salt |
| HTTP | anyone on the same Wi-Fi can read passwords (man in the middle) | HTTPS everywhere with a valid certificate |
| Joined SQL strings | SQL injection can bypass the login or read all data | parameterised queries; least-privilege database user |
| Unlimited attempts | brute force and trying leaked passwords | limit the rate, add delays, alert the user |

Further: two-factor authentication for staff, logging of failed attempts, and one message for all failures ("Email or password is wrong") so attackers cannot find out which accounts exist.
### Marking key
- 1 | Plain text: attack
- 2 | Plain text: slow salted hash
- 1 | HTTP: attack
- 2 | HTTP: TLS
- 1 | SQL: attack
- 2 | SQL: parameters
- 1 | Attempts: attack
- 2 | Attempts: rate limit or lockout
- 2 | Sensible further improvement with a reason

# Quiz
Q. Ransomware mainly attacks
- Integrity
* Availability
- Authentication
- Least privilege
! The owner can no longer use the files.

Q. In symmetric encryption
* The same key encrypts and decrypts
- There are two keys
- No key is needed
- The result cannot be reversed
! The hard part is sharing that key safely.

Q. To sign a message you use
- The receiver's public key
- The receiver's private key
* Your own private key
- A shared password
! Only you have it, so only you could have signed.

Q. A salt protects against
- Phishing
* Ready-made tables of hashes
- Denial of service
- Lost passwords
! Each account needs its own separate attack.

Q. Which is two-factor authentication?
- A password and a PIN
* A password and a code from your phone
- Two passwords
- A fingerprint alone
! Something you know plus something you have.

Q. Who owns the address login.bank.com.safe-check.net?
- bank.com
* safe-check.net
- login.com
- bank.net
! Read from the right: the last two parts name the owner.

Q. A hash function is
- Reversible with a key
* One-way
- A type of encryption
- Used to compress files
! You can check data against it but not recover the data.

Q. Giving a program only the access it needs is
- Defence in depth
* Least privilege
- Kerckhoffs's principle
- Integrity
! It limits the damage if the program is taken over.
