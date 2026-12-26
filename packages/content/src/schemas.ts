// The fields each kind of content has. Nothing here knows about Astro: what only a website can check, such as an image
// file or a link between collections, is passed in.
import { z } from "zod"

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

export const authorSchema = z.object({
  name: z.string().min(1),
  role: z.string().optional(),
  links: z
    .array(
      z.object({
        label: z.string().min(1),
        href: z.url(),
        icon: z.string().min(1),
      }),
    )
    .default([]),
})

export const postSchema = <Author extends z.ZodType, Image extends z.ZodType>({
  author,
  image,
}: {
  author: Author
  image: Image
}) =>
  z.object({
    title: z.string(),
    description: z.string(),
    pubDatetime: z.date(),
    featured: z.boolean().optional().default(false),
    draft: z.boolean().optional().default(false),
    category: z.string().optional(),
    tags: z.array(z.string()).default([]),
    authors: z.array(author).default([]),
    cover: image,
    coverAlt: z.string().optional(),
  })

export const learningSchema = <Author extends z.ZodType>({ author }: { author: Author }) =>
  z.object({
    title: z.string(),
    description: z.string().optional(),
    related: z.array(z.string()).default([]),
    roadmap: slug.optional(),
    tags: z.array(z.string()).default([]),
    authors: z.array(author).default([]),
    created: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    hide: z.boolean().optional().default(false),
  })

const roadmapMetadata = z.object({
  title: z.string().min(1),
  domain: z.enum(["mathematics", "physics"]),
  strand: slug,
  draft: z.boolean().default(false),
  hide: z.boolean().optional().default(false),
})

export const roadmapSchema = z.discriminatedUnion("overview", [
  roadmapMetadata
    .extend({
      overview: z.literal(true),
      title: z.string().default(""),
      strand: slug.or(z.literal("")).default(""),
      description: z.string().optional(),
    })
    .refine(
      (data) => Boolean(data.title) === Boolean(data.strand),
      "An overview needs both title and strand, or neither for an empty placeholder.",
    ),
  roadmapMetadata.extend({
    overview: z.literal(false),
    subject: z.string().min(1).optional(),
    stage: z.enum(["Foundations", "Advanced"]),
    dependencies: z.array(z.string()).default([]),
    follows: slug.optional(),
  }),
])

export type RoadmapData = z.output<typeof roadmapSchema>
