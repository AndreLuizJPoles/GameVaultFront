import type { AxiosRequestHeaders } from 'axios'

export function multipartConfig() {
  return {
    transformRequest: [
      (body: unknown, headers: AxiosRequestHeaders) => {
        if (body instanceof FormData) {
          delete headers['Content-Type']
        }
        return body
      },
    ],
  }
}
