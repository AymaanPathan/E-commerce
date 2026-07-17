import { User, IUser } from "../models/User";

/**
 * Fetches a user by id. Hits Mongo every single time - no cache layer.
 * In a real system this is a great candidate for a short-lived
 * Redis cache since user profile data barely changes between requests.
 */
export const getUserById = async (userId: string): Promise<IUser | null> => {
  return User.findById(userId).lean<IUser>();
};
