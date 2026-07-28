import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const competitions = pgTable("competitions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organizer: text("organizer").notNull(),
  category: text("category").notNull(), // Web Dev, Cyber Security, UI/UX, Competitive Programming, Data Science, AI/ML, Mobile Dev, Hackathon
  description: text("description"),
  sourceUrl: text("source_url").unique().notNull(),
  registrationDeadline: timestamp("registration_deadline"),
  eventDate: timestamp("event_date"),
  fee: text("fee").default("Free"), // Free, Paid, or Fee amount
  prizePool: text("prize_pool"),
  imageUrl: text("image_url"),
  isVerified: boolean("is_verified").default(true),
  lastScrapedAt: timestamp("last_scraped_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Competition = typeof competitions.$inferSelect;
export type NewCompetition = typeof competitions.$inferInsert;
