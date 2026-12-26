import { User } from "../models/index.js";

export const roleCheck = (requiredRole) => {
  return async (req, res, next) => {
    try {
      const user = await User.findOne({ where: { sub: req.user.id } });
      if (!user) return res.status(404).json({ error: "User not found" });

      if (user.role !== requiredRole) {
        return res
          .status(403)
          .json({ error: "Forbidden: insufficient permissions" });
      }

      req.user.role = user.role; // optional, attach role
      next();
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  };
};
