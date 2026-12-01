// Única função serverless do projeto: o vercel.json reescreve todo /api/* para cá
// e o Express resolve o roteamento, igual ao dev e ao `npm start`.
//
// Não volte a criar um arquivo por rota: além do teto de funções do plano Hobby,
// os catch-alls da Vercel só casam um segmento de path neste projeto (ver a514896),
// o que fazia /api/signups/window/:id/confirm dar 404 antes de chegar no Express.
import { createApp } from "../server/app.js";

export default createApp({ serveFrontend: false });
