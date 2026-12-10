// Raiz: sem plugins de módulo (ficam nos convention plugins de build-logic/).
// Só registra a verificação de arquitetura (regras do §3.3 do catálogo de módulos).
plugins {
    id("mfp.architecture")
    alias(libs.plugins.roborazzi) apply false
}
