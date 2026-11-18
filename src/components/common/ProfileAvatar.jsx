// import { memo, useState } from 'react';
// import '../../style/profileAvatar.css';

// const PALETTE = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9'];

// const initialsOf = (name = '') => {
//   const parts = name.trim().split(/\s+/).filter(Boolean);
//   if (!parts.length) return '?';
//   const first  = [...parts[0]][0];
//   const second = parts.length > 1 ? [...parts[parts.length - 1]][0] : '';
//   return (first + second).toUpperCase();
// };

// // لون ثابت لكل اسم
// const colorOf = (name = '') =>
//   PALETTE[[...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PALETTE.length];

// /**
//  * @param {string}  name      اسم الموظف (للحروف الأولى والـ accessibility)
//  * @param {string?} src       رابط الصورة (avatar.sm أو avatar.lg)
//  * @param {number}  size      بالبكسل
//  * @param {boolean} priority  true لصورة فوق الصفحة (بدون lazy loading)
//  */
// function ProfileAvatar({ name = '', src = null, size = 40, priority = false, className = '' }) {
//   // بنحفظ الرابط اللي فشل → لما الرابط يتغيّر (صورة جديدة) بيحاول تاني تلقائياً
//   const [failedSrc, setFailedSrc] = useState(null);
//   const showImage = !!src && failedSrc !== src;

//   return (
//     <span
//       className={`pa ${className}`}
//       style={{ '--pa-size': `${size}px`, '--pa-bg': colorOf(name) }}
//       role="img"
//       aria-label={name}
//     >
//       <span className="pa__initials" aria-hidden="true">{initialsOf(name)}</span>

//       {showImage && (
//         <img
//           className="pa__img"
//           src={src}
//           alt=""
//           width={size}
//           height={size}
//           loading={priority ? 'eager' : 'lazy'}
//           decoding="async"
//           referrerPolicy="no-referrer"
//           onError={() => setFailedSrc(src)}
//         />
//       )}
//     </span>
//   );
// }

// export default memo(ProfileAvatar);


import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProfilePath } from '../../helpers/profileLink';
import '../../style/profileAvatar.css';

const PALETTE = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9'];

const initialsOf = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first  = [...parts[0]][0];
  const second = parts.length > 1 ? [...parts[parts.length - 1]][0] : '';
  return (first + second).toUpperCase();
};

const colorOf = (name = '') =>
  PALETTE[[...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PALETTE.length];

/**
 * @param {string}  name      اسم الموظف
 * @param {string?} src       رابط الصورة (avatar.sm / avatar.lg)
 * @param {string?} userId    لو اتبعت → الأفاتار بيبقى لينك للبروفايل (حسب الصلاحية)
 * @param {number}  size      بالبكسل
 * @param {boolean} priority  true لصورة فوق الصفحة (بدون lazy loading)
 */
function ProfileAvatar({ name = '', src = null, userId = null, size = 40, priority = false, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = !!src && failedSrc !== src;
  const path = userId ? getProfilePath(userId) : null;

  const avatar = (
    <span
      className={`pa ${className}`}
      style={{ '--pa-size': `${size}px`, '--pa-bg': colorOf(name) }}
      {...(path ? {} : { role: 'img', 'aria-label': name })}
    >
      <span className="pa__initials" aria-hidden="true">{initialsOf(name)}</span>

      {showImage && (
        <img
          className="pa__img"
          src={src}
          alt=""
          width={size}
          height={size}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
        />
      )}
    </span>
  );

  if (!path) return avatar;

  return (
    <Link
      to={path}
      className="pa-link"
      title={name}
      aria-label={name}
      // مهم: الصفوف اللي عليها onClick (زي جدول الحضور) ما تتفتحش مع الضغط على الأفاتار
      onClick={(e) => e.stopPropagation()}
    >
      {avatar}
    </Link>
  );
}

export default memo(ProfileAvatar);