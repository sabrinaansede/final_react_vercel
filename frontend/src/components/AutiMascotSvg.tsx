import React from 'react';

interface AutiMascotSvgProps {
  /** URL de la ilustración de Auti (resuelta por Vite) */
  src: string;
  /** Texto alternativo de la ilustración */
  alt?: string;
  /** Clases CSS adicionales */
  className?: string;
  /** Callback cuando la imagen falla al cargar */
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

/**
 * Ilustración de la mascota Auti de pie por sí sola.
 * Sin contenedor, fondo, borde ni recorte: se renderiza tal cual.
 */
export const AutiMascotSvg: React.FC<AutiMascotSvgProps> = ({
  src,
  alt = 'Auti',
  className = '',
  onError
}) => {
  return (
    <img
      src={src}
      alt={alt}
      className={`auti-mascot-svg ${className}`.trim()}
      onError={onError}
    />
  );
};

export default AutiMascotSvg;
