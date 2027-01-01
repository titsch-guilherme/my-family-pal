package com.myfamilypal.core.networking

import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.contracts.ApiPaths
import io.ktor.http.URLBuilder
import io.ktor.http.Url

/** Scheme, host and port: two addresses are of the same service only when the three are the same. */
private data class Origin(val scheme: String, val host: String, val port: Int) {
    constructor(url: Url) : this(url.protocol.name, url.host.lowercase(), url.port)
}

/**
 * Where the services of the app answer: the API and the assistant (`/agent`), at the same origin or not ([AppConfig]).
 * The token of the person goes to these two and nowhere else.
 */
internal class ServiceOrigins(config: AppConfig) {
    private val agentUrl = Url(config.agentBaseUrl)
    private val api = Origin(Url(config.baseUrl))
    private val agent = Origin(agentUrl)

    /** A call to the assistant goes to its own origin; every other address stays as it is. */
    fun route(url: URLBuilder) {
        val asked = url.build()
        if (Origin(asked) != api || !ApiPaths.isAgentPath(asked.encodedPath)) return
        url.protocol = agentUrl.protocol
        url.host = agentUrl.host
        url.port = agentUrl.port
    }

    fun isOurs(url: URLBuilder): Boolean = Origin(url.build()).let { it == api || it == agent }
}
