# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`create-viaduct` is a TypeScript-based CLI scaffolder for generating production-ready Viaduct (GraphQL framework) starter projects. The tool is modeled after `create-astro` and generates Kotlin/Gradle projects with zero global dependencies after creation.

**Key characteristics:**
- Published to npm as `create-viaduct`
- Invoked via `npm create viaduct@latest <dir>`
- Interactive by default (using @clack/prompts), fully scriptable via flags
- Generates Kotlin projects with Gradle wrapper, mise toolchains, and Viaduct plugins
- ESM-only project (`"type": "module"` in package.json)
- Built with `tsup` for fast bundling (TypeScript → JavaScript)

## Common Commands

### Development
```sh
# Install dependencies
npm install

# Build the TypeScript source
npm run build

# Watch mode for development
npm run dev

# Type checking
npm run typecheck

# Linting
npm run lint

# Run tests
npm run test
```

### Testing locally
```sh
# Link for local testing
npm link

# Create a test project (interactive)
create-viaduct my-test-app

# Test with all defaults (non-interactive)
create-viaduct my-test-app --yes

# Test directly with node (without npm link)
node bin/create-viaduct.js my-test-app --yes

# Clean up test projects
rm -rf my-test-app
```

### Publishing
```sh
npm run build
npm version patch  # or minor/major
npm publish
```

## Architecture

### Entry Points
- `bin/create-viaduct.js` - Executable shim that imports the built CLI
- `src/index.ts` - Main CLI logic using Commander for argument parsing

### Core Modules
- `src/types.ts` - TypeScript type definitions for options, variables, version matrices
- `src/lib/utils.ts` - Package manager detection, directory validation, spinner utilities
- `src/lib/versions.ts` - Version matrix validation (Gradle 8.x + Kotlin 1.9.x, Gradle 9.x + Kotlin 2.x)
- `src/lib/prompts.ts` - Interactive prompts using @clack/prompts
- `src/lib/template.ts` - Template copying and Mustache variable rendering
- `src/lib/mise.ts` - mise.toml generation and trust handling
- `src/lib/gradle.ts` - Gradle wrapper installation

### Template System
Templates live in `templates/<name>/` and use Mustache syntax for variable interpolation.

**Current templates:**
- `cli-basic` - Kotlin CLI with Viaduct core, resolvers, and GraphQL schema

**Template rendering:**
1. Copy template directory to target
2. Render all text files with Mustache (skip binaries like .jar files)
3. Rename `{{pkgPath}}` directories to actual package structure (e.g., `com/example/app`)

**Template variables:**
- `{{projectName}}` - Derived from target directory name
- `{{packageName}}` - Java package (e.g., `com.example.viadapp`)
- `{{pkgPath}}` - Package as path (e.g., `com/example/viadapp`)
- `{{versions.gradle}}`, `{{versions.kotlin}}`, `{{versions.java}}`, `{{versions.viaduct}}`
- `{{useMise}}` - Boolean for conditional mise content
- `{{license}}`, `{{author}}`, `{{year}}`

### Version Matrix Logic

The CLI enforces compatibility rules in `src/lib/versions.ts`:

- **Gradle 8.x** → Kotlin 1.9.x (supported)
- **Gradle 9.x** → Kotlin 2.0+ (experimental, warns about Viaduct plugin compatibility)
- **Auto-adjustment:** If user selects Gradle ≥ 9 with Kotlin < 2.0, automatically bump Kotlin to 2.0.0 with warning
- **Java:** Always 17 in toolchain, locked in `build.gradle.kts`

### Execution Flow

1. Parse CLI arguments with Commander
2. Prompt for missing options (skipped if `--yes`)
3. Validate version matrix, auto-adjust if needed
4. Ensure target directory is empty (or force-overwrite with `--yes`)
5. Copy template files
6. Render Mustache variables in all text files
7. Write `mise.toml` if `--mise` enabled
8. Attempt `mise trust` (soft-fail if mise not installed)
9. Install Gradle wrapper via system `gradle` (soft-fail with instructions if missing)
10. Initialize git repo if `--git`
11. Optionally verify with `./gradlew clean build` and example query if `--verify`
12. Print next steps

### Error Handling

Exit codes:
- `0` - Success
- `1` - Generic error (missing directory, filesystem issues)
- `2` - Unsupported version matrix
- `3` - Filesystem/permission errors

Soft failures (warn but continue):
- `mise trust` fails → print manual instructions
- Gradle wrapper generation fails → print instructions for mise or Foojay plugin

**Soft-fail pattern:**
The codebase uses a `tryRun` utility (in `src/lib/utils.ts`) for graceful error handling. This pattern allows operations like mise trust/install and gradle wrapper generation to fail without blocking the entire scaffolding process. When `soft: true`, the function returns `{ ok: boolean, value?, error? }` instead of throwing, enabling the CLI to warn users and provide manual instructions.

## Template Structure (cli-basic)

Generated Kotlin project structure:
```
my-app/
├── build.gradle.kts              # Gradle build config with Viaduct plugins
├── settings.gradle.kts           # Gradle settings
├── mise.toml                     # Toolchain versions (Java 17, Gradle 8.7)
├── gradle/
│   ├── wrapper/                  # Gradle wrapper files
│   └── libs.versions.toml        # Version catalog
├── src/main/
│   ├── viaduct/schema/
│   │   └── schema.graphqls       # GraphQL schema
│   └── kotlin/{pkgPath}/
│       ├── ViaductApplication.kt # Main entry point
│       └── resolvers/
│           └── HelloWorldResolvers.kt
├── .github/workflows/
│   └── gradle.yml                # CI workflow (if --ci=github)
├── .gitignore
├── README.md
└── LICENSE (optional)
```

## Key Dependencies

**Runtime (CLI):**
- `@clack/prompts` - Interactive CLI prompts
- `commander` - Argument parsing
- `execa` - Shell command execution
- `fs-extra` - Enhanced filesystem operations
- `mustache` - Template rendering

**Generated project:**
- Viaduct (com.airbnb.viaduct.*) - GraphQL execution framework
- Kotlin stdlib
- kotlinx-coroutines
- Jackson (JSON serialization)
- Logback (logging)
- JUnit 5 (testing)

## Important Notes

- **Package name validation:** Must match regex `^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)*$` (lowercase, dot-separated)
- **Gradle wrapper:** Generated via `gradle wrapper --gradle-version=X`. If system gradle not found, prints instructions for mise or Foojay plugin fallback
- **mise trust:** Required for mise to use `mise.toml`. CLI attempts to run it, but users may need to do manually
- **Binary files:** Template rendering skips `.jar`, `.png`, `.jpg`, etc. to avoid corrupting binary wrapper files
- **Conditional rendering:** Mustache sections (`{{#useMise}}...{{/useMise}}`) control optional content like mise setup instructions

## Troubleshooting

### Build fails after scaffolding
- Ensure mise is trusted: `mise trust && mise install`
- Verify Java 17: `java -version`
- Check Gradle wrapper: `./gradlew --version`

### Template not found error
- Ensure `templates/` directory is included in npm package (see `package.json` `files` array)
- Check template name matches exactly (case-sensitive)

### Version matrix error
- Verify Gradle/Kotlin compatibility
- Use default versions (Gradle 8.7 + Kotlin 1.9.24) for production

### gradlew not executable
- Run `chmod +x gradlew` in generated project
- Generated projects should include executable bit, but git clone may reset it
- git commit often