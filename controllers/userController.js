import { User } from '../models/User.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function getPublicProfile(req, res, next) {
  // TODO:
  // Hint: User.findOne({ username }). 404 if missing. Exclude email + passwordHash from response.
  // See: docs/API.md "GET /api/users/:username", tester/tests/profile.test.js
 try {
    const { username } = req.params;

    const user = await User.findOne({ username }).select('-email -passwordHash');
 
    if (!user) {
      return next(new HttpError(404, 'User not found'));
    }
 
    return res.status(200).json(user.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req, res, next) {
  // TODO:
  // Hint: whitelist fields a user may update: displayName, bio, avatarUrl, acceptingQuestions, tags.
  // Silently IGNORE username / email even if sent — they are immutable here.
  // Use findByIdAndUpdate with { new: true, runValidators: true }.
  // See: docs/API.md "PATCH /api/users/me", tester/tests/profile.test.js
  try {
   
    const { displayName, bio, avatarUrl, acceptingQuestions, tags } = req.body;
 
  
    const updates = {};
    if (displayName     !== undefined) updates.displayName     = displayName;
    if (bio             !== undefined) updates.bio             = bio;
    if (avatarUrl       !== undefined) updates.avatarUrl       = avatarUrl;
    if (acceptingQuestions !== undefined) updates.acceptingQuestions = acceptingQuestions;
    if (tags            !== undefined) updates.tags            = tags;
 
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,          
        runValidators: true, 
      }
    );
 
    if (!user) {
      return next(new HttpError(404, 'User not found'));
    }
 
    return res.status(200).json(user.toJSON());
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(new HttpError(400, err.message));
    }
    next(err);
  }
}
