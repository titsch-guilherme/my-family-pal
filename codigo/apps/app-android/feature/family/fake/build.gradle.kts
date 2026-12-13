// Código simulado (ADR-0051): adaptadores em memória e sementes do módulo `family`. Só a variante `mock` do :app e os
// testes dependem deste módulo; `dev` e `prod` nunca o têm no classpath.
plugins {
    id("mfp.android.library")
}

dependencies {
    api(project(":feature:family"))
    implementation(project(":core:common"))
}
