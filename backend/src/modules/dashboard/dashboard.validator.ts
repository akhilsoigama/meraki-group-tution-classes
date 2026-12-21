import vine from "@vinejs/vine";

export const emptyDashboardQuerySchema = vine.object({});
export const validateDashboardQueryCompiler = vine.compile(emptyDashboardQuerySchema);
