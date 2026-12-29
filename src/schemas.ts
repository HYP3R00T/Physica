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

const date = z.coerce.date()

/** These also stand in browser tabs, search results and links, which show no equations. */
const plainWords = z
  .string()
  .min(1)
  .refine(
    (value) => !/(?<!\\)\$[^$]+\$/.test(value),
    "Can't hold an equation in $. Use plain words or characters, such as c²",
  )

export const noteSchema = <Author extends z.ZodType>({ author }: { author: Author }) =>
  z.strictObject({
    title: plainWords,
    description: plainWords,
    /** The topics of its unit that this note covers, by the names in their addresses. */
    topics: z.array(slug).default([]),
    /** Which of the points under those topics it has a part about, each with the name of its heading in the address. */
    parts: z.record(z.string(), slug).optional(),
    authors: z.array(author).default([]),
    /** More words that search should find it by. */
    tags: z.array(z.string()).default([]),
    created: date,
    updated: date.optional(),
    /** `draft` until a person has checked the physics. The page says so. */
    state: z.enum(["draft", "reviewed"]).default("draft"),
    /** Keeps the note off the website. */
    hide: z.boolean().default(false),
    /** The main figure, which stays on screen while the steps go by. */
    figure: slug.optional(),
    /** What a reader must already know. Each is the file name of a note, or plain words while there's no such note. */
    needs: z.array(z.string().min(1)).default([]),
    /** What those gave the reader and what this one asks instead, in a sentence or two. The page says it after their names. */
    buildsOn: plainWords.optional(),
    /** The note that comes before this one in the recommended order. */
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
    /** One question that shows whether the note worked. The studio asks it; the page doesn't show it. */
    check: z.strictObject({ question: z.string().min(1), answer: z.string().min(1) }).optional(),
    /** Which later note takes up the question this one leaves open. Readers never see this. */
    leftOpen: z.string().min(1).optional(),
    /** For authors. Readers never see these. */
    notes: z.array(z.string().min(1)).default([]),
  })

export type NoteData = z.output<ReturnType<typeof noteSchema<z.ZodString>>>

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
