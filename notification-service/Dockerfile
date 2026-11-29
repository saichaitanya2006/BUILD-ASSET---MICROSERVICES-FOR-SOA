
FROM eclipse-temurin:21-jdk

WORKDIR /app

COPY . .

RUN chmod +x mvnw

RUN ./mvnw clean package -DskipTests

CMD ["sh", "-c", "if [ -n \"$DATABASE_URL\" ]; then case \"$DATABASE_URL\" in postgres://*|postgresql://*) db_url=\"${DATABASE_URL#*://}\"; db_url=\"${db_url#*@}\"; export DB_URL=\"jdbc:postgresql://${db_url}\" ;; *) echo 'DATABASE_URL must use postgres:// or postgresql://' >&2; exit 1 ;; esac; fi; exec java -jar target/*.jar"]
