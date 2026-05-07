import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function signup(req, res, next) {
  // TODO:
  // Hint: validate already ran (see routes). Pull { username, email, password, displayName } from req.body.
  // Check duplicate email/username -> 409. Hash password with User.hashPassword, create user,
  // signToken(user), respond 201 { token, user }. toJSON strips passwordHash automatically.
  // Mongo duplicate-key errors (err.code === 11000) must also become 409.
  // See: docs/API.md "POST /api/auth/signup", tester/tests/auth.test.js

  try {
    const { username, email, password, displayName } = req.body;

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });

    if (existing) {
      const field =
        existing.email === email.toLowerCase() ? 'email' : 'username';

      return res.status(409).json({
        error: { message: `An account with that ${field} already exists` },
      });
    }
const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      username,
      email,
      passwordHash: passwordHash,
      displayName,
    });

    const token = signToken(user);

    return res.status(201).json({
      token,
      user,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: { message: 'Duplicate key error: user already exists' },
      });
    }
    next(err);
  }
}

export async function login(req, res, next) {
  // TODO:
  // Hint: find user by email. If missing OR comparePassword fails, 401 with a GENERIC message
  // (don't leak which half was wrong). On success return { token, user }.

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({
        error: { message: 'Invalid email or password' },
      });
    }

    const isValid = await user.comparePassword(password);

    if (!isValid) {
      return res.status(401).json({
        error: { message: 'Invalid email or password' },
      });
    }

    const token = signToken(user);

    return res.status(200).json({
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  // TODO:
  // Hint: authenticate middleware has already attached the user — just return it.
  // See: docs/API.md "GET /api/auth/me", tester/tests/auth.test.js

  return res.status(200).json(req.user);
}