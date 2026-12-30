import { defineConfig } from "vite";
import { appConfig } from "@workspace/landing-ui/app/vite";

export default defineConfig(appConfig({ siteDir: import.meta.dirname }));
