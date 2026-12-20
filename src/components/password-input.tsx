"use client";

import { useState } from "react";

/** Ô mật khẩu có nút Hiện/Ẩn để tránh gõ sai. */
export function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const { className = "input", ...rest } = props;
  return (
    <div className="relative w-full">
      <input {...rest} type={show ? "text" : "password"} className={`${className} pr-16`} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-slate-500 hover:text-red-600"
        aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
      >
        {show ? "Ẩn" : "Hiện"}
      </button>
    </div>
  );
}
