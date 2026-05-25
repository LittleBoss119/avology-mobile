export function getReadableErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    if (message.includes("invalid login credentials")) {
      return "Email atau password salah.";
    }

    if (message.includes("email")) {
      return "Periksa kembali format email kamu.";
    }

    if (message.includes("password")) {
      return "Password tidak valid atau terlalu lemah.";
    }

    return error.message;
  }

  return "Terjadi kesalahan. Coba lagi.";
}