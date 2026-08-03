import { db } from "@/db";
import { competitions, Competition, NewCompetition } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

// High-quality expanded realistic seed competitions (20 competitions covering top Indo & Global IT contests)
const INITIAL_SEED_COMPETITIONS: Competition[] = [
  {
    id: 1,
    title: "Global AI & Agentic Innovation Hackathon 2026",
    organizer: "Devpost & Gemini AI Labs",
    category: "AI/ML",
    description: "Build next-generation autonomous AI agents, multimodal assistants, and real-time decision workflows using Gemini 3.5 & open-source AI tooling.",
    sourceUrl: "https://devpost.com/hackathons/global-ai-agentic-2026",
    registrationDeadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days left
    eventDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$50,000 USD + Google Cloud Credits",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 2,
    title: "COMPFEST 18: Software Engineering & AI Competition",
    organizer: "Fasilkom Universitas Indonesia",
    category: "Web Dev",
    description: "Indonesia's flagship annual IT festival featuring Software Engineering Academy, Indie Game Ignite, Datathon, and Capture The Flag (CTF).",
    sourceUrl: "https://compfest.id/competition",
    registrationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "Rp 120.000.000 IDR + Mentorship",
    imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 3,
    title: "CyberSec CTF World Championship 2026",
    organizer: "CTFtime & CyberDefence League",
    category: "Cyber Security",
    description: "Jeopardy-style and Attack-Defense CTF covering Binary Exploitation, Web Hacking, Reverse Engineering, Cryptography, and Forensics.",
    sourceUrl: "https://ctftime.org/event/cybersec-ctf-world-2026",
    registrationDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days left (Closing Soon)
    eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$25,000 USD + DEFCON Finals Slots",
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 4,
    title: "Find IT! 2026: National Competitive Programming & Data",
    organizer: "DTETI Universitas Gadjah Mada",
    category: "Competitive Programming",
    description: "Annual IT contest hosted by UGM covering Competitive Programming, Data Analytics, and Innovation Hackathon.",
    sourceUrl: "https://findit.ft.ugm.ac.id/2026",
    registrationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "Rp 75.000.000 IDR + Trophy",
    imageUrl: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 5,
    title: "Next.js & Full-Stack Web Sprint 2026",
    organizer: "Vercel & Next.js Community",
    category: "Web Dev",
    description: "Build lightning-fast React 19 / Next.js 16 web applications with Server Actions, high-performance UI rendering, and streaming architectures.",
    sourceUrl: "https://vercel.com/sprint-2026",
    registrationDeadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$30,000 USD + Vercel Enterprise Sponsorship",
    imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 6,
    title: "Arkavidia 12: ITB National Datathon & CP Sprint",
    organizer: "HMIF Institut Teknologi Bandung",
    category: "Data Science",
    description: "National IT competition by ITB featuring Competitive Programming, Datathon, Game Jam, and Hackathon for Indonesian university students.",
    sourceUrl: "https://arkavidia.site/2026",
    registrationDeadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "Rp 90.000.000 IDR + Fast Track Internships",
    imageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 7,
    title: "Microsoft Imagine Cup World Championship 2026",
    organizer: "Microsoft Corporation",
    category: "AI/ML",
    description: "Global student developer competition leveraging Azure AI Services, Cloud Native architecture, and OpenAI models to solve real societal problems.",
    sourceUrl: "https://imaginecup.microsoft.com/2026",
    registrationDeadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$100,000 USD + Azure Credits + Mentorship from Satya Nadella",
    imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 8,
    title: "UI/UX Fintech Design Arena 2026",
    organizer: "DesignSystems.io & Figma Guild",
    category: "UI/UX",
    description: "Design accessible, modern financial dashboards and mobile banking experiences focusing on mathematical typographic hierarchy and micro-interactions.",
    sourceUrl: "https://designsystems.io/challenges/fintech-arena-2026",
    registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$15,000 USD + Figma Pro Subscriptions",
    imageUrl: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 9,
    title: "Asia-Pacific Competitive Programming Masters",
    organizer: "Codeforces & ICPC Foundation",
    category: "Competitive Programming",
    description: "Individual algorithmic contest with 6 intense problems ranging from Graph Algorithms, Dynamic Programming, to Number Theory.",
    sourceUrl: "https://codeforces.com/contests/apac-masters-2026",
    registrationDeadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day left (Closing Soon)
    eventDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$20,000 USD + Tech Giant Fast-Track Interviews",
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 10,
    title: "Meta Hacker Cup 2026",
    organizer: "Meta / Facebook Coding Competitions",
    category: "Competitive Programming",
    description: "Meta's annual algorithmic programming competition. Advance through Qualification, Round 1, Round 2, Round 3, to the World Finals.",
    sourceUrl: "https://facebook.com/codingcompetitions/hacker-cup/2026",
    registrationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$50,000 USD + T-Shirts & Meta Onsite Finals",
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 11,
    title: "Anforcom 2026: Diponegoro Mobile App & Web Design",
    organizer: "Himpunan Informatika Universitas Diponegoro",
    category: "Mobile Dev",
    description: "National IT competition by Undip focusing on Mobile Application Development and Creative UI/UX Web Design for sustainable technology.",
    sourceUrl: "https://anforcom.net/2026",
    registrationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "Rp 50.000.000 IDR + Trophies",
    imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 12,
    title: "Kaggle Climate Predictive Modeling Challenge",
    organizer: "Kaggle & UN Data Lab",
    category: "Data Science",
    description: "Train predictive ML models on satellite climate telemetry and atmospheric metrics to forecast extreme weather events.",
    sourceUrl: "https://kaggle.com/c/climate-predictive-2026",
    registrationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$100,000 USD",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 13,
    title: "Google Summer of Code (GSoC) 2026",
    organizer: "Google Open Source Programs",
    category: "Open Source",
    description: "Global online program focused on bringing new contributors into open source software development under mentor organizations.",
    sourceUrl: "https://summerofcode.withgoogle.com/2026",
    registrationDeadline: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$3,000 - $6,000 USD Contributor Stipend",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 14,
    title: "Indonesians IT Student Olympiad (GEMASTIK 2026)",
    organizer: "Kementerian Pendidikan & Puspresnas",
    category: "Web Dev",
    description: "National IT competition covering Software Engineering, Data Mining, Cyber Security, Game Development, and Smart City Solutions.",
    sourceUrl: "https://gemastik.kemdikbud.go.id/2026",
    registrationDeadline: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "Rp 150.000.000 IDR + Beasiswa Medali Emas",
    imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 15,
    title: "Unstop Tech Gig Hackathon 2026",
    organizer: "Unstop & Top Tech India",
    category: "AI/ML",
    description: "Pan-Asian coding sprint requiring full-stack prototype development using Generative AI, LLMs, and real-time backend microservices.",
    sourceUrl: "https://unstop.com/hackathons/tech-gig-2026",
    registrationDeadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$35,000 USD + Direct Job Placement Slates",
    imageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 16,
    title: "CodeChef SnackDown Team CP League 2026",
    organizer: "CodeChef & Unacademy",
    category: "Competitive Programming",
    description: "Global team competitive programming contest open to all coders. Compete in teams of 2 to solve algorithmic challenges.",
    sourceUrl: "https://codechef.com/snackdown/2026",
    registrationDeadline: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$40,000 USD + World Final Onsite Trips",
    imageUrl: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 17,
    title: "Unity 3D Game Dev Showcase & Jam",
    organizer: "Itch.io & Unity Global",
    category: "Game Dev",
    description: "48-hour game jam challenge centered on 'Reversing Gravity'. Build dynamic 2D/3D WebGL games with custom shaders and spatial audio.",
    sourceUrl: "https://itch.io/jam/unity-showcase-2026",
    registrationDeadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // Closing soon
    eventDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$12,000 USD + Steam Publishing Grants",
    imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 18,
    title: "Global Open Source Software Fellowship",
    organizer: "Major League Hacking (MLH)",
    category: "Open Source",
    description: "Contribute to critical open-source infrastructure projects under mentor guidance with stipend support for accepted student developers.",
    sourceUrl: "https://mlh.io/fellowship-2026",
    registrationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$5,000 USD Monthly Stipends + Mentorship",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 19,
    title: "Hackerearth Deep Learning World Cup",
    organizer: "HackerEarth & Nvidia Inception",
    category: "AI/ML",
    description: "Computer Vision and Natural Language Processing competition focused on medical image segmentation and multi-modal classification.",
    sourceUrl: "https://hackerearth.com/challenges/dl-world-cup-2026",
    registrationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    eventDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$40,000 USD + Nvidia H100 GPU Hours",
    imageUrl: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 20,
    title: "Cross-Platform Flutter & Mobile Cup",
    organizer: "MobileDev Asia & Google Developers",
    category: "Mobile Dev",
    description: "Craft performant native and cross-platform mobile apps for offline productivity, healthcare, and peer-to-peer connection.",
    sourceUrl: "https://mobiledev.org/cup-2026",
    registrationDeadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Ended 2 days ago
    eventDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    fee: "Free",
    prizePool: "$18,000 USD + Apple Developer Accounts",
    imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80",
    isVerified: true,
    lastScrapedAt: new Date(),
    createdAt: new Date(),
  },
];

// Fallback in-memory cache
let inMemoryCompetitions: Competition[] = [...INITIAL_SEED_COMPETITIONS];

export async function getAllCompetitions(): Promise<Competition[]> {
  if (db && process.env.DATABASE_URL) {
    try {
      const records = await db
        .select()
        .from(competitions)
        .orderBy(desc(competitions.createdAt));

      if (records.length > 0) {
        return records;
      }

      // Seed DB if empty
      for (const item of INITIAL_SEED_COMPETITIONS) {
        await db
          .insert(competitions)
          .values({
            title: item.title,
            organizer: item.organizer,
            category: item.category,
            description: item.description,
            sourceUrl: item.sourceUrl,
            registrationDeadline: item.registrationDeadline,
            eventDate: item.eventDate,
            fee: item.fee,
            prizePool: item.prizePool,
            imageUrl: item.imageUrl,
            isVerified: item.isVerified,
            lastScrapedAt: item.lastScrapedAt,
            createdAt: item.createdAt,
          })
          .onConflictDoNothing();
      }

      return await db
        .select()
        .from(competitions)
        .orderBy(desc(competitions.createdAt));
    } catch (err) {
      console.warn("Neon DB query error, falling back to local memory store:", err);
    }
  }

  return [...inMemoryCompetitions].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

export async function upsertCompetition(data: NewCompetition): Promise<Competition> {
  const now = new Date();
  const payload = {
    title: data.title,
    organizer: data.organizer,
    category: data.category,
    description: data.description || null,
    sourceUrl: data.sourceUrl,
    registrationDeadline: data.registrationDeadline ? new Date(data.registrationDeadline) : null,
    eventDate: data.eventDate ? new Date(data.eventDate) : null,
    fee: data.fee || "Free",
    prizePool: data.prizePool || "TBA",
    imageUrl: data.imageUrl || null,
    isVerified: data.isVerified ?? true,
    lastScrapedAt: now,
  };

  if (db && process.env.DATABASE_URL) {
    try {
      const inserted = await db
        .insert(competitions)
        .values(payload)
        .onConflictDoUpdate({
          target: competitions.sourceUrl,
          set: {
            title: payload.title,
            organizer: payload.organizer,
            category: payload.category,
            description: payload.description,
            registrationDeadline: payload.registrationDeadline,
            eventDate: payload.eventDate,
            fee: payload.fee,
            prizePool: payload.prizePool,
            imageUrl: payload.imageUrl,
            lastScrapedAt: now,
          },
        })
        .returning();

      if (inserted.length > 0) {
        return inserted[0];
      }
    } catch (err) {
      console.warn("Neon DB upsert error, falling back to local memory store:", err);
    }
  }

  // Local memory store fallback
  const existingIdx = inMemoryCompetitions.findIndex((c) => c.sourceUrl === payload.sourceUrl);
  if (existingIdx >= 0) {
    inMemoryCompetitions[existingIdx] = {
      ...inMemoryCompetitions[existingIdx],
      ...payload,
      lastScrapedAt: now,
    };
    return inMemoryCompetitions[existingIdx];
  } else {
    const newRecord: Competition = {
      id: inMemoryCompetitions.length + 1,
      ...payload,
      createdAt: now,
    };
    inMemoryCompetitions.unshift(newRecord);
    return newRecord;
  }
}

export async function deleteCompetitionById(id: number): Promise<boolean> {
  if (db && process.env.DATABASE_URL) {
    try {
      await db.delete(competitions).where(eq(competitions.id, id));
    } catch (err) {
      console.warn("Neon DB delete error:", err);
    }
  }

  inMemoryCompetitions = inMemoryCompetitions.filter((c) => c.id !== id);
  return true;
}

export async function seedDefaults(): Promise<Competition[]> {
  inMemoryCompetitions = [...INITIAL_SEED_COMPETITIONS];
  return getAllCompetitions();
}
