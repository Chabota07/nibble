---
id: networks
title: Computer Networks
order: 10
level: Year 3
area: Systems
summary: How a message crosses the world in a fraction of a second. Layers, addressing, subnetting, routing, TCP and UDP, and what really happens when you open a web page.
outcomes: Name the layers and their jobs; Subnet a network by hand; Compare TCP and UDP; Explain routing and switching; Trace a web request from start to finish
prereq: systems
---
# Layers and models | 25
Sending a photo to a friend involves radio signals, addresses, lost pieces, and picture formats. No single program could handle it all. The answer is **layers**: each does one job and trusts the layer below.

:::why Why layers are worth the trouble
Moving from cable to Wi-Fi changes only the bottom layers. Your browser does not notice. Each layer can be replaced without rewriting the others, the same idea as encapsulation in programming.
:::

| TCP/IP layer | OSI layers | Job | Unit | Examples |
|---|---|---|---|---|
| Application | 7, 6, 5 | what the user wants | message | HTTP, DNS, SMTP |
| Transport | 4 | program to program, reliability | segment | TCP, UDP |
| Internet | 3 | machine to machine across networks | packet | IP, ICMP |
| Link | 2, 1 | to the next device; signals | frame, bits | Ethernet, Wi-Fi |

A sentence for the OSI order from 7 to 1 (Application, Presentation, Session, Transport, Network, Data link, Physical): **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.

```diagram Encapsulation: each layer adds its own header around the data above it
size 620 200
cells 330 15 "HTTP data" w=160 h=34 on=0
cells 250 60 "TCP|HTTP data" w=80 h=34 on2=0
cells 170 105 "IP|TCP|HTTP data" w=80 h=34 on2=0
cells 90 150 "Ethernet|IP|TCP|HTTP data|check" w=80 h=34 on2=0,4
text 62 37 "Application" small
text 62 82 "Transport" small
text 62 127 "Internet" small
text 45 172 "Link" small
```

It is like a letter in an envelope in a postbag in a truck. Each step opens only its own wrapping.

### Devices
| Device | Layer | Decides using |
|---|---|---|
| Hub | 1 | nothing, repeats to everyone |
| Switch | 2 | MAC address |
| Router | 3 | IP address |

?? Which layer adds port numbers, and why are they needed?
>> **Transport.** The IP address finds the machine, and the port finds the program on it. That is how your browser and your music app can both use the network at the same time.

# IP addressing and subnetting | 40
An IPv4 address has 32 bits written as four numbers from 0 to 255. Part of it names the **network** and the rest names the **host**. The **prefix** `/24` means the first 24 bits are the network.

| Prefix | Mask | Addresses | Usable hosts |
|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /30 | 255.255.255.252 | 4 | 2 |

**Usable hosts = 2^{host bits} − 2.** We subtract the first address (the network's name) and the last one (broadcast to everyone).

### A method that never fails
1. **Block size** = 256 − the mask number that is not 255 or 0.
2. Networks start at multiples of the block size.
3. Broadcast = start of the next network − 1.
4. Hosts are everything between.

:::example 192.168.10.77/26
Mask 255.255.255.192. Block = 256 − 192 = 64. Networks start at 0, 64, 128, 192.
77 lies between 64 and 128, so:
- Network: **192.168.10.64**
- Broadcast: **192.168.10.127**
- Hosts: **.65 to .126** (62 hosts)
:::

:::why What the computer does
It performs AND between the address and the mask. 77 = 0100 1101 and 192 = 1100 0000. AND gives 0100 0000 = 64. A 1 in the mask keeps the bit, and a 0 clears it. If two addresses give the same result, they are on the same network and can talk directly. Otherwise the packet goes to the router.
:::

:::example Planning: split 10.0.0.0/24 for departments of 100, 50 and 20 hosts
Start with the **largest**.
- 100 hosts: 2^{7} − 2 = 126, so /25: 10.0.0.0 to 10.0.0.127
- 50 hosts: 2^{6} − 2 = 62, so /26: 10.0.0.128 to 10.0.0.191
- 20 hosts: 2^{5} − 2 = 30, so /27: 10.0.0.192 to 10.0.0.223

Addresses .224 to .255 are left for growth. This is VLSM (variable-length subnet masking).
:::

### Private addresses and NAT
10.x.x.x, 172.16 to 172.31.x.x, and 192.168.x.x are private: anyone may use them inside, and they are not carried across the internet. **NAT** in your router replaces them with one public address and uses port numbers to remember who asked for what.

**IPv6** uses 128 bits, enough to give every device its own address. Example: `2001:db8::1`.

:::tip
Check your answers with the [subnet calculator](#/tools/subnet).
:::

?? Are 172.16.5.30/28 and 172.16.5.35/28 on the same network?
>> Block = 16. 30 is in 16–31 and 35 is in 32–47. **No**, they need a router.

# TCP and UDP | 30
IP makes no promises. Packets may be lost, repeated or arrive out of order. The transport layer decides how much to care.

| | TCP | UDP |
|---|---|---|
| Connection | set up first | none |
| Delivery | guaranteed, in order | best effort |
| Speed | extra waiting and headers | light and quick |
| Header | 20 bytes or more | 8 bytes |
| Used for | web, email, files | live calls, games, DNS |

### Three-way handshake

```diagram TCP connection set-up
size 520 220
box c 90 30 "Client" a w=90
box s 430 30 "Server" a w=90
line 90 50 90 205
line 430 50 430 205
line 90 75 426 100 arrow
line 430 115 94 140 arrow
line 90 155 426 180 arrow b
text 260 68 "SYN, seq = 100" small
text 260 106 "SYN + ACK, seq = 300, ack = 101" small
text 260 149 "ACK, ack = 301" small
```

:::why Why three messages?
Each side must know that the other can both send and receive. After message 1 the server knows the client can send. After message 2 the client knows that the server can do both. Only after message 3 does the server know that the client can receive.
:::

### How TCP stays reliable
- **Sequence numbers** put the bytes in order and expose gaps.
- **Acknowledgements** say "I have everything up to here; send this byte next".
- **Timeout**: no acknowledgement, so send again.
- **Checksum** detects damage.
- **Sliding window**: send several segments without waiting for each reply.

:::example Why the window matters
Round trip 100 ms, segment 1000 bytes. Sending one and waiting gives 10 segments per second = 10 KB/s, however fast the line is. A window of 50 segments gives 500 KB/s on the same line.
:::

### Flow control and congestion control
**Flow control** protects the *receiver*: "I have room for 8 KB". **Congestion control** protects the *network*: TCP begins slowly, doubles its rate each round trip (**slow start**), then grows gently, and cuts back when packets are lost.

?? Why does a live video call use UDP when it loses data?
>> A piece that arrives late is useless, because the conversation has moved on. A tiny glitch is better than freezing while waiting for the lost piece.

# Switching and routing | 25
### Inside a network: switches and ARP
A switch learns which **MAC address** is on which port by reading the source of each frame. If the destination is unknown, it sends the frame out of all ports.

**ARP** answers "who has IP 192.168.1.5?" The owner replies with its MAC address, and the answer is kept for a while.

### Between networks: routers
A router looks in its **routing table** and picks the **longest matching prefix**, the most specific rule.

| Destination | Next hop |
|---|---|
| 10.0.0.0/8 | A |
| 10.1.0.0/16 | B |
| 0.0.0.0/0 | C (default) |

A packet for 10.1.7.9 matches all three. /16 is the most specific, so it goes to **B**.

```diagram IP addresses stay the same end to end; MAC addresses change at every hop
size 640 140
box p 65 50 "Laptop" a
box r1 235 50 "Router 1"
box r2 405 50 "Router 2"
box s 575 50 "Server" b
edge p r1 "frame 1"
edge r1 r2 "frame 2"
edge r2 s "frame 3"
text 320 110 "IP packet: from laptop, to server (the same all the way)" small
```

### How routers learn routes
| | Distance vector (RIP) | Link state (OSPF) |
|---|---|---|
| Tells | neighbours its distances | everyone about its own links |
| Method | Bellman-Ford | Dijkstra |
| Speed to adapt | slow | fast |

Between large organisations, **BGP** chooses paths using business policies as well as distance.

**TTL** is a counter in every packet. Each router reduces it by 1, and at 0 the packet is dropped. Without it, a routing mistake could make packets circle for ever.

?? Your laptop sends to a server in another country. Which destination MAC address does it put in the frame?
>> That of its **own router** (default gateway). MAC addresses only matter on the local link.

# What happens when you open a page | 25
You type `https://example.com` and press Enter:

1. **DNS**: the browser needs an IP address. It asks its cache, then a resolver, which asks a root server, the `.com` server, and finally the server responsible for example.com.
2. **TCP handshake** to that address, port 443.
3. **TLS handshake**: the server proves its identity with a certificate, and both sides agree on an encryption key.
4. **HTTP request**:
```text
GET / HTTP/1.1
Host: example.com
```
5. **Response**: a status code, headers, then the HTML.
6. The browser reads the HTML, requests the pictures, styles and scripts, and draws the page.

| Code | Meaning |
|---|---|
| 200 | OK |
| 301 | moved permanently |
| 400 | your request was malformed |
| 401 / 403 | not signed in / not allowed |
| 404 | not found |
| 500 | the server failed |

Remember: 2xx success, 3xx go elsewhere, 4xx the client's fault, 5xx the server's fault.

### Delay has four parts
- **Processing**: the router examines the packet.
- **Queueing**: waiting its turn.
- **Transmission** = packet size ÷ link speed.
- **Propagation** = distance ÷ signal speed (about 2 × 10^{8} m/s in fibre).

:::example
A 1500-byte packet on a 10 Mbps link of 2000 km. Transmission = 12 000 / 10 000 000 = 1.2 ms. Propagation = 2 000 000 / 200 000 000 = 10 ms. Total ≈ **11.2 ms**. A faster link reduces only the first part. Distance is limited by physics, and that is why companies place servers near their users.
:::

?? DNS was invented so that people need not remember numbers. Give a second benefit.
>> The company can move its site to a new server and only change the DNS record. The name stays the same for users. One name can also map to several servers to share the load.

# Tasks
## Layer matching | Easy | 6 marks
State the TCP/IP layer for each: (a) router, (b) HTTP, (c) TCP, (d) MAC address, (e) IP address, (f) DNS.
### Solution
(a) Internet, (b) application, (c) transport, (d) link, (e) internet, (f) application.
### Marking key
- 1 | (a) Internet
- 1 | (b) Application
- 1 | (c) Transport
- 1 | (d) Link
- 1 | (e) Internet
- 1 | (f) Application

## Subnet questions | Medium | 10 marks
For 172.20.14.200/27 find (a) the mask, (b) the network address, (c) the broadcast address, (d) the host range, (e) the number of usable hosts.
### Solution
27 = 24 + 3, so the last number of the mask has 3 ones: 1110 0000 = 224.
(a) **255.255.255.224**
Block = 256 − 224 = 32. Multiples: … 160, 192, 224. 200 lies in 192 to 223.
(b) **172.20.14.192**
(c) **172.20.14.223**
(d) **172.20.14.193 to 172.20.14.222**
(e) 2^{5} − 2 = **30**
### Marking key
- 2 | Mask correct
- 1 | Block size 32
- 2 | Network .192
- 2 | Broadcast .223
- 1 | Range .193 to .222
- 2 | 30 hosts with formula

## Network plan | Hard | 14 marks
A college has the block 192.168.50.0/24 and needs: Lab 60 hosts, Offices 28 hosts, Library 12 hosts, and a link between two routers with 2 hosts. Design the subnets without waste. Give the network, prefix, usable range and broadcast of each.
### Solution
Take the largest first so every block starts at a multiple of its size.

| Use | Need | Prefix | Network | Usable | Broadcast |
|---|---|---|---|---|---|
| Lab | 60 | /26 (62) | .0 | .1 to .62 | .63 |
| Offices | 28 | /27 (30) | .64 | .65 to .94 | .95 |
| Library | 12 | /28 (14) | .96 | .97 to .110 | .111 |
| Router link | 2 | /30 (2) | .112 | .113 to .114 | .115 |

Every address starts with 192.168.50. The range .116 to .255 is free.
### Marking key
- 1 | Works from largest to smallest
- 2 | Lab /26 with range
- 2 | Offices /27 with range
- 2 | Library /28 with range
- 2 | Link /30 with range
- 4 | Networks and broadcasts correct, 1 per subnet
- 1 | States the unused space

## Delay calculation | Medium | 8 marks
A 5 MB file is sent over a 20 Mbps link 3000 km long. The signal speed is 2 × 10^{8} m/s. Find the transmission time, propagation time and total. Which would improve more with a 100 Mbps link? (1 MB = 10^{6} bytes)
### Solution
Transmission: 5 × 8 = 40 megabits; 40 / 20 = **2 s**.
Propagation: 3 × 10^{6} / (2 × 10^{8}) = **0.015 s**.
Total: **2.015 s**.
At 100 Mbps, transmission becomes 0.4 s, so the total is 0.415 s. Only the transmission part improves. Propagation depends on distance.
### Marking key
- 1 | Bytes changed to bits
- 2 | Transmission 2 s
- 2 | Propagation 0.015 s
- 1 | Total 2.015 s
- 2 | Explains that only transmission improves

# Quiz
Q. Which device forwards packets using IP addresses?
- Hub
- Switch
* Router
- Repeater
! Switches use MAC addresses.

Q. How many usable hosts does a /28 network have?
- 16
* 14
- 30
- 12
! 2 to the power 4 is 16, minus network and broadcast.

Q. The second message of the TCP handshake is
- SYN
- ACK
* SYN + ACK
- FIN
! It accepts the client's request and makes its own.

Q. Which protocol turns names into IP addresses?
- ARP
* DNS
- DHCP
- NAT
! ARP turns IP addresses into MAC addresses.

Q. HTTP status 404 means
- Server crash
* Not found
- Not allowed
- Moved
! 4xx codes report a problem with the request.

Q. A router chooses the route with
- The shortest name
- The first match
* The longest matching prefix
- The default first
! The most specific rule wins.

Q. TTL exists to
- Encrypt packets
* Stop packets circling for ever
- Speed up delivery
- Count bytes
! Each router lowers it by 1, and at 0 the packet is dropped.

Q. Which is best sent with UDP?
- A bank payment
- An email
* A live voice call
- A software download
! Late data is useless in a live call, so speed matters more than perfection.
