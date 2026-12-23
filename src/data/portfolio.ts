/** Every number here comes from the linked project's own README. */

export const profile = {
  name: "Shivam Kumar",
  title: "Systems & Low-Latency C++20 / Go Engineer",
  intro:
    "I write C++20 and Go close to the kernel: storage engines, network stacks and matching engines.",
  availability:
    "Studying at IIT Mandi. Looking for internships and full-time roles in systems, low-latency C++, Go backend and HFT infrastructure.",
  metaDescription:
    "Systems and low-latency C++20 / Go engineer at IIT Mandi. Built an io_uring storage engine, a matching engine, and an intrusion prevention system with its own TCP stack.",
  email: "shivam.kumar262200628@gmail.com",
  github: "https://github.com/programmingGod-byte",
} as const;

export type ChapterId =
  | "intro"
  | "fluxio"
  | "nanovaultdb"
  | "aethon"
  | "geekscode"
  | "stack"
  | "contact";

export interface Chapter {
  id: ChapterId;
  /** Background of the 3D stage, reused as the section's accent. */
  color: string;
  /** What the 3D model is showing. */
  caption: string;
}

export const chapters: readonly Chapter[] = [
  { id: "intro", color: "#34d399", caption: "1,000 cubes. Scroll, and they rebuild each project." },
  {
    id: "fluxio",
    color: "#4d7cff",
    caption: "Outer ring submits, the NVMe block writes, the inner ring completes.",
  },
  {
    id: "nanovaultdb",
    color: "#ffb627",
    caption: "Bids in black, asks in white, older book states sliding back.",
  },
  {
    id: "aethon",
    color: "#ff5a36",
    caption: "White packets match a rule and get reset. The rest reach a backend.",
  },
  { id: "geekscode", color: "#b79cff", caption: "Code goes in, then the test cases run." },
  { id: "stack", color: "#dfe6ee", caption: "Languages on top, kernel in the middle, tools underneath." },
  { id: "contact", color: "#34d399", caption: "Your move." },
];

export const chapterColor = (id: ChapterId): string =>
  chapters.find((chapter) => chapter.id === id)?.color ?? "#34d399";

export interface Project {
  id: ChapterId;
  name: string;
  href: string;
  kind: string;
  /** Headline figure for the index at the top of the page. */
  headline: string;
  summary: string;
  evidence?: {
    title: string;
    rows: readonly { label: string; value: string; amount?: number }[];
    note: string;
  };
  details: readonly { term: string; text: string }[];
  tools: string;
}

export const projects: readonly Project[] = [
  {
    id: "fluxio",
    name: "FluxIO",
    href: "https://github.com/programmingGod-byte/FluxIO",
    kind: "Async NVMe storage engine, C++20",
    headline: "715,827 write IOPS",
    summary:
      "A storage engine that talks to NVMe through io_uring and Direct I/O, with no allocation on the hot path and no syscall per submission.",
    evidence: {
      title: "4 KB sequential write, peak IOPS",
      rows: [
        { label: "FluxIO", value: "715,827", amount: 715827 },
        { label: "Go, O_DIRECT", value: "239,383", amount: 239383 },
        { label: "Boost.Asio", value: "86,783", amount: 86783 },
      ],
      note: "Same physical NVMe drive, preallocated file, pinned core. FluxIO at queue depth 128. At queue depth 1, its median write takes 9.0 µs.",
    },
    details: [
      {
        term: "Kernel-side polling",
        text: "SQPOLL, fixed files and pre-registered DMA buffers keep submission out of the syscall path.",
      },
      {
        term: "Page slots in about 1.5 ns",
        text: "An O(1) bitmask allocator finds a free slot using the count-trailing-zeros instruction.",
      },
      {
        term: "Growing files without the lock convoy",
        text: "FileBlockManager preallocates 10 MB chunks at an 80% watermark to stay off ext4’s inode lock.",
      },
    ],
    tools: "io_uring, O_DIRECT, lock-free SPSC rings, POSIX fallback",
  },
  {
    id: "nanovaultdb",
    name: "NanoVaultDb",
    href: "https://github.com/programmingGod-byte/NanoVaultDb",
    kind: "Relational database and matching engine, C++20",
    headline: "27 ns median hot path",
    summary:
      "A SQL database and a price-time priority matching engine in one system, written from scratch, with feeds for live Binance market data.",
    evidence: {
      title: "Hot-path latency over 100 million packets",
      rows: [
        { label: "p50", value: "27 ns", amount: 27 },
        { label: "p90", value: "35 ns", amount: 35 },
        { label: "p99", value: "97 ns", amount: 97 },
        { label: "p99.9", value: "255 ns", amount: 255 },
      ],
      note: "Synthetic packets on an isolated i7-13620H core under SCHED_FIFO, disk I/O off. This is the hot path only, not end to end.",
    },
    details: [
      {
        term: "Matching",
        text: "Strict FIFO at each price level, 64-bit fixed-point prices, and SIMD scans for the best bid and offer.",
      },
      {
        term: "Storage",
        text: "A hand-written lexer and recursive-descent parser sit on a B+ tree, with a background vacuum thread.",
      },
      {
        term: "Memory",
        text: "Pooled allocation and 64-byte aligned structures, to avoid false sharing between threads.",
      },
    ],
    tools: "SIMD, B+ tree, io_uring, WebSocket, Python client",
  },
  {
    id: "aethon",
    name: "AETHON",
    href: "https://github.com/programmingGod-byte/AETHON",
    kind: "Inline intrusion prevention and TLS proxy, C++20",
    headline: "Own userspace TCP stack",
    summary:
      "It takes packets before they reach the kernel’s network stack, runs its own TCP and TLS, inspects the plaintext, and proxies what is clean.",
    evidence: {
      title: "Measured with real clients",
      rows: [
        { label: "Static page, 100 connections", value: "~110k req/s" },
        { label: "Average latency on that test", value: "1.9 ms" },
        { label: "End-to-end suite, also at 2% packet loss", value: "18 / 18" },
      ],
      note: "One laptop over veth in generic XDP mode. It shows behaviour, not production throughput. The README lists the known limitations.",
    },
    details: [
      {
        term: "Its own TCP stack",
        text: "Reassembly, RFC 6298 retransmission, Reno congestion control, SYN cookies, and detection of overlapping-segment evasion.",
      },
      {
        term: "Inspection inside TLS",
        text: "Hyperscan runs in streaming mode, so a Snort rule still matches when its pattern is split across packets.",
      },
      {
        term: "Tested by breaking it",
        text: "A reassembly fuzzer, plus a torture suite with reordering, corruption, slowloris and SYN floods.",
      },
    ],
    tools: "eBPF / XDP, AF_XDP, OpenSSL, Hyperscan, epoll",
  },
  {
    id: "geekscode",
    name: "GeeksCode",
    href: "https://github.com/programmingGod-byte/GeeksCode",
    kind: "Desktop IDE for competitive programming, team of four",
    headline: "Codeforces inside the editor",
    summary:
      "Read a Codeforces problem, write the solution, generate test cases and run them without leaving the window.",
    details: [
      { term: "Editor", text: "Monaco with tabs, a file explorer and a real terminal through node-pty." },
      { term: "Test generator", text: "Creates input and output cases for your code, within the constraints you set." },
      { term: "Assistant", text: "Retrieval over your own project files, with the option of small custom models." },
    ],
    tools: "Electron, React, Monaco, Vite, local RAG",
  },
];

export const stack = [
  { title: "Languages", items: "C++20, Go, C, TypeScript, Python" },
  {
    title: "Systems and kernel",
    items: "Linux, io_uring, eBPF / XDP, AF_XDP, O_DIRECT, lock-free ring buffers, cache and NUMA tuning",
  },
  {
    title: "Profiling and tooling",
    items: "perf, flame graphs, bpftrace, Valgrind, objdump, CMake, Git",
  },
] as const;

export const writing = {
  title: "I also write at AlgoMesh",
  text: "AlgoMesh is where I publish what I learn building these systems: a hands-on book on C++ latency, blog posts, and step-by-step guides to building your own storage engine, eBPF firewall and order book.",
  cta: { label: "Read my book and blog on AlgoMesh", href: "https://www.algomesh.in" },
  links: [
    { label: "Book", href: "https://www.algomesh.in/ebooks" },
    { label: "Blog", href: "https://www.algomesh.in/blog" },
    { label: "Build guides", href: "https://www.algomesh.in/build" },
  ],
} as const;
