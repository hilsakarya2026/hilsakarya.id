import java.util.Properties

plugins {
    id("com.android.application")
}

val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties().apply {
    if (keystorePropertiesFile.exists()) {
        keystorePropertiesFile.inputStream().use { load(it) }
    }
}

android {
    namespace = "id.hilsakarya.app"
    compileSdk = 37

    buildFeatures {
        resValues = true
    }

    defaultConfig {
        applicationId = "id.hilsakarya.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 3
        versionName = "1.0.2"

        resValue("string", "app_name", "HilsaKarya")
        resValue("string", "launch_url", "https://www.hilsakarya.web.id/")
    }

    signingConfigs {
        if (keystorePropertiesFile.exists()) {
            create("release") {
                val storeFilePath = keystoreProperties.getProperty("storeFile")
                if (!storeFilePath.isNullOrBlank()) {
                    storeFile = rootProject.file(storeFilePath)
                }
                storePassword = keystoreProperties.getProperty("storePassword")
                keyAlias = keystoreProperties.getProperty("keyAlias")
                keyPassword = keystoreProperties.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (signingConfigs.findByName("release") != null) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

base {
    archivesName.set("hilsakarya")
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
}

tasks.matching { it.name == "assembleRelease" }.configureEach {
    doLast {
        val releaseDir = layout.buildDirectory.dir("outputs/apk/release").get().asFile
        val sourceApk = File(releaseDir, "hilsakarya-release.apk")
        val targetApk = File(releaseDir, "hilsakarya.apk")
        if (sourceApk.exists()) {
            sourceApk.copyTo(targetApk, overwrite = true)
            sourceApk.delete()
        }
        val metadataFile = File(releaseDir, "output-metadata.json")
        if (metadataFile.exists()) {
            metadataFile.writeText(
                metadataFile.readText().replace("hilsakarya-release.apk", "hilsakarya.apk")
            )
        }
    }
}

tasks.matching { it.name == "bundleRelease" }.configureEach {
    doLast {
        val bundleDir = layout.buildDirectory.dir("outputs/bundle/release").get().asFile
        val sourceAab = File(bundleDir, "hilsakarya-release.aab")
        val targetAab = File(bundleDir, "hilsakarya.aab")
        if (sourceAab.exists()) {
            sourceAab.copyTo(targetAab, overwrite = true)
            sourceAab.delete()
        }
    }
}
