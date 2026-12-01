const checkUsername = require('./checkUsername');
const countVisits = require('./countVisits');
const getEmailByUsername = require('./getEmailByUsername');
const leaderBoard = require('./leaderBoard');
const publicStats = require('./publicStats');
const syncUser = require('./syncUser');
const updateProfile = require('./updateProfile');
const updateUserType = require('./updateUserType');
const addUserPhoto = require('./addUserPhoto');
const getTeamMembers = require('./getTeamMembers');
const userDemographicStats = require('./userDemographicStats');
const updateBirdIdBySound = require('./updateBirdIdBySound');
const publicProfile = require('./publicProfile');

const getUsers = require('./getUsers');

exports.handler = async (event, context) => {
  const action = event.path.split('/').pop();

  switch (action) {
    case 'checkUsername': return checkUsername.handler(event, context);
    case 'countVisits': return countVisits.handler(event, context);
    case 'getEmailByUsername': return getEmailByUsername.handler(event, context);
    case 'leaderBoard': return leaderBoard.handler(event, context);
    case 'publicStats': return publicStats.handler(event, context);
    case 'syncUser': return syncUser.handler(event, context);
    case 'updateProfile': return updateProfile.handler(event, context);
    case 'getUsers': return getUsers.handler(event, context);
    case 'updateUserType': return updateUserType.handler(event, context);
    case 'addUserPhoto': return addUserPhoto.handler(event, context);
    case 'getTeamMembers': return getTeamMembers.handler(event, context);
    case 'userDemographicStats': return userDemographicStats.handler(event, context);
    case 'updateBirdIdBySound': return updateBirdIdBySound.handler(event, context);
    case 'publicProfile': return publicProfile.handler(event, context);
    default:
      return { statusCode: 404, body: JSON.stringify({ error: 'Function action not found in General' }) };
  }
};
