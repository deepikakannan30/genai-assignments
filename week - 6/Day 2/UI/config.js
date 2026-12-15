window.APP_CONFIG = Object.freeze({
  organizationName: "Timon and Pumba",
  productName: "GitHub Code Reviewer",
  logoFile: "assets/logo.png",
  footerText: "AI reviews are suggestions. Verify before merging.",
  version: "v1.0.0",
  colors: {
    primary: "#0B5CAB",
    primaryDark: "#084A8A",
    background: "#F4F6FA",
    success: "#1E8E3E",
    error: "#C62828"
  },
  webhookUrl: "http://localhost:5678/webhook/github_code_reviewer",
  timeoutMs: 300000
});
