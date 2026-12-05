# Cloud Run: P3 서버(server/index.mjs). 키는 Cloud Run 환경변수로만 주입한다.
FROM node:22-slim
WORKDIR /app
COPY server ./server
ENV PORT=8080
CMD ["node", "server/index.mjs"]
