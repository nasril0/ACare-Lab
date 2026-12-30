const API_BASE_URL = "https://dummyjson.com";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const requestJson = <T>(path: string, timeoutMs = 10000): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    fetch(`${API_BASE_URL}${path}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          const message =
            response.status === 404
              ? "Data yang diminta tidak ditemukan."
              : `Permintaan ke server gagal (${response.status}).`;
          throw new ApiError(message, response.status);
        }
        return response.json() as Promise<T>;
      })
      .then((data) => resolve(data))
      .catch((error: unknown) => {
        if (error instanceof ApiError) {
          reject(error);
          return;
        }
        if (error instanceof Error && error.name === "AbortError") {
          reject(new ApiError("Koneksi timeout. Periksa jaringan lalu coba lagi."));
          return;
        }
        reject(new ApiError("Tidak dapat terhubung ke server. Periksa koneksi internet."));
      })
      .finally(() => clearTimeout(timeoutId));
  });
