import placeholder from "@/assets/placeholder.png"
import type { NavItem, SiteConfig } from "@/lib/types"

export const SITE: SiteConfig = {
  website: "https://physica.hyperoot.dev",
  author: "Rajesh Das",
  repo: "https://github.com/HYP3R00T/Physica",
  title: "Physica",
  description: "Physics notes, derivations, and articles that connect intuition with equations and practice.",
  image: placeholder,
  imageAlt: "Check out physica.hyperoot.dev",
  contentType: "website",
  twitterHandle: "@HYP3R00T",
  pageSize: 10,
  lang: "en",
}

// "inside" lists the addresses that belong to each place, so the header can mark where the reader is.
export const navItems: NavItem[] = [
  { href: "/modules", label: "Lessons", inside: ["/modules", "/lessons"] },
  { href: "/roadmap", label: "Roadmap", inside: ["/roadmap"] },
  { href: "/post", label: "Articles", inside: ["/post"] },
]

export const SOCIAL_LINKS = [
  {
    name: "GitHub",
    href: "https://github.com/HYP3R00T",
    active: true,
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/in/rajesh-kumar-das",
    active: true,
  },
  {
    name: "Email",
    href: "mailto:hello@rajeshdas.dev",
    active: true,
  },
]
