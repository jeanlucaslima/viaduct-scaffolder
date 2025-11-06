package {{packageName}}

import ch.qos.logback.classic.Level
import ch.qos.logback.classic.Logger
import com.fasterxml.jackson.databind.ObjectMapper
import kotlinx.coroutines.runBlocking
import org.slf4j.LoggerFactory
import viaduct.service.BasicViaductFactory
import viaduct.service.TenantRegistrationInfo
import viaduct.service.api.ExecutionInput

/**
 * Main entry point for the Viaduct CLI application.
 *
 * This application demonstrates basic Viaduct GraphQL execution with resolver-backed queries.
 * It accepts a GraphQL query as a command-line argument and outputs the result as JSON.
 */
fun main(argv: Array<String>) {
    // Reduce logging noise for cleaner output
    val rootLogger = LoggerFactory.getLogger(org.slf4j.Logger.ROOT_LOGGER_NAME) as Logger
    rootLogger.level = Level.ERROR

    // Initialize Viaduct with our tenant package prefix
    val viaduct = BasicViaductFactory.create(
        tenantRegistrationInfo = TenantRegistrationInfo(
            tenantPackagePrefix = "{{packageName}}"
        )
    )

    // Parse query from arguments or use default
    val query = argv.getOrNull(0) ?: "query { greeting author }"

    // Execute the GraphQL query
    val result = runBlocking {
        viaduct.execute(
            ExecutionInput.create(
                operationText = query,
                variables = emptyMap()
            )
        )
    }

    // Output pretty-printed JSON result
    val mapper = ObjectMapper()
    val json = mapper.writerWithDefaultPrettyPrinter()
        .writeValueAsString(result.toSpecification())
    println(json)
}
