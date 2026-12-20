import { NextResponse, type NextRequest } from "next/server";

// Kiểm tra nhanh: vào khu quản trị mà chưa có cookie phiên thì chuyển về trang đăng nhập.
// Việc xác thực thật sự nằm ở requireUser() trên server.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("ho_session")) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/quan-tri/:path*"] };
