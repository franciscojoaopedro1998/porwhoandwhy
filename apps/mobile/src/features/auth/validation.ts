/** Validação mínima partilhada pelos ecrãs de acesso. */
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isPassword = (value: string) => value.length >= 8;
