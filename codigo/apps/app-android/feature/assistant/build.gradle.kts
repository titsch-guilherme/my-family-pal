plugins {
    id("mfp.android.feature")
}

dependencies {
    // Adaptadores em memória dos testes (ADR-0051).
    testImplementation(project(":feature:assistant:fake"))
}
