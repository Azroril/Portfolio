export const BLOG_CATEGORIES = [
  'All',
  'Cybersecurity',
  'Networking',
  'Systems & Labs',
  'Forensics',
];

export const BLOG_POSTS = [
  {
    slug: 'wireshark-tcp-handshake-and-anomaly-inspection',
    title: 'Inspecting TCP/IP Behavior and Packet Anomalies with Wireshark',
    category: 'Cybersecurity',
    accent: '#ffd36b',
    date: 'November 2026',
    readTime: '5 min read',
    tags: ['Wireshark', 'TCP/IP', 'Packet Analysis', 'Troubleshooting'],
    excerpt:
      'How display filters, three-way handshake timing, and retransmission patterns reveal both network bottlenecks and suspicious scanning activity.',
    takeaways: [
      'Use targeted display filters instead of scrolling raw packet captures.',
      'Spot incomplete SYN floods or half-open scans by comparing SYN vs. SYN-ACK counts.',
      'Correlate DNS failures and ICMP unreachable messages before blaming application servers.',
    ],
    sections: [
      {
        heading: '1. Cutting Through Capture Noise',
        paragraphs: [
          'A live capture on a busy interface quickly fills up with ARP chatter, mDNS announcements, and background telemetry. During digital forensics and networking labs, the fastest way to isolate real issues is filtering by conversation and protocol state immediately.',
        ],
        code: `tcp.flags.syn == 1 && tcp.flags.ack == 0
tcp.analysis.retransmission || tcp.analysis.duplicate_ack
dns.flags.rcode != 0`,
      },
      {
        heading: '2. Reading the TCP Three-Way Handshake',
        paragraphs: [
          'Every healthy TCP session begins with SYN, SYN-ACK, and ACK. When a client sends repeated SYN packets with zero SYN-ACK replies, you are looking at either a dropped route, a firewall silently discarding traffic, or a closed service port.',
          'Conversely, high volumes of SYN packets sweeping sequential destination ports from a single source address point to reconnaissance scanning rather than normal client retries.',
        ],
      },
      {
        heading: '3. Practical Diagnostics in Lab Environments',
        paragraphs: [
          'Combining Wireshark captures with ping, traceroute, and server firewall rules bridges the gap between packet theory and real incident triage—showing exactly where a packet stopped and why.',
        ],
      },
    ],
  },
  {
    slug: 'multi-branch-ipv4-subnetting-and-static-routing',
    title: 'Designing a Multi-Branch IPv4 Subnet Plan & Static Routing Topology',
    category: 'Networking',
    accent: '#ffb05c',
    date: 'October 2026',
    readTime: '6 min read',
    tags: ['IPv4 Subnetting', 'Cisco Packet Tracer', 'Static Routing', 'VLAN'],
    excerpt:
      'A step-by-step walkthrough from CIDR address allocation across branch LANs to configuring static routes and verifying reachability in Cisco Packet Tracer.',
    takeaways: [
      'Allocate subnets from largest host requirement to smallest (VLSM) to avoid overlap.',
      'Reserve /30 point-to-point blocks for router-to-router serial or transit links.',
      'Verify both forward and return routes—asymmetric missing routes break ping replies.',
    ],
    sections: [
      {
        heading: '1. Partitioning the Address Space Cleanly',
        paragraphs: [
          'When connecting multiple branch offices, flat addressing leads to broadcast congestion and messy ACLs. Dividing a base network block into cleanly sized subnets keeps routing tables compact and simplifies troubleshooting.',
        ],
        code: `Branch A LAN:   192.168.10.0/25   (126 hosts)
Branch B LAN:   192.168.10.128/26 (62 hosts)
Router Transit: 192.168.10.192/30 (2 usable IPs)`,
      },
      {
        heading: '2. Configuring Static Routes Across Branches',
        paragraphs: [
          'In small multi-branch simulations, explicit static routes make every forwarding decision transparent. Each edge router needs a route to remote branch LANs pointing toward the next-hop transit interface.',
        ],
        code: `Router(config)# ip route 192.168.10.128 255.255.255.192 192.168.10.194
Router# show ip route
Router# ping 192.168.10.130`,
      },
      {
        heading: '3. Resolving Common Topology Faults',
        paragraphs: [
          'Nine out of ten failed branch pings trace back to three mistakes: a missing default gateway on an end host, a shutdown router interface, or forgetting the return route on the destination router.',
        ],
      },
    ],
  },
  {
    slug: 'active-directory-dns-and-rodc-lab-architecture',
    title: 'Active Directory Domain Services, DNS Zones & RODC Hardening in Labs',
    category: 'Systems & Labs',
    accent: '#ff6fae',
    date: 'October 2026',
    readTime: '5 min read',
    tags: ['Windows Server', 'AD DS', 'RODC', 'DNS'],
    excerpt:
      'Lessons from building a virtualized Windows Server domain with Organizational Units, client joins, DNS troubleshooting, and a Read-Only Domain Controller.',
    takeaways: [
      'Domain joins almost always fail because the client points to an external DNS instead of the Domain Controller.',
      'Structured Organizational Units (OUs) make user administration and policy scoping predictable.',
      'Read-Only Domain Controllers (RODCs) reduce credential exposure at remote or less-secure branch sites.',
    ],
    sections: [
      {
        heading: '1. Why DNS Is the Backbone of AD DS',
        paragraphs: [
          'Active Directory relies on DNS SRV records so workstations can locate domain controllers and Kerberos services. In our Data Centre Infrastructure lab, verifying forward lookup zones and client DNS settings was the critical step before joining Windows clients cleanly.',
        ],
        code: `ipconfig /all
nslookup dc01.lab.local
nltest /dsgetdc:lab.local`,
      },
      {
        heading: '2. Securing Branch Authentication with RODC',
        paragraphs: [
          'A Read-Only Domain Controller holds a read-only copy of the Active Directory database and limits which password credentials are cached locally—making it ideal when physical security cannot match a primary data centre.',
        ],
      },
    ],
  },
  {
    slug: 'linux-apache-ftp-and-firewall-hardening-checklist',
    title: 'Deploying Apache, FTP & Firewall Rules on a Linux Client-Server Lab',
    category: 'Systems & Labs',
    accent: '#4ff0b4',
    date: 'September 2026',
    readTime: '4 min read',
    tags: ['Linux', 'Apache', 'FTP', 'Firewall'],
    excerpt:
      'Setting up virtualized Linux servers with Apache web hosting, DNS zone files, FTP file sharing, and explicit firewall allowlists.',
    takeaways: [
      'Always verify service listening sockets locally before debugging across the virtual network.',
      'Permit only required ports (HTTP 80, DNS 53, FTP 21/passive range) in host firewall rules.',
      'Test both name resolution and file transfer from an isolated client VM.',
    ],
    sections: [
      {
        heading: '1. Verifying Services & Listening Ports',
        paragraphs: [
          'After provisioning Linux server and client VMs in VMware/VirtualBox, validating that Apache and FTP daemons are bound to the expected interfaces saves hours of guesswork.',
        ],
        code: `sudo systemctl status apache2
ss -tulnp | grep -E ':(80|21|53)'
sudo ufw allow 80/tcp
sudo ufw allow 53`,
      },
      {
        heading: '2. End-to-End Client Verification',
        paragraphs: [
          'From the client VM, testing DNS lookups with dig/nslookup, fetching the hosted webpage, and validating FTP authentication confirms that routing, DNS zones, service permissions, and firewall rules align.',
        ],
      },
    ],
  },
  {
    slug: 'digital-forensics-evidence-triage-with-autopsy',
    title: 'Introductory Digital Forensics: Evidence Preservation & Triage in Autopsy',
    category: 'Forensics',
    accent: '#3cc8ff',
    date: 'November 2026',
    readTime: '4 min read',
    tags: ['Digital Forensics', 'Autopsy', 'Evidence Analysis', 'Security'],
    excerpt:
      'Core principles of read-only disk image analysis, timeline reconstruction, and artifact verification using Autopsy in coursework labs.',
    takeaways: [
      'Never analyze live evidence drives directly—always work from verified forensic images and hashes.',
      'Correlate file system timestamps with browser/user activity artifacts to build reliable timelines.',
      'Document every finding with reproducible paths and hashes.',
    ],
    sections: [
      {
        heading: '1. Integrity First: Hashing & Read-Only Analysis',
        paragraphs: [
          'Digital forensics begins before opening any GUI tool: preserving evidence integrity with cryptographic hashes ensures findings remain verifiable and untampered.',
        ],
      },
      {
        heading: '2. Reviewing Artifacts Inside Autopsy',
        paragraphs: [
          'Autopsy organizes deleted files, recent documents, metadata, and keyword hits into an indexed case view. Cross-checking timeline events alongside network captures helps reconstruct what happened and when.',
        ],
      },
    ],
  },
];
