> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# TCP/IP Concepts

## Layers
Link, Internet, Transport, Application.

## TCP vs UDP
| | TCP | UDP |
|---|---|---|
| Connection | Connection-oriented | Connectionless |
| Reliability | Acknowledgements, retransmission | None |
| Use | Web, email, file transfer | DNS queries, streaming, games |

## Three-way handshake
1. Client sends **SYN**.
2. Server replies **SYN-ACK**.
3. Client sends **ACK**; data transfer begins.

Flow control uses a sliding window; congestion control reduces the sending rate when packets are lost.
