import { IAccountInfo } from "@/types/common";

export interface LoginPayload {
  email?: string;
}

export const loginUser = (payload?: LoginPayload) => {
  return new Promise<IAccountInfo>((resolve) => {
    setTimeout(() => {
      const email = payload?.email?.trim() || "quanly@datcho.vn";
      const userData: IAccountInfo = {
        user: {
          fullName: "Chủ cơ sở ĐặtChỗ",
          email,
          avatar: "",
          role: {
            roleName: "user",
            id: 0,
          },
        },
        accessToken: "session-token",
        refreshToken: "session-refresh-token",
      };

      resolve(userData);
    }, 500);
  });
};
