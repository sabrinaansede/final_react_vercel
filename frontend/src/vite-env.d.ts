/// <reference types="vite/client" />

/**
 * Declaraciones de tipos para archivos CSS
 * Permite importar archivos CSS sin errores de TypeScript
 */
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

/**
 * Declaraciones de tipos para archivos de imagen
 * Permite importar imágenes sin errores de TypeScript
 */
declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}
