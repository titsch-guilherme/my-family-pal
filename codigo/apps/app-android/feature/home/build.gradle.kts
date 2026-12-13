plugins {
    id("mfp.android.feature")
}

dependencies {
    // Adaptadores em memória dos testes e das capturas (ADR-0051).
    testImplementation(project(":feature:home:fake"))
}
