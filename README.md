# create-viaduct

Scaffolder for production-ready Viaduct starter projects with zero global dependencies after creation.

## Quick Start

```sh
# Using npm
npm create viaduct@latest my-app

# Using pnpm
pnpm dlx create-viaduct my-app

# Using bun
bun x create-viaduct my-app
```

This will scaffold a runnable Kotlin + Viaduct GraphQL application configured with:
- ✅ Gradle wrapper (8.7 by default)
- ✅ mise toolchain management (Java 17, Gradle)
- ✅ Production-ready project structure
- ✅ GraphQL schema with resolver examples
- ✅ GitHub Actions CI workflow
- ✅ Comprehensive README

## Features

### Interactive by Default

The CLI guides you through setup with friendly prompts:
- Template selection (currently: cli-basic)
- Package name configuration
- Toolchain preferences (mise)
- CI workflow setup
- License selection

### Fully Scriptable

Use flags for non-interactive automation:

```sh
npm create viaduct@latest my-app -- \
  --template cli-basic \
  --package com.mycompany.app \
  --gradle 8.7 \
  --kotlin 1.9.24 \
  --java 17 \
  --viaduct 0.8.0 \
  --mise \
  --ci github \
  --git \
  --license mit \
  --author "Your Name" \
  --yes
```

### Zero Global Dependencies

After scaffolding, your project uses:
- **Gradle wrapper** (`./gradlew`) - no system Gradle required
- **mise toolchains** - locked Java & Gradle versions in `mise.toml`
- **Version catalogs** - centralized dependency management in `gradle/libs.versions.toml`

## CLI Reference

### Arguments

- `[directory]` - Target directory (prompts if not provided)

### Flags

| Flag | Description | Default |
|------|-------------|---------|
| `--template <name>` | Template to use (`cli-basic`) | `cli-basic` |
| `--package <name>` | Package name | `com.example.viadapp` |
| `--gradle <version>` | Gradle version | `8.7` |
| `--kotlin <version>` | Kotlin version | `1.9.24` |
| `--java <version>` | Java version | `17` |
| `--viaduct <version>` | Viaduct version | `0.8.0` |
| `--mise` / `--no-mise` | Use mise for toolchain management | `--mise` |
| `--ci <type>` | CI workflow (`github` or `none`) | `github` |
| `--git` / `--no-git` | Initialize git repository | `--git` |
| `--license <type>` | License (`mit` or `none`) | `mit` |
| `--author <name>` | Author name for license | (prompts if needed) |
| `--verify` | Run `gradlew build` and example query after scaffolding | `false` |
| `--yes` | Skip all prompts, use defaults | `false` |
| `--pm <manager>` | Package manager (`npm`, `pnpm`, `yarn`, `bun`) | (auto-detected) |

### Exit Codes

- `0` - Success
- `1` - Generic error
- `2` - Unsupported version matrix (e.g., Gradle 9 + Kotlin 1.9)
- `3` - Filesystem/permission issue

## Templates

### cli-basic (default)

A runnable Kotlin CLI using Viaduct core that prints JSON from resolver-backed GraphQL queries.

**Includes:**
- GraphQL schema (`src/main/viaduct/schema/schema.graphqls`)
- Kotlin application entry point
- Example resolvers (greeting, author)
- Gradle build configuration with version catalog
- mise toolchain configuration
- GitHub Actions workflow (optional)
- Comprehensive README with troubleshooting

**After scaffolding:**

```sh
cd my-app
mise trust && mise install  # Install Java 17 & Gradle
./gradlew clean build       # Build the project
./gradlew -q run --args "{ greeting author }"  # Run example query
```

Expected output:
```json
{
  "data": {
    "greeting": "Hello, World!",
    "author": "Brian Kernighan"
  }
}
```

## Version Matrix

The CLI validates version compatibility and auto-adjusts when needed:

| Gradle | Kotlin | Viaduct | Status |
|--------|--------|---------|--------|
| 8.x | 1.9.x | 0.8.0 | ✅ Supported |
| 9.x | 2.0+ | 0.8.x | ⚠️ Experimental (plugin may not support Gradle 9) |

**Auto-adjustment rules:**
- If Gradle ≥ 9 and Kotlin < 2.0 → bumps Kotlin to 2.x with warning
- Java toolchain always set to 17 in build.gradle.kts

## Development

### Build the CLI

```sh
npm install
npm run build
```

### Test locally

```sh
npm link
create-viaduct my-test-app
```

### Type checking

```sh
npm run typecheck
```

### Linting

```sh
npm run lint
```

## Publishing

```sh
npm version patch  # or minor, major
npm publish
```

## License

MIT
