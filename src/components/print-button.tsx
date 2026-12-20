"use client";

export function PrintButton() {
  return (
    <button type="button" className="btn-secondary print:hidden" onClick={() => window.print()}>
      In / Lưu PDF
    </button>
  );
}
