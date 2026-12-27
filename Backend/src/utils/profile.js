const CAREER_STAGES = ['school', 'bachelor', 'graduate', 'working', 'switching'];
const GOAL_MAX_LENGTH = 160;

// Returns { profile } when the input is valid, or { message } describing the problem.
function parseProfile(body) {
  const stage = typeof body?.stage === 'string' ? body.stage : '';
  const goal = typeof body?.goal === 'string' ? body.goal.trim() : '';
  const weeklyHours = body?.weeklyHours;

  if (!CAREER_STAGES.includes(stage)) return { message: 'Choose where you are right now.' };
  if (goal.length > GOAL_MAX_LENGTH) return { message: 'Keep your career goal under 160 characters.' };
  if (!Number.isInteger(weeklyHours) || weeklyHours < 1 || weeklyHours > 40) {
    return { message: 'Weekly time must be a whole number between 1 and 40 hours.' };
  }
  return { profile: { stage, goal, weeklyHours } };
}

function toPublicUser(user) {
  const profile = user.profile?.stage
    ? { stage: user.profile.stage, goal: user.profile.goal || '', weeklyHours: user.profile.weeklyHours }
    : null;
  return { id: user._id, username: user.username, email: user.email, profile };
}

module.exports = { CAREER_STAGES, GOAL_MAX_LENGTH, parseProfile, toPublicUser };
