const { connectToDatabase } = require('./db');
const { getAuthenticatedUserId } = require('../firebaseAdmin');

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const userId = await getAuthenticatedUserId(event);
    if (!userId) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Authentication required' }) };
    }

    let requestData;
    try {
      requestData = JSON.parse(event.body || '{}');
    } catch {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON payload' }) };
    }

    const { birdId, identified } = requestData;
    if (typeof birdId !== 'string' || !birdId.trim() || typeof identified !== 'boolean') {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid bird identification data' }) };
    }

    const db = await connectToDatabase(context);
    const update = identified
      ? { $addToSet: { birdIdBySound: birdId } }
      : { $pull: { birdIdBySound: birdId } };
    const result = await db.collection('users').updateOne({ uid: userId }, update);
    if (!result.matchedCount) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'User not found' }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
  } catch (error) {
    console.error('Error updating bird sound identifications:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Internal server error' }) };
  }
};
