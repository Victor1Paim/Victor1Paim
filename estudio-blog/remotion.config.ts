import { Config } from "@remotion/cli/config";
// cada projeto mora em projetos/<nome>/ (vídeos brutos + transcrições + projeto.json); _comum/ tem fontes e sons
Config.setPublicDir("./projetos");
Config.setVideoImageFormat("jpeg");
