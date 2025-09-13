# ใช้ base image ของ postgres 16
FROM postgres:16

# กำหนด environment variable
ENV POSTGRES_USER=decemberlnwza007
ENV POSTGRES_PASSWORD=password1234
ENV POSTGRES_DB=internship_db
