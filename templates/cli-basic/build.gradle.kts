plugins {
    kotlin("jvm") version libs.versions.kotlin.get()
    alias(libs.plugins.viaduct.application)
    alias(libs.plugins.viaduct.module)
    application
}

group = "{{packageName}}"
version = "1.0.0"

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of({{versions.java}}))
    }
}

viaductApplication {
    modulePackagePrefix.set("{{packageName}}")
}

viaductModule {
    modulePackageSuffix.set("resolvers")
}

dependencies {
    implementation(libs.kotlin.stdlib)
    implementation(libs.logback.classic)
    implementation(libs.kotlinx.coroutines.core)
    implementation(libs.jackson.databind)

    testImplementation(libs.junit.jupiter)
    testImplementation(libs.junit.jupiter.engine)
    testImplementation(libs.junit.platform.launcher)
    testImplementation(libs.kotlinx.coroutines.test)
}

application {
    mainClass.set("{{packageName}}.ViaductApplicationKt")
}

tasks.test {
    useJUnitPlatform()
}

tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompile> {
    kotlinOptions {
        jvmTarget = "{{versions.java}}"
        freeCompilerArgs = listOf("-Xjsr305=strict")
    }
}
