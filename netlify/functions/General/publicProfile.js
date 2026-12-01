const { connectToDatabase } = require('./db');
const createUsernameFilter = require('./usernameFilter');

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS')
    return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET')
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };

  const username = event.queryStringParameters?.username;
  const validationError = createUsernameFilter.validateUsername(username);
  if (validationError)
    return { statusCode: 400, headers, body: JSON.stringify({ error: validationError }) };

  try {
    const db = await connectToDatabase(context);
    const user = await db.collection('users').findOne(
      createUsernameFilter(username),
      { projection: { _id: 0, uid: 1, username: 1, userPhoto: 1, birdIdBySound: 1 } }
    );

    if (!user)
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Profile not found' }) };

    const [birdPhotoCount, walkPhotoCount, birdPhotos, walkPhotos, walksAttended] = await Promise.all([
      db.collection('birdPhotos').countDocuments({ userId: user.uid }),
      db.collection('walkPhotos').countDocuments({ userId: user.uid }),
      db.collection('birdPhotos').aggregate([
        { $match: { userId: user.uid } },
        { $sort: { addedAt: -1 } },
        { $limit: 6 },
        {
          $lookup: {
            from: 'birds',
            localField: 'birdId',
            foreignField: '_id',
            as: 'bird'
          }
        },
        {
          $project: {
            id: { $toString: '$_id' },
            imagekitFilePath: 1,
            driveFileId: 1,
            addedAt: 1,
            birdCommonName: { $ifNull: [{ $arrayElemAt: ['$bird.commonName', 0] }, 'Bird'] },
            birdCommonCode: { $ifNull: [{ $arrayElemAt: ['$bird.commonCode', 0] }, ''] }
          }
        }
      ]).toArray(),
      db.collection('walkPhotos').aggregate([
        { $match: { userId: user.uid } },
        { $sort: { addedAt: -1 } },
        { $limit: 6 },
        {
          $lookup: {
            from: 'walks',
            let: { photoWalkId: { $toString: '$walkId' } },
            pipeline: [{
              $match: {
                $expr: {
                  $or: [
                    { $eq: [{ $toString: '$_id' }, '$$photoWalkId'] },
                    { $eq: ['$walkCode', '$$photoWalkId'] }
                  ]
                }
              }
            }],
            as: 'walk'
          }
        },
        {
          $project: {
            id: { $toString: '$_id' },
            imagekitFilePath: 1,
            driveFileId: 1,
            info: { $ifNull: ['$info', '$experience', ''] },
            addedAt: 1,
            walkCode: { $ifNull: [{ $arrayElemAt: ['$walk.walkCode', 0] }, ''] },
            walkTitle: { $ifNull: [{ $arrayElemAt: ['$walk.title', 0] }, 'Birdwalk'] }
          }
        }
      ]).toArray(),
      db.collection('walkRegistrations').aggregate([
        { $match: { userId: user.uid } },
        {
          $lookup: {
            from: 'walks',
            let: { registrationWalkId: { $toString: '$walkId' } },
            pipeline: [{
              $match: {
                $expr: {
                  $or: [
                    { $eq: [{ $toString: '$_id' }, '$$registrationWalkId'] },
                    { $eq: ['$walkCode', '$$registrationWalkId'] }
                  ]
                }
              }
            }],
            as: 'walk'
          }
        },
        { $unwind: '$walk' },
        { $sort: { 'walk.datetime': -1 } },
        {
          $project: {
            id: { $toString: '$walk._id' },
            walkCode: '$walk.walkCode',
            title: { $ifNull: ['$walk.title', 'Birdwalk'] },
            datetime: '$walk.datetime',
            location: '$walk.location',
            registeredAt: 1
          }
        }
      ]).toArray()
    ]);
    const seenWalks = new Set();
    const completedWalks = walksAttended.filter((walk) => {
      const walkDate = new Date(walk.datetime).getTime();
      if (!Number.isFinite(walkDate) || walkDate > Date.now() || seenWalks.has(walk.id))
        return false;
      seenWalks.add(walk.id);
      return true;
    });

    const birdIds = (Array.isArray(user.birdIdBySound) ? user.birdIdBySound : [])
      .filter(id => typeof id === 'string');
    const birds = birdIds.length
      ? await db.collection('birds').aggregate([
        {
          $match: {
            $expr: {
              $in: [{ $toString: '$_id' }, birdIds]
            }
          }
        },
        { $project: { id: { $toString: '$_id' }, commonName: 1, commonCode: 1 } }
      ]).toArray()
      : [];
    const birdById = new Map(birds.map(bird => [bird.id, bird]));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        profile: {
          username: user.username,
          userPhoto: user.userPhoto || '',
          birdIdBySound: birdIds.map(id => ({
            id,
            commonName: birdById.get(id)?.commonName || 'Bird unavailable',
            commonCode: birdById.get(id)?.commonCode || ''
          })),
          birdPhotoCount,
          walkPhotoCount,
          birdPhotos,
          walkPhotos,
          walksAttended: completedWalks
        }
      })
    };
  } catch (error) {
    console.error('Error fetching public profile:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
