import { UserRepository } from "../repositories/auth.repository.js";
import { createApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { verifyAccessToken } from "../utils/jwt.js";

export function authMiddleware(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.access_token;

    let token = cookieToken;

    if (authHeader) {
      const [scheme, bearerToken] = authHeader.split(" ");
      if (scheme === "Bearer" && bearerToken) {
        token = bearerToken;
      }
    }

    if (!token) {
      throw createApiError("No autenticado", 401);
    }

    const payload = verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      email: payload.email,
    };

    next();
  } catch (error) {
    if (error.status === 401) {
      return next(error);
    }

    return next(createApiError("Token inválido o expirado", 401));
  }
}

export const requireWebmaster = asyncHandler(async (req, _res, next) => {
  const webmasterId = process.env.WEBMASTER_USER_ID?.trim();

  if (!webmasterId || req.user.id !== webmasterId) {
    throw createApiError("Acceso reservado al webmaster", 403);
  }

  const webmaster = await UserRepository.findById(webmasterId);
  if (webmaster?.estado !== "Activo") {
    throw createApiError("Acceso reservado al webmaster", 403);
  }

  return next();
});
