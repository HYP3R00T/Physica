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

/** These also stand in browser tabs, search results and links, which show no equations. */
const plainWords = z
  .string()
  .min(1)
  .refine(
    (value) => !/(?<!\\)\$[^$]+\$/.test(value),
    "Can't hold an equation in $. Use plain words or characters, such as c²",
  )

/** A note needs a title and a description. Its folder is its unit on the roadmap, its file name is its topic there, and the roadmap
    decides what comes before and after it. */
export const noteSchema = <Author extends z.ZodType>({ author }: { author: Author }) =>
  z.strictObject({
    title: plainWords,
    description: plainWords,
    /** Only when the file isn't named after its topic, or covers more than one: their names in the address of the unit. */
    topics: z.array(slug).optional(),
    /** Only when someone other than Rajesh wrote it: file names from content/authors. */
    authors: z.array(author).prefault(["rajesh"] as z.input<Author>[]),
    /** Set by a person who has checked the physics. Until then the page says that it is a draft. */
    reviewed: z.boolean().default(false),
    /** Keeps the note off the website. */
    hide: z.boolean().default(false),
    /** Only in a rare note with one figure that stays on screen while the steps go by. */
    figure: slug.optional(),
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
