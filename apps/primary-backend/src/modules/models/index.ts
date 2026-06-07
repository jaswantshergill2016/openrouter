import Elysia from "elysia";
import { ModelsModel } from "./models";
import { ModelsService } from "./service";

export const app = new Elysia({ prefix: "models" })
    .get("/", async () => {
        try {
            const models = await ModelsService.getModels();
            return {
                models
            }
        } catch (e) {
            console.error("Failed to fetch models:", e);
            throw e;
        }
    }, {
        response: {
            200: ModelsModel.getModelsResponseSchema
        }
    })
    .get("/providers", async () => {
        try {
            const providers = await ModelsService.getProviders();
            return {
                providers
            }
        } catch (e) {
            console.error("Failed to fetch providers:", e);
            throw e;
        }
    }, {
        response: {
            200: ModelsModel.getProvidersResponseSchema
        }
    })
    .get("/:id/providers", async ({ params: { id } }) => {
        try {
            const providers = await ModelsService.getModelProviders(Number(id));
            return {
                providers
            }
        } catch (e) {
            console.error("Failed to fetch model providers:", e);
            throw e;
        }
    }, {
        response: {
            200: ModelsModel.getModelProvidersResponseSchema
        }
    })
