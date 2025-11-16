# 階段 1: 建置 (使用 Maven)
FROM maven:3.8.5-openjdk-17-slim AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# 執行 Maven 打包，跳過測試
RUN mvn clean package -DskipTests

# 階段 2: 執行 (使用輕量級 JRE)
FROM openjdk:17-jre-slim
WORKDIR /app
# 從 'build' 階段複製 JAR 檔
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
# (注意) 使用 exec 格式以正確處理 signals
ENTRYPOINT ["java", "-jar", "app.jar"]