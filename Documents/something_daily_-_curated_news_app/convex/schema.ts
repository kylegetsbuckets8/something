import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  stories: defineTable({
    title: v.string(),
    summary: v.string(),
    url: v.string(),
    category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")),
    source: v.string(),
    publishedAt: v.number(),
    imageUrl: v.optional(v.union(v.string(), v.null())),
  })
    .index("by_category", ["category"])
    .index("by_published", ["publishedAt"])
    .index("by_url", ["url"]),
  
  saved_stories: defineTable({
    userId: v.id("users"),
    storyId: v.id("stories"),
    savedAt: v.number(),
  }).index("by_user", ["userId"]),
  
  user_stats: defineTable({
    userId: v.id("users"),
    category: v.union(v.literal("sweet"), v.literal("serious"), v.literal("silly")),
    viewCount: v.number(),
    lastViewedAt: v.number(),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
