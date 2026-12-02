#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# QUÍMICA IN SILICO CONTROLE — ANDROID APK BUILDER (Zero-Gradle Fast SDK Pipeline)
# Compiles Java sources, bundles Light-Mode 20-slide Web assets + Custom Adaptive
# & Multi-DPI Icons, converts to DEX, aligns, and signs QuimicaInSilicoController.apk
# ==============================================================================

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_DIR="$PROJECT_ROOT/android-app"
BUILD_DIR="$APP_DIR/build"

# Auto-detect installed Android SDK
if [ -n "${ANDROID_SDK_ROOT:-}" ] && [ -d "$ANDROID_SDK_ROOT" ]; then
    SDK_ROOT="$ANDROID_SDK_ROOT"
elif [ -d "$HOME/Android/Sdk" ]; then
    SDK_ROOT="$HOME/Android/Sdk"
elif [ -d "/tmp/android-sdk" ]; then
    SDK_ROOT="/tmp/android-sdk"
else
    echo "ERRO: Android SDK não encontrado. Defina ANDROID_SDK_ROOT."
    exit 1
fi

BUILD_TOOLS="$(ls -d "$SDK_ROOT"/build-tools/* | sort -V | tail -n 1)"
PLATFORM_JAR="$(ls "$SDK_ROOT"/platforms/android-*/android.jar | sort -V | tail -n 1)"

echo ">>> SDK: $SDK_ROOT"
echo ">>> Build Tools: $BUILD_TOOLS"
echo ">>> Platform: $PLATFORM_JAR"

echo ">>> [1/6] Preparando diretórios e copiando arquivos web para assets/www/..."
rm -rf "$BUILD_DIR" "$APP_DIR/assets"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex" "$APP_DIR/assets/www/assets"

cp "$PROJECT_ROOT/index.html" "$APP_DIR/assets/www/"
cp "$PROJECT_ROOT/projetor.html" "$APP_DIR/assets/www/"
cp "$PROJECT_ROOT/styles.css" "$APP_DIR/assets/www/"
cp "$PROJECT_ROOT/mobile-app.css" "$APP_DIR/assets/www/"
cp "$PROJECT_ROOT/shared-data.js" "$APP_DIR/assets/www/"
cp "$PROJECT_ROOT/app.js" "$APP_DIR/assets/www/"
cp "$PROJECT_ROOT/assets/"*.svg "$APP_DIR/assets/www/assets/"
cp "$PROJECT_ROOT/assets/"*.png "$APP_DIR/assets/www/assets/" 2>/dev/null || true

echo ">>> [2/6] Compilando recursos Android (Ícones Adaptive + Multi-DPI) com aapt2..."
"$BUILD_TOOLS/aapt2" compile --dir "$APP_DIR/res" -o "$BUILD_DIR/res.zip"
"$BUILD_TOOLS/aapt2" link \
    -o "$BUILD_DIR/unaligned.apk" \
    -I "$PLATFORM_JAR" \
    --manifest "$APP_DIR/AndroidManifest.xml" \
    -A "$APP_DIR/assets" \
    --java "$BUILD_DIR/gen" \
    "$BUILD_DIR/res.zip"

echo ">>> [3/6] Compilando código Java (MainActivity + LanPresentationServer)..."
javac --release 11 \
    -cp "$PLATFORM_JAR" \
    -d "$BUILD_DIR/classes" \
    "$BUILD_DIR/gen/br/edu/ifsuldeminas/quimicainsilico/R.java" \
    "$APP_DIR/src/br/edu/ifsuldeminas/quimicainsilico/LanPresentationServer.java" \
    "$APP_DIR/src/br/edu/ifsuldeminas/quimicainsilico/MainActivity.java"

echo ">>> [4/6] Convertendo bytecode Java para classes.dex com d8..."
"$BUILD_TOOLS/d8" \
    --lib "$PLATFORM_JAR" \
    --min-api 23 \
    --output "$BUILD_DIR/dex" \
    "$BUILD_DIR/classes/br/edu/ifsuldeminas/quimicainsilico/"*.class

cd "$BUILD_DIR/dex"
zip -q -u "$BUILD_DIR/unaligned.apk" classes.dex
cd "$PROJECT_ROOT"

echo ">>> [5/6] Alinhando pacote APK com zipalign..."
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/unaligned.apk" "$BUILD_DIR/aligned.apk"

echo ">>> [6/6] Assinando QuimicaInSilicoController.apk com apksigner (V1 + V2 + V3)..."
KEYSTORE="$APP_DIR/debug.keystore"
if [ ! -f "$KEYSTORE" ]; then
    keytool -genkeypair \
        -alias androiddebugkey \
        -keypass android \
        -keystore "$KEYSTORE" \
        -storepass android \
        -dname "CN=Quimica In Silico IFSULDEMINAS,O=Engenharia Computacao,C=BR" \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 >/dev/null 2>&1
fi

"$BUILD_TOOLS/apksigner" sign \
    --ks "$KEYSTORE" \
    --ks-key-alias androiddebugkey \
    --ks-pass pass:android \
    --key-pass pass:android \
    --out "$PROJECT_ROOT/QuimicaInSilicoController.apk" \
    "$BUILD_DIR/aligned.apk"

"$BUILD_TOOLS/apksigner" verify --verbose "$PROJECT_ROOT/QuimicaInSilicoController.apk"
rm -rf "$BUILD_DIR" "$APP_DIR/assets"

echo "=================================================================="
echo "✓ APK GERADO, COM ÍCONE CUSTOMIZADO E ASSINADO COM SUCESSO:"
ls -lh "$PROJECT_ROOT/QuimicaInSilicoController.apk"
echo "=================================================================="
