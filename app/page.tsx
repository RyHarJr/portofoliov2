import Header from "@/components/Header"
import Footer from "@/components/Footer"
import BackToTopButton from "@/components/BackToTopButton"
import Hero from "./hero"
import About from "./about"
import Experience from "./experience"
import TechStack from "./tech-stack"
import Project from "./project"
import GitHubSection from "./github"
import Playground from "./playground"
import Contact from "./contact"
import { getSiteContent } from "@/lib/content-store"

export const revalidate = 3600

export default function Home() {
  const content = getSiteContent()

  return (
    <>
      <header className="cursor-default">
        <Header />
      </header>
      <main>
        <Hero content={content.hero} />
        <About content={content.about} />
        <Experience content={content.experience} />
        <TechStack content={content.skills} />
        <Project content={content.projects} />
        <GitHubSection content={content.github} />
        {content.playground.enabled && <Playground content={content.playground} />}
        <Contact content={content.contact} />
      </main>
      <Footer />
      <BackToTopButton />
    </>
  )
}
