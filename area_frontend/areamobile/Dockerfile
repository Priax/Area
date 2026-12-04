# syntax=docker/dockerfile:1

FROM eclipse-temurin:25-jdk-noble AS build

COPY --from=node:24-bookworm-slim /usr/local/bin/node /usr/local/bin/
COPY --from=node:24-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

ENV ANDROID_HOME=/opt/android-sdk
ENV PATH=${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin
ARG CMDLINE_TOOLS_VERSION=11076708
RUN apt-get update && apt-get install -y --no-install-recommends unzip curl ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && mkdir -p ${ANDROID_HOME}/cmdline-tools \
 && curl -fsSL -o /tmp/tools.zip https://dl.google.com/android/repository/commandlinetools-linux-${CMDLINE_TOOLS_VERSION}_latest.zip \
 && unzip -q /tmp/tools.zip -d ${ANDROID_HOME}/cmdline-tools \
 && mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest \
 && rm /tmp/tools.zip
RUN yes | sdkmanager --licenses > /dev/null \
 && sdkmanager --install "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.22.1" > /dev/null

WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

COPY . .
ARG API_URL
ENV API_URL=${API_URL}
ARG ABIS=arm64-v8a
RUN --mount=type=cache,target=/root/.gradle \
    --mount=type=secret,id=area_keystore,required=false \
    --mount=type=secret,id=area_signing,required=false \
    if [ -f /run/secrets/area_keystore ]; then export AREA_UPLOAD_STORE_FILE=/run/secrets/area_keystore; fi; \
    if [ -f /run/secrets/area_signing ]; then set -a; . /run/secrets/area_signing; set +a; fi; \
    cd android && ./gradlew --no-daemon assembleRelease -PreactNativeArchitectures=${ABIS}

FROM scratch AS apk
COPY --from=build /app/android/app/build/outputs/apk/release/app-release.apk /client.apk

FROM busybox:1.36
COPY --from=build /app/android/app/build/outputs/apk/release/app-release.apk /client.apk
CMD ["cp", "/client.apk", "/shared/client.apk"]
