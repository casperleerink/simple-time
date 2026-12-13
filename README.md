# Simple Time

The design system of Simple Time, software for music and sound: dark, round, one bright ink, and colour only where it says something.

It is not a package to install. A project takes the system as skills for its coding agent, copies the source into its own code, and builds its own screens with it.

## Use it in a project

```sh
npx skills add casperleerink/simple-time
```

That gives the project two skills:

- `simple-time-foundations`: every colour, text style, distance and corner, and what each one is for.
- `simple-time-components`: every component and what to use it for, with the source of the system and whole example screens.

The components skill carries the `system` folder. It is copied into the project once, and from then on it is the project's own code to read and change. The system is made for the web today, in React on [UI SDK](https://github.com/vercel-labs/ui). An implementation for Rune will be built on the same core.

## Work on it

```sh
bun install
bunx playwright install chromium-headless-shell
bun run dev    # the gallery, the playground, the guide and the examples on http://localhost:4600
bun run check  # lint, types, the rules of the core, and every component in a real browser
bun run fix    # formats, and draws the skills again from the source
```

| Folder        | What is in it                                                       |
| ------------- | ------------------------------------------------------------------- |
| `system/core` | Every value and rule, as typed data. It knows nothing of React.     |
| `system/web`  | The React components, and the one stylesheet drawn from the core.   |
| `examples`    | Whole screens built with the system.                                |
| `skills`      | What other projects install, drawn from the source.                 |
| `site`        | The pages of `bun run dev`.                                         |
| `tests`       | The rules of the core, and how each component behaves in a browser. |

A change starts in the core. `bun run check` then says what else it needs: a component that is missing from the catalogue, a component without an example, skills that are out of date.

## License

[MIT](LICENSE). Most icons are from [Lucide](https://lucide.dev), under [their licenses](system/core/icons.license.txt).
