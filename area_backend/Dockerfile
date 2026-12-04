# syntax=docker/dockerfile:1

FROM eclipse-temurin:25-jdk-noble AS build
WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q dependency:go-offline

COPY src ./src
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q package -DskipTests \
 && java -Djarmode=tools -jar target/*.jar extract --layers --launcher --destination target/layers

FROM eclipse-temurin:25-jre-noble
WORKDIR /app

RUN useradd --system --uid 1001 spring \
 && mkdir /client_secret.json && chown spring /client_secret.json

COPY --from=build /app/target/layers/dependencies/ ./
COPY --from=build /app/target/layers/spring-boot-loader/ ./
COPY --from=build /app/target/layers/snapshot-dependencies/ ./
COPY --from=build /app/target/layers/application/ ./
COPY src/main/resources/ActionsREActions.txt ./src/main/resources/

USER spring
ARG PORTS_SERVER=8080
ENV PORTS_SERVER=${PORTS_SERVER}
EXPOSE ${PORTS_SERVER}

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "org.springframework.boot.loader.launch.JarLauncher"]
