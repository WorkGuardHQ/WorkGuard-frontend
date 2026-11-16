// src/hooks/useBackToClose.js
//
// بيخلّي زرار/إيماءة "رجوع" في الموبايل تقفل اللوحة المفتوحة (زي الإشعارات)
// بدل ما تطلّع المستخدم من الصفحة.
//
// الفكرة: لما اللوحة تتفتح بنضيف entry وهمي في الـ history. أول "رجوع" بيشيل
// الـ entry ده ونقفل اللوحة. ولو اتقفلت بطريقة تانية (ضغطة على الجرس أو بره
// اللوحة) بنشيل الـ entry الوهمي بنفسنا عشان الـ history ما يتلخبطش.
//
// الاستخدام:
//   useBackToClose(isOpen, () => setIsOpen(false), isPhone);

import { useEffect, useRef } from "react";

export default function useBackToClose(isOpen, onClose, enabled = true) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!enabled || !isOpen) return undefined;

    // بننسخ الـ state الحالي (بيحتوي idx/key بتوع React Router) عشان الـ router
    // ما يعتبرش ده تنقّل لصفحة جديدة.
    window.history.pushState({ ...window.history.state, wgOverlay: true }, "");
    let pushed = true;

    const onPopState = () => {
      pushed = false; // المتصفح شال الـ entry بتاعنا بنفسه
      onCloseRef.current();
    };
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);

      // اتقفلت من غير "رجوع": نشيل الـ entry الوهمي. لو المستخدم اتنقّل لصفحة
      // تانية في نفس اللحظة، الـ state الحالي مش بتاعنا فمنلمسوش.
      if (pushed && window.history.state && window.history.state.wgOverlay) {
        window.history.back();
      }
    };
  }, [isOpen, enabled]);
}