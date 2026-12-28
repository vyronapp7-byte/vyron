#!/bin/bash
set -eu
: "${ANDROID_JAR:?Ruta de android.jar}" "${BUILD_TOOLS:?Ruta de Build Tools}" "${ECJ:?Ruta de ecj.jar}" "${DEBUG_KEY:?Ruta privada para la clave de pruebas}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp"/{classes,assets}
cp generated/native.html "$tmp/assets/VYRON.html"
"$BUILD_TOOLS/aapt" package -f -M android/AndroidManifest.xml -S android/res -A "$tmp/assets" -I "$ANDROID_JAR" -F "$tmp/base.apk"
java -jar "$ECJ" -1.8 -proc:none -nowarn -classpath "$ANDROID_JAR" -d "$tmp/classes" android/MainActivity.java
"$BUILD_TOOLS/d8" --min-api 26 --lib "$ANDROID_JAR" --output "$tmp" "$tmp"/classes/app/vyron/preview/*.class
(cd "$tmp"; zip -q base.apk classes.dex)
"$BUILD_TOOLS/zipalign" -f 4 "$tmp/base.apk" "$tmp/app.apk"
if ! test -f "$DEBUG_KEY";then
 keytool -genkeypair -keystore "$DEBUG_KEY" -alias vyron -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=VYRON Local Test'
fi
"$BUILD_TOOLS/apksigner" sign --ks "$DEBUG_KEY" --ks-pass pass:android --out dist/VYRON-0.3-Android.apk "$tmp/app.apk"
"$BUILD_TOOLS/apksigner" verify --verbose dist/VYRON-0.3-Android.apk
