import { defineConfig } from "vitest/config";

// Só lógica de domínio: utilitários do front e módulos .pure.ts do back.
// Componentes e rotas seguem verificados por build, lint e passada no app.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "server/**/*.test.ts"],
  },
});
