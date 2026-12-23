# Portfolio Website Specification — Shivam Kumar

Build a **Next.js (App Router) + TypeScript + Tailwind CSS** portfolio website for **Shivam Kumar** in this directory.  
The goal: when a **hiring manager, staff systems engineer, or HFT/backend recruiter** opens this site, within 5 seconds they see undeniable engineering depth, real systems projects, and a clean, authoritative presentation.

---

## Tech Stack & Project Setup
- **Framework:** Next.js (App Router), strict TypeScript, Tailwind CSS.
- **Fonts:** `Inter` (UI/prose) and `JetBrains Mono` (metrics, badges, latency numbers, section indices) via `next/font/google`.
- **Static-Export Ready:** Configure `next.config.*` with `output: 'export'` and `images: { unoptimized: true }` so it deploys effortlessly to both **Vercel** and **GitHub Pages**.
- **Clean Architecture:** Separate data from UI (`src/data/portfolio.ts`) and modularize components (`Navbar`, `Hero`, `LatencyVisual`, `Projects`, `BookSection`, `Stack`, `Contact`).
- **SEO & Link Previews:** Full `metadata` + OpenGraph/Twitter tags in `app/layout.tsx` so links shared with recruiters render cleanly.

---

## Design & Aesthetic (Systems / HFT Grade)
- **Visual Identity:** Dark, razor-sharp, high-contrast systems-engineering aesthetic inspired by the *C++ Latency Lab* book cover:
  - Background: `#090b0f` (deep obsidian), surface cards: `#10141b`, elevated hover: `#151b24`, hairline borders: `#1e2633`.
  - Text: `#edf2f7` primary, `#8b949e` secondary/muted.
  - Accent: `#34d399` (terminal emerald) used sparingly for verified metrics, live indicators, and subtle focus/hover states.
- **What to Avoid (Critical for Senior/HFT Hiring):**
  - **NO** generic "Hi, I'm a passionate developer" clichés.
  - **NO** skill progress bars, percentage rings, or 5-star ratings.
  - **NO** heavy 3D/particle backgrounds, laggy animations, or bloated UI kits. Keep it fast, crisp, and intentional.

---

## Verified Facts Only (Do NOT Invent Anything)
- **Name:** Shivam Kumar
- **Title / Target:** Systems & Low-Latency **C++20 / Go** Engineer
- **Education:** Indian Institute of Technology (**IIT**) Mandi
- **Book & Writing:** Author of ***C++ Latency Lab: Measuring, Profiling and Optimizing Latency with perf, Flame Graphs and Friends*** · Writing at `https://algomesh.in`
- **GitHub:** `https://github.com/programmingGod-byte`
- **Email:** `shivam.kumar262200628@gmail.com`

---

## Page Structure & High-Impact Sections

### 1. Minimal Sticky Header (`Navbar`)
- Left: `shivam kumar` in clean monospace (`~ $` or subtle emerald dot indicator).
- Right: `Projects` (`#projects`), `Book` (`#book`), `Stack` (`#stack`), `Contact` (`#contact`), plus a crisp `GitHub ↗` button.

### 2. Hero — Pass the "5-Second Recruiter Test"
- **Left Column:**
  - Eyebrow badge: `IIT Mandi · Systems & Low-Latency C++20 / Go`
  - Headline: **Shivam Kumar**
  - High-signal pitch: *"I build zero-allocation C++20 storage and network engines, lock-free concurrency primitives, and Go backend systems—and wrote a 250-page hands-on book on Linux latency engineering."*
  - Primary CTAs: `Explore Systems Work` (`#projects`), `Read C++ Latency Lab` (`https://algomesh.in`), `Get in Touch` (`mailto:shivam.kumar262200628@gmail.com`).
  - Quick proof strip (3 compact monospace stats): `500K+ IOPS` (FluxIO) · `11 C++20 Labs` (Latency Book) · `eBPF / io_uring / AF_XDP` (Kernel-Bypass Stack).
- **Right Column (`LatencyVisual`):**
  - A clean, interactive **SVG Tail-Latency Curve (`p50 → p99.999`)** inspired by the *C++ Latency Lab* cover, allowing visitors to toggle between **Naive (`std::map` + alloc)** vs. **Optimized (Flat array + zero-alloc)** or inspect percentile markers on hover. Subtle, fast, and immediately signals domain mastery.

### 3. Selected Systems Projects (`#projects`)
Render a 2-column grid of engineering case-study cards (not generic link cards). Every card must show **what it is**, **how it works under the hood**, **verified metrics/tags**, and a direct **GitHub link**:

1. **FluxIO** — `https://github.com/programmingGod-byte/FluxIO`
   - *Category:* Async NVMe Storage Engine · `C++20`
   - *Highlight metric badge:* `500K+ IOPS · <10µs latency`
   - *Summary:* Zero-allocation asynchronous storage engine for NVMe Direct I/O (`O_DIRECT`), built on Linux `io_uring` (`SQPOLL`), lock-free ring buffers, and an auto-scaling chunk manager (`FileBlockManager`).
   - *Tags:* `C++20`, `io_uring`, `O_DIRECT`, `Lock-Free`, `NVMe`
2. **NanoVaultDb** — `https://github.com/programmingGod-byte/NanoVaultDb`
   - *Category:* Hybrid DB & HFT Matching Engine · `C++20`
   - *Summary:* Ultra-low-latency relational database and HFT matching engine engineered from scratch in modern C++20 with cache-aligned memory layouts and a zero-allocation hot path.
   - *Tags:* `C++20`, `HFT`, `Matching Engine`, `Cache-Aligned`
3. **AETHON** — `https://github.com/programmingGod-byte/AETHON`
   - *Category:* Kernel-Bypass Security Engine & Reverse Proxy · `C++20`
   - *Summary:* High-throughput network security engine and reverse proxy using Linux `eBPF/XDP` and `AF_XDP` zero-copy sockets—featuring kernel DDoS rate-limiting, in-line TLS 1.2/1.3 termination, SNI multi-port routing, Intel Hyperscan DPI (Snort/Suricata), and in-place TCP RST injection.
   - *Tags:* `C++20`, `eBPF / XDP`, `AF_XDP`, `TLS 1.3`, `Hyperscan`
4. **GeeksCode** — `https://github.com/programmingGod-byte/GeeksCode`
   - *Category:* AI-Powered Competitive Programming IDE · `JavaScript / Electron`
   - *Summary:* Desktop IDE for competitive programmers integrating a Monaco editor, Codeforces problem browser, automated test case generator, and a local RAG-based AI assistant.
   - *Tags:* `Electron`, `Monaco`, `Local RAG`, `Codeforces`

### 4. Published Book & Technical Writing (`#book`)
- Feature ***C++ Latency Lab: Measuring, Profiling and Optimizing Latency with perf, Flame Graphs and Friends*** in a dedicated, high-contrast spotlight card (resembling a dark book edition).
- Highlight what it covers: **11 runnable C++20 labs**—invariant TSC timing, `perf`, Flame Graphs, cache/TLB latency, branch prediction, allocation/page faults, lock-free SPSC queues, OS jitter, network latency, order book tick-to-trade capstone, and LTO/PGO.
- Direct CTA to `https://algomesh.in`.

### 5. Technical Stack (`#stack`)
Clean, scannable 3-column grid (no progress bars):
- **Languages:** `C++20`, `Go`, `C`, `TypeScript`, `Python`
- **Systems & Kernel:** `Linux`, `io_uring`, `eBPF / XDP`, `AF_XDP`, `O_DIRECT`, `Lock-Free Ring Buffers`, `Cache & NUMA Tuning`
- **Profiling & Tooling:** `perf`, `FlameGraphs`, `bpftrace`, `Valgrind`, `objdump`, `CMake`, `Git`

### 6. Direct Hiring Contact & Footer (`#contact`)
- Clear call-to-action for **internships / full-time Systems, Low-Latency C++, Backend (Go), or HFT Infrastructure roles**.
- One-click **Copy Email** button (`shivam.kumar262200628@gmail.com`) with toast feedback + direct links to **GitHub** and **algomesh.in**.

---

## Quality Bar
- Verify the build passes cleanly (`npm run build`) with zero TypeScript or ESLint errors.
- Responsive across mobile, tablet, and desktop; clean keyboard focus states and accessible contrast.
