import vine, { SimpleErrorReporter } from "@vinejs/vine";

vine.errorReporter = () => new SimpleErrorReporter();

/**
 * Vine Schema: User Login Credentials
 */
export const loginSchema = vine.object({
  phone: vine.string().trim().regex(/^[0-9]{10}$/),
  password: vine.string().minLength(4),
});

export const validateLoginCompiler = vine.compile(loginSchema);

export async function validateLoginInput(raw: unknown) {
  try {
    const data = await validateLoginCompiler.validate(raw);
    return { isValid: true as const, data, errors: undefined };
  } catch (err: any) {
    return {
      isValid: false as const,
      data: undefined,
      errors: err?.messages || { general: err.message || "Invalid login credentials format" },
    };
  }
}
