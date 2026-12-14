import { createRoot } from "react-dom/client";
import Compressor from "../examples/web/compressor";
import { install, published, repository, type Skill } from "../scripts/published";
import { components } from "../system/core";
import { Button, Row, System, Text, TextField, toast } from "../system/web";
import type { pages } from "./pages";

const github = `https://github.com/${repository}`;

/** A way in to every other page of the site. A page without one does not type-check. */
const doors: Record<Exclude<keyof typeof pages, "home">, { name: string; says: string }> = {
  gallery: { name: "Gallery", says: `All ${Object.keys(components).length} components, in every size and state.` },
  play: { name: "Playground", says: "The components to press, drag and type in." },
  guide: { name: "Foundations", says: "Every colour, text style, distance and corner, and what each one is for." },
  examples: { name: "Examples", says: "Whole screens built with the system, each one file to read." },
};

const Door = ({ href, name, says }: { href: string; name: string; says: string }) => (
  <a className="door" href={href}>
    <Text kind="heading">{name}</Text>
    <Text kind="quiet">{says}</Text>
  </a>
);

const copy = () =>
  navigator.clipboard.writeText(install).then(
    () => toast("Copied the command", { tone: "success" }),
    () => toast("Could not copy", { tone: "error", description: "Select the command and copy it by hand." }),
  );

const Home = () => (
  <main className="home">
    <header>
      <h1>Simple Time</h1>
      <p className="lead">A design system for software that makes music and sound. Dark, round, one bright ink, and colour only where it says something.</p>
    </header>
    <section>
      <Row align="end">
        <TextField label="Add it to a project" readOnly value={install} />
        <Button variant="primary" leading="copy" onClick={copy}>
          Copy
        </Button>
      </Row>
      <Text kind="quiet">It is not a package. The command gives the coding agent of a project two skills, and with them the source of the system to copy into the project's own code.</Text>
    </section>
    <section>
      <h2>Built with it</h2>
      <Compressor />
    </section>
    <section>
      <h2>Look around</h2>
      <div className="doors">
        {(Object.keys(doors) as (keyof typeof doors)[]).map((page) => (
          <Door key={page} href={`/${page}`} {...doors[page]} />
        ))}
      </div>
    </section>
    <section>
      <h2>The skills</h2>
      <div className="doors">
        {(Object.keys(published) as Skill[]).map((skill) => (
          <Door key={skill} href={`${github}/tree/main/skills/${skill}`} name={skill} says={`${published[skill].split(". ")[0]}.`} />
        ))}
      </div>
    </section>
    <footer>
      <a href={github}>Source on GitHub</a>
      <a href="https://github.com/vercel-labs/ui">Built on UI SDK</a>
      <a href={`${github}/blob/main/LICENSE`}>MIT licence</a>
    </footer>
  </main>
);

createRoot(document.getElementById("root") as HTMLElement).render(
  <System>
    <Home />
  </System>,
);
