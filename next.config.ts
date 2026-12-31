import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 내부망 주소로 접속할 때도 개발 리소스와 HMR 연결을 허용합니다.
  allowedDevOrigins: ["192.168.20.26", "192.168.20.16"],
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },

  async rewrites() {
    const gatewayUrl = process.env.GATEWAY_URL;

    if (!gatewayUrl) {
      throw new Error("GATEWAY_URL 환경변수를 설정해 주세요.");
    }

    return [
      {
        // 협의된 서비스 경로만 Gateway로 전달합니다.
        source: "/api/:service(auth|ems|lms|dwr|gateway)/:path*",
        destination: `${gatewayUrl}/:service/:path*`,
      },
      {
        // 브라우저 주소를 /auth/v1로 유지해야 재발급 쿠키가 함께 전송됩니다.
        source: "/auth/v1/:action(login|me|refresh|logout)",
        destination: `${gatewayUrl}/auth/v1/:action`,
      },
      {
        // 사용자 비번변경 요청
        source: "/auth/v1/me/password",
        destination: `${gatewayUrl}/auth/v1/me/password`,
      },
      {
        // 사용자 비번 초기화 요청
        source: "/auth/v1/accounts/:employeeId/password-reset",
        destination: `${gatewayUrl}/auth/v1/accounts/:employeeId/password-reset`,
      },
    ];
  },
};

export default nextConfig;
