export function getCurrentUser() {
  try {
    const raw = localStorage.getItem("demoUser");
    if (!raw) return null;

    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch (err) {
    console.error("Invalid user in storage → clearing it");
    localStorage.removeItem("demoUser");
    return null;
  }
}
