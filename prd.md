
---

# 📄 Full-Detail Product Requirements Document (PRD)

**Project:** Muhammad Dani Haikal - High-Performance QA Portfolio

**Version:** 2.0 (Context-7 MCP Optimized)

**Status:** Ready for Implementation

---

## 1. Core Identity & Visual Specs

* **Owner:** Muhammad Dani Haikal.
* **Design Language:**  *Modern Fresh Playful* . Mengutamakan kebersihan desain, keterbacaan tinggi, dan estetika premium.
* **Corner Radius:** `Extra Rounded`. Gunakan utility class Tailwind `rounded-3xl` (24px) untuk kartu besar dan `rounded-2xl` untuk tombol/input.
* **Color Palette:**
  * *Primary:* Indigo (`#4F46E5`) sebagai warna aksi/tombol.
  * *Secondary:* Emerald (`#10B981`) untuk status "Test Passed" atau "Success".
  * *Background:* Slate-50 atau Putih Bersih untuk menjaga kesan segar.
* **Typography:** Gunakan font Sans-serif modern (seperti Inter atau Geist) dengan kontras yang terjaga untuk aksesibilitas.

---

## 2. Information Architecture (Landing Page)

Urutan section wajib mengikuti alur logis berikut untuk membangun kredibilitas QA:

1. **Header:** Sticky Navbar dengan logo `<Dani/>`. Navigasi: Home, Skills, Projects (Smooth Scroll & Active Link State enabled).
2. **Hero Section:** * Nama: Muhammad Dani Haikal.
   * Headline: Fokus pada QA Mindset (Precision, Quality, Reliability).
   * CTA: "View My Work" (Scroll ke Project) dan "My Skills" (Scroll ke Skill).
3. **Stats Section (Quantitative QA):** 3-4 kolom angka. Contoh: `50+ Test Cases`, `20+ Bugs Found`, `10+ Automation Scripts`.
4. **Skills Section:** Grid 2x6 (Desktop). Tiap item berisi `[Icon] Nama Skill`. Icon menggunakan Lucide React.
5. **Workflow Section (Process):** 4 Tahap Horizontal: `Analyze Requirements` → `Test Planning` → `Test Execution` → `Bug Reporting`.
6. **Featured Projects (Limit 3):** * Setiap kartu menampilkan 1 gambar thumbnail, judul, dan deskripsi.
   * Badge tech stack: Jika >3, tampilkan `+n` yang menampilkan tooltip saat di-hover.
7. **CTA "Show More":** Tombol besar `rounded-full` menuju halaman `/projects`.
8. **Footer:** LinkedIn, GitHub, Email icons, dan copyright.

---

## 3. Detailed Page: Project Detail (`/projects/:id`)

Halaman ini harus memberikan detail teknis mendalam:

* **Multiple Image Gallery:** Grid gambar atau slider yang bisa di-zoom.
* **Project Meta:** Tanggal pengerjaan, kategori (Automation/Manual), dan tools yang digunakan.
* **Project Narrative:** Penjelasan masalah yang dihadapi, strategi testing yang dipilih, dan hasil akhir (test report).
* **External Links:** Tombol "View Repository" (GitHub) dan "View Test Report" (Link eksternal/PDF).

---

## 4. Admin Dashboard (Private Area)

* **Authentication:** Login via Better Auth (Username & Password).
* **Project CRUD:**
  * Input: Judul, Deskripsi, Tech Stack (Array), Link Repo, Link Report.
  * Image Management: Input URL dari Cloudinary (Multiple URLs).
* **Skill CRUD:** Tambah/Edit skill dan pilih icon dari list yang tersedia.

---

## 5. Technical Specification (AI Instruction Context)

Gunakan instruksi ini agar AI agent menarik library yang tepat:

* **Frameworks:** React (Latest Stable) via Vite, Express.js (Latest Stable).
* **Database:** PostgreSQL (Host: Supabase/Neon) dengan Prisma ORM (Latest Stable).
* **Auth:** Better Auth dengan session-based management.
* **Storage Strategy:** Frontend mengunggah gambar ke Cloudinary, Backend menyimpan URL ke PostgreSQL.
* **Data Structure:**
  **Cuplikan kode**

  ```
  model Project {
    id          String   @id @default(cuid())
    title       String
    description String
    techStack   String[]
    githubLink  String?
    testReport  String?
    images      Image[]  // Relation 1-to-N
    createdAt   DateTime @default(now())
  }
  model Image {
    id        String  @id @default(cuid())
    url       String
    projectId String
    project   Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  }
  ```

---

## 6. QA Checklist (Kriteria Selesai)

* [ ] Responsif di Mobile (1 Kolom), Tablet (2 Kolom), Desktop (3 Kolom).
* [ ] Smooth Scroll antar section di Landing Page berfungsi sempurna.
* [ ] Skeleton Loading muncul saat data project sedang ditarik.
* [ ] Empty State (Tampilan "Data Kosong") terdesain dengan rapi jika DB kosong.
