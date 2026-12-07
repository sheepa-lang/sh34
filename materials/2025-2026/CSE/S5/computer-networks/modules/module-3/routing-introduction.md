> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Routing Introduction

## IPv4 addressing
32-bit address written as four decimal octets, such as `192.168.1.10/24`. The prefix length tells how many bits identify the network.

## Subnetting example
`192.168.1.0/26` gives 2^6 = 64 addresses per subnet, 62 usable hosts.

## Routing algorithms
- **Distance vector** (RIP): routers share their whole table with neighbours; simple, slow to converge.
- **Link state** (OSPF): routers flood link information and run Dijkstra's algorithm; faster convergence.

A router forwards a packet using the **longest prefix match** in its routing table.
