import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { JWTUtil } from '../utils/jwt';
import { ResponseHandler } from '../utils/response';
import { query } from '../config/database';

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ResponseHandler.unauthorized(res, 'No token provided');
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decoded = JWTUtil.verifyAccessToken(token);

      // Fetch user from database
      const result = await query('SELECT * FROM users WHERE id = $1 AND is_active = true', [
        decoded.userId,
      ]);

      if (result.rows.length === 0) {
        ResponseHandler.unauthorized(res, 'User not found or inactive');
        return;
      }

      // Attach user to request
      req.user = result.rows[0];
      req.userId = decoded.userId;

      next();
    } catch (error) {
      ResponseHandler.unauthorized(res, 'Invalid or expired token');
      return;
    }
  } catch (error) {
    ResponseHandler.error(res, 'Authentication error');
  }
};

export const optionalAuthenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);

      try {
        const decoded = JWTUtil.verifyAccessToken(token);
        const result = await query('SELECT * FROM users WHERE id = $1 AND is_active = true', [
          decoded.userId,
        ]);

        if (result.rows.length > 0) {
          req.user = result.rows[0];
          req.userId = decoded.userId;
        }
      } catch (error) {
        // Token invalid, but continue without authentication
      }
    }

    next();
  } catch (error) {
    next();
  }
};
