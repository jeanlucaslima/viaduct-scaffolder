package {{packageName}}.resolvers

import {{packageName}}.resolvers.resolverbases.QueryResolvers
import viaduct.api.Resolver

/**
 * Resolver for the 'greeting' query field.
 *
 * Returns a classic greeting message.
 */
@Resolver
class GreetingResolver : QueryResolvers.Greeting() {
    override suspend fun resolve(ctx: Context): String {
        return "Hello, World!"
    }
}

/**
 * Resolver for the 'author' query field.
 *
 * Returns the name of the author who popularized "Hello, World!" in programming.
 */
@Resolver
class AuthorResolver : QueryResolvers.Author() {
    override suspend fun resolve(ctx: Context): String {
        return "Brian Kernighan"
    }
}
