FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN ./mvnw -B -q dependency:go-offline
COPY src src
# Os testes rodam no CI (precisam de Docker para o Testcontainers).
RUN ./mvnw -B -q package -DskipTests

FROM eclipse-temurin:25-jre
RUN useradd --system --uid 10001 devquest
WORKDIR /app
COPY --from=build /app/target/devquest-backend-*.jar app.jar
USER devquest
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
