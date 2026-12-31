import java.util.Properties
plugins { id("com.android.application") }
// İmza anahtarı depoya konmaz; keystore.properties yalnız derleyen yerde durur.
val ks = Properties().apply { val f = rootProject.file("keystore.properties"); if (f.exists()) f.inputStream().use { load(it) } }
android {
    namespace = "tr.com.onurgorgulu.ogtarayici"
    compileSdk = 36
    defaultConfig {
        applicationId = "tr.com.onurgorgulu.ogtarayici"; minSdk = 26; targetSdk = 36
        versionCode = 1; versionName = (findProperty("surum") as String?) ?: "1.0.0"
        buildConfigField("String", "GUNCEL", "\"https://raw.githubusercontent.com/10UR66/og-tarayici/main/ota/\"")
    }
    signingConfigs { if (ks.isNotEmpty()) create("release") { storeFile = file(ks.getProperty("storeFile")); storePassword = ks.getProperty("storePassword"); keyAlias = ks.getProperty("keyAlias"); keyPassword = ks.getProperty("keyPassword") } }
    buildTypes { debug { isMinifyEnabled = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "kurallar.pro") }
        release { isMinifyEnabled = true; isShrinkResources = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "kurallar.pro"); signingConfig = signingConfigs.findByName("release") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    buildFeatures { buildConfig = true }
    lint { checkReleaseBuilds = false }
}
dependencies { implementation("androidx.webkit:webkit:1.14.0"); implementation("androidx.core:core:1.17.0") }
