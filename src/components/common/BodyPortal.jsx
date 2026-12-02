import { createPortal } from 'react-dom';

/** Renders children directly under <body>, outside any clipping/transformed parent. */
export default function BodyPortal({ children }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}