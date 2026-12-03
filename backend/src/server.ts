import { app } from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => console.info(`Leadhunter API rodando na porta ${env.PORT}`));

