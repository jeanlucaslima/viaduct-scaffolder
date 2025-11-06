# {{projectName}}

A minimal Viaduct + Kotlin CLI application demonstrating GraphQL schema execution with resolver-backed queries.

## Prerequisites

This project uses **mise** for toolchain management to ensure consistent Java and Gradle versions across all environments.

- [mise](https://mise.jdx.dev/) - Polyglot tool version manager
- Java 17 (managed via mise)
- Gradle {{versions.gradle}} (managed via mise)

## Setup

{{#useMise}}
### Install toolchains with mise

```sh
mise trust
mise install
```

This will install:
- Java {{versions.java}} (Temurin distribution)
- Gradle {{versions.gradle}}

{{/useMise}}

## Build and Run

```sh
# Build the project
./gradlew clean build

# Run the application with a GraphQL query
./gradlew -q run --args="'{ greeting author }'"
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

## Project Structure

- `src/main/viaduct/schema/schema.graphqls` - GraphQL schema definition
- `src/main/kotlin/{{pkgPath}}/ViaductApplication.kt` - Main application entry point
- `src/main/kotlin/{{pkgPath}}/resolvers/` - GraphQL resolver implementations
- `gradle/libs.versions.toml` - Centralized dependency version management
- `mise.toml` - Toolchain version definitions

## Development

### Running Tests

```sh
./gradlew test
```

### Code Style

The project follows standard Kotlin conventions. Format your code with:

```sh
./gradlew ktlintFormat
```

## Troubleshooting

### Gradle Toolchain Errors

If you encounter Java toolchain errors:

1. Ensure mise is trusted: `mise trust`
2. Verify Java installation: `mise current java`
3. Check that Java 17 is active: `java -version`

### Gradle 9.x Compatibility

If using Gradle 9.x:
- Ensure Kotlin 2.x is used (Gradle 9 requires Kotlin 2.0+)
- Verify Viaduct plugin compatibility with Gradle 9.x
- Consider using Gradle 8.7 for production stability

## Technology Stack

- **Viaduct** {{versions.viaduct}} - GraphQL execution framework
- **Kotlin** {{versions.kotlin}} - Programming language
- **Gradle** {{versions.gradle}} - Build tool
- **Java** {{versions.java}} - Runtime platform

{{#license}}
## License

{{#author}}
Copyright (c) {{year}} {{author}}
{{/author}}

This project is licensed under the {{license}} License.
{{/license}}
