import { Question } from '../models/Question.js';
import { User } from '../models/User.js';

export async function listGlobalFeed(req, res, next) {
  // TODO:
  // Hint: filter status='answered', visibility='public'.
  // Optional ?tag=xxx: first find user ids with that tag (User.find({tags: xxx}).distinct('_id')),
  //   then add recipient: { $in: ids } to the filter. If no users match, return empty page.
  // Populate recipient with: username displayName avatarUrl tags.
  // Sort answeredAt desc. Pagination envelope { data, page, limit, total, totalPages }.
  // See: docs/API.md "GET /api/feed", tester/tests/global-feed.test.js
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
    const skip  = (page - 1) * limit;
 
    const filter = { status: 'answered', visibility: 'public' };
 
    const { tag } = req.query;
    if (tag) {
      const userIds = await User.find({ tags: tag }).distinct('_id');
      if (userIds.length === 0) {
        return res.status(200).json({ data: [], page, limit, total: 0, totalPages: 0 });
      }
      filter.recipient = { $in: userIds };
    }
 
    const [questions, total] = await Promise.all([
      Question.find(filter)
        .sort({ answeredAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('recipient', 'username displayName avatarUrl tags'),
      Question.countDocuments(filter),
    ]);
 
    const data = questions.map((q) => {
      const obj = q.toJSON();
      if (q.recipient) {
        obj.recipient = {
          username:    q.recipient.username,
          displayName: q.recipient.displayName,
          avatarUrl:   q.recipient.avatarUrl,
          tags:        q.recipient.tags,
        };
      }
      return obj;
    });
 
    return res.status(200).json({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
}
