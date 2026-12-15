import React, { useState } from 'react';
import { getInitials } from '../../utils/formatters';

interface AvatarProps {
  src?: string;
  name: string;
  className?: string;
  online?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  className = 'w-14 h-14 rounded-2xl',
  online,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`relative shrink-0 ${className}`}>
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover ${
            className.includes('rounded-full') ? 'rounded-full' : 'rounded-2xl'
          } border border-slate-200/80`}
          loading="lazy"
        />
      ) : (
        <div
          className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#3157D5] to-cyan-500 text-white font-semibold tracking-wide ${
            className.includes('rounded-full') ? 'rounded-full' : 'rounded-2xl'
          }`}
        >
          {getInitials(name)}
        </div>
      )}
      {typeof online === 'boolean' && (
        <span
          title={online ? 'Online now' : 'Offline'}
          className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
            online ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        />
      )}
    </div>
  );
};
