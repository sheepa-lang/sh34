# DEMONSTRATION MATERIAL - original sample, not official VJCET or university material.
import ipaddress

cidr = "192.168.1.0/26"
net = ipaddress.ip_network(cidr)

print("Network      :", net.network_address)
print("Broadcast    :", net.broadcast_address)
print("Netmask      :", net.netmask)
print("Total hosts  :", net.num_addresses)
print("Usable hosts :", net.num_addresses - 2)
hosts = list(net.hosts())
print("First / last :", hosts[0], "/", hosts[-1])
