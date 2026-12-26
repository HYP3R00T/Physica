import { defineCollection, reference } from "astro:content"
import { roadmapFileIdentity } from "@physica/content/roadmap"
import { authorSchema, learningSchema, lessonSchema, postSchema, roadmapSchema } from "@physica/content/schemas"
import { glob } from "astro/loaders"

// Content lives at the top of the repository. The website only reads it.
const content = (folder: string) => `../../content/${folder}`
const author = reference("authors")

const authors = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: content("authors") }),
  schema: authorSchema,
})

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: content("posts") }),
  schema: ({ image }) => postSchema({ author, image: image() }),
})

const learning = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: content("notes") }),
  schema: learningSchema({ author }),
})

const lessons = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: content("lessons") }),
  schema: lessonSchema({ author }),
})

const roadmap = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: content("roadmap"),
    generateId: ({ entry, data }) => {
      const { id, domain } = roadmapFileIdentity(entry)
      data.domain = domain
      data.overview = id === "index"
      // Keep overview IDs distinct so duplicate strand overviews can be validated.
      return data.overview ? `overview/${entry.replaceAll("\\", "/").replace(/\.mdx?$/, "")}` : id
    },
  }),
  schema: roadmapSchema,
})

export const collections = { authors, posts, learning, lessons, roadmap }
