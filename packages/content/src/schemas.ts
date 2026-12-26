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

const date = z.coerce.date()

export const lessonSchema = <Author extends z.ZodType>({ author }: { author: Author }) =>
  z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1),
    authors: z.array(author).default([]),
    created: date,
    updated: date.optional(),
    /** `draft` until a person has checked the physics. The page says so. */
    state: z.enum(["draft", "reviewed"]).default("draft"),
    /** The main figure, which stays on screen while the steps go by. */
    figure: slug.optional(),
    /** What a reader must already know. Each is the file name of a lesson, or plain words while there's no such lesson. */
    needs: z.array(z.string().min(1)).default([]),
    /** The lesson that comes before this one in the recommended order. */
    follows: z.string().min(1).optional(),
    /** Where the path goes from here. More than one means it splits. */
    leadsTo: z.array(z.string().min(1)).default([]),
    /** What `<Cite source="…">` points to, in the order of the numbers readers see. */
    sources: z
      .array(
        z.strictObject({
          id: slug,
          title: z.string().min(1),
          by: z.string().min(1),
          url: z.url(),
          supports: z.string().min(1),
        }),
      )
      .default([]),
    /** One question that shows whether the lesson worked. The studio asks it; the page doesn't show it. */
    check: z.strictObject({ question: z.string().min(1), answer: z.string().min(1) }).optional(),
    /** Which later lesson takes up the question this one leaves open. Readers never see this. */
    leftOpen: z.string().min(1).optional(),
    /** For authors. Readers never see these. */
    notes: z.array(z.string().min(1)).default([]),
  })

export type LessonData = z.output<ReturnType<typeof lessonSchema<z.ZodString>>>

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
