import { defineConfig } from "vite";
const allowedHosts = [
  "8535ed1ce99881919893bb28298c8d9d--3000--preview.chatgpt.site",
];
export default defineConfig({
  server: { allowedHosts },
  preview: { allowedHosts },
});
