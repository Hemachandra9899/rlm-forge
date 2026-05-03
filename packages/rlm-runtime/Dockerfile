FROM denoland/deno:2.3.0

WORKDIR /app

COPY deno.json ./
COPY src ./src

EXPOSE 8787

CMD ["deno", "run", "--allow-net", "--allow-env", "src/server.ts"]