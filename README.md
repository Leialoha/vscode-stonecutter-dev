# Stonecutter Dev

VS Code support for Stonecutter directives in Java, Kotlin, and Groovy files.

## Source layout

- `src/commands/` — command registration and command implementations.
  - `shared/` — reusable prompt and selection-edit helpers.
- `src/diagnostics/` — diagnostic lifecycle and conditional-block validation.
  - `parser/` — tokenizer, recursive-descent condition parser, and expression validation.
- `src/gradle/` — Gradle execution and Stonecutter workspace/version discovery.
- `src/providers/` — completion and inlay-hint providers.
  - `inlayHints/` — individual hint-generation strategies.
- `src/shared/` — shared language IDs and small cross-feature definitions.
- `src/statusbar/` — active-version status-bar item.
- `syntaxes/` — TextMate injection grammar for Stonecutter directive tokens.

`src/extension.ts` is intentionally kept as the composition root. It wires feature modules together and does not contain feature logic.

## Development

```sh
yarn install
yarn compile
yarn lint
yarn test
```

## Java formatting note

Red Hat Java uses the Eclipse JDT formatter. Its supported `java.format.comments.enabled` setting applies to comments generally, not selectively to Stonecutter directives. Eclipse formatter on/off tags protect source regions, not individual comments. VS Code does not provide a supported public API for one extension to wrap another extension's formatter provider, so this project does not register a competing Java formatter or silently disable comment formatting. Selective protection requires support from the JDT formatter itself or a formatter integration maintained by the Java extension.
